# Plano: sessões e renovação segura da autenticação

## Objetivo

Reduzir o período em que um token roubado pode ser usado, permitir encerrar uma
sessão no servidor e fazer o cliente voltar ao login quando a sessão expirar ou
for revogada.

Este documento é um plano de implementação; não altera o código da aplicação.

## Estado atual da codebase

- [`backend/src/security/jwt/jwt.module.ts`](../backend/src/security/jwt/jwt.module.ts)
  configura `expiresIn: '8h'`.
- [`backend/src/auth/auth.service.ts`](../backend/src/auth/auth.service.ts)
  emite um JWT no login. Não cria nem persiste uma sessão e não emite refresh token.
- [`backend/src/security/jwt/guards/jwt-auth.guard.ts`](../backend/src/security/jwt/guards/jwt-auth.guard.ts)
  verifica assinatura e expiração, mas não consulta uma sessão revogável.
- [`backend/src/auth/auth.controller.ts`](../backend/src/auth/auth.controller.ts)
  oferece login e perfil, mas não tem endpoints de refresh ou logout.
- [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma) não tem modelos
  de sessão. O schema declara PostgreSQL; confirmar a configuração real da base de
  dados antes de criar a migration, pois a descrição no README pode estar desatualizada.
- [`frontend/src/App.tsx`](../frontend/src/App.tsx) e
  [`frontend/src/pages/Login.tsx`](../frontend/src/pages/Login.tsx) ainda simulam
  a autenticação localmente; o login real e o armazenamento de tokens ainda não
  estão integrados.

## Conceitos e tempos recomendados

Não há um tempo universal exigido pela indústria: a escolha depende da
sensibilidade dos dados, do risco e da experiência pretendida. É comum separar:

| Elemento | Uso | Intervalos usados como referência |
|---|---|---|
| Access token | Autoriza chamadas à API; enviado como Bearer | 5–15 minutos |
| Inatividade da sessão | Tempo sem atividade antes de exigir novo login | 15–30 minutos para dados sensíveis; pode ser maior em produtos de menor risco |
| Duração absoluta da sessão | Limite total, mesmo que haja atividade contínua | 8–12 horas para uma sessão de trabalho; produtos de consumo podem permitir dias ou semanas |
| Refresh token | Renova access tokens sem pedir a palavra-passe a cada poucos minutos | Deve ter limite de inatividade e limite absoluto; não deve ser indefinido |

Estes intervalos são recomendações iniciais, não uma norma. Para esta aplicação,
que lida com registos escolares, a proposta inicial é:

- access token: **10 minutos**;
- expiração por inatividade: **30 minutos**;
- duração absoluta: **8 horas**;
- ao atingir qualquer limite: exigir novo login.

Se a equipa preferir uma sessão que sobreviva a um dia de trabalho ou a vários
dias, deve decidir isso explicitamente e documentar o risco. A validade do
refresh token não deve ser confundida com a validade do access token: o primeiro
é o que mantém a sessão renovável.

## Arquitetura proposta

1. Emitir um access JWT curto, com `sub` e um identificador de sessão `sid`.
2. Emitir um refresh token aleatório, opaco, de uso único. Nunca guardar o seu
   valor em texto simples na base de dados.
3. Persistir as sessões e os hashes dos refresh tokens. Manter os tokens já
   utilizados (ou equivalente) até a sessão expirar, para detetar reutilização.
4. Rodar o refresh token em cada renovação: invalidar o apresentado e emitir um
   novo. Se um token já utilizado voltar a ser apresentado, revogar toda a sessão.
5. Validar o `sid` contra a sessão persistida nas rotas protegidas. Assim, logout
   e revogação podem invalidar access tokens ainda não expirados.
6. No navegador, preferir o refresh token num cookie `HttpOnly`, `Secure` e com
   `SameSite` apropriado ao domínio da aplicação. Manter o access token apenas em
   memória, não em `localStorage`. Em clientes móveis, usar o armazenamento
   seguro do sistema operativo.
7. Proteger os endpoints que usam cookies contra CSRF; configurar CORS para
   origens explícitas e credenciais apenas se a arquitetura exigir pedidos
   cross-origin. `HttpOnly` reduz a extração do refresh token por JavaScript, mas
   não substitui prevenção de XSS nem impede que um XSS faça pedidos em nome do
   utilizador.

### Fluxo

```mermaid
flowchart TD
    A[Utilizador envia credenciais] --> B{Credenciais válidas e conta ativa?}
    B -- Não --> C[Responder 401]
    B -- Sim --> D[Criar sessão e guardar hash do refresh token]
    D --> E[Enviar access JWT curto e refresh cookie]
    E --> F[Cliente chama rota protegida com Bearer access token]
    F --> G{JWT válido e sessão sid ativa?}
    G -- Sim --> H[Executar pedido]
    G -- Não / expirado --> I[Responder 401]
    I --> J{Cliente ainda tem sessão local?}
    J -- Não --> K[Apagar estado local e mostrar login]
    J -- Sim --> L[POST /auth/refresh com cookie]
    L --> M{Refresh válido, não usado e dentro dos limites?}
    M -- Não --> N[Revogar se aplicável, limpar cookie e exigir login]
    M -- Sim --> O[Invalidar refresh anterior e emitir novo]
    O --> P[Emitir access JWT novo]
    P --> F
    H --> Q{Utilizador escolhe sair?}
    Q -- Sim --> R[POST /auth/logout]
    R --> S[Revogar sessão e limpar cookie]
    S --> K
```

## Fases de implementação

### Fase 1 — Definir política e contrato da API

1. Confirmar com a equipa os tempos propostos (10 min, 30 min de inatividade,
   8 h absoluto) e se serão configuráveis por ambiente.
2. Definir o comportamento do navegador e de outros clientes. Para o frontend
   web atual, usar cookie para refresh token e access token em memória.
3. Definir a origem de produção do frontend e da API para escolher `SameSite`,
   CORS e proteção CSRF adequados. Não habilitar CORS com origem curinga e
   credenciais.
4. Definir os contratos:
   - `POST /auth/login`: retorna utilizador e access token; define cookie de
     refresh token.
   - `POST /auth/refresh`: recebe o cookie, roda o refresh token e retorna um
     access token novo.
   - `POST /auth/logout`: revoga a sessão atual e limpa o cookie.
   - opcional `POST /auth/logout-all`: revoga todas as sessões do utilizador.
5. Nunca incluir refresh tokens em JSON, URLs, logs ou mensagens de erro.

### Fase 2 — Persistir sessões

1. Adicionar ao Prisma um modelo de sessão (`AuthSession`) relacionado a `User`,
   com identificador, `createdAt`, `lastUsedAt`, `idleExpiresAt`,
   `absoluteExpiresAt` e `revokedAt`.
2. Adicionar registos de refresh token relacionados à sessão, contendo apenas
   `tokenHash`, `issuedAt`, `expiresAt`, `usedAt` e, se útil, a ligação ao token
   que o substituiu. Manter registos usados o suficiente para reconhecer replay.
3. Gerar tokens opacos com aleatoriedade criptograficamente segura e entropia
   adequada (por exemplo, pelo menos 256 bits); calcular um hash SHA-256 antes de
   persistir. O token aleatório de alta entropia não é uma palavra-passe humana.
4. Criar e testar a migration. Confirmar o provider, ambiente e estratégia de
   backup da base de dados antes de a aplicar.
5. Garantir operações atómicas na rotação: duas renovações concorrentes não
   devem aceitar o mesmo refresh token. Usar transação e atualização condicional
   ou bloqueio equivalente, conforme o provider.

### Fase 3 — Emissão, validação e rotação no backend

1. Separar a emissão do access token da criação da sessão. Configurar a
   expiração curta e incluir `sid` no payload, preservando apenas os claims
   necessários (`sub`, identidade e perfil, se ainda forem usados).
2. No login, criar sessão, guardar o hash do refresh token e devolver o access
   token. Enviar o refresh token somente no cookie seguro.
3. Implementar `/auth/refresh`: validar sessão, utilizador ativo, limites de
   inatividade/tempo absoluto e estado do token; consumir o token atual e emitir
   outro na mesma transação; devolver um access token novo.
4. Se um refresh token já consumido for reapresentado, tratar como possível
   reutilização: revogar a sessão inteira (ou a família de tokens) e exigir novo
   login. Não devolver sucesso nem continuar a sessão.
5. Alterar o `JwtAuthGuard` para exigir `sid` e confirmar que a sessão existe,
   não foi revogada e não excedeu os limites. Fazer esta validação em cada pedido
   protegido permite que logout invalide imediatamente o access JWT; implica uma
   leitura da sessão por pedido.
6. Verificar que utilizadores desativados não conseguem continuar a usar
   sessões. Na mudança de palavra-passe, desativação da conta ou alteração de
   permissões, revogar as sessões relevantes ou consultar sempre os dados
   autoritativos do utilizador.
7. Implementar logout revogando no servidor a sessão identificada pelo token e
   limpando o cookie com os mesmos atributos usados para o definir. Para logout
   de todos os dispositivos, revogar todas as sessões do utilizador.

### Fase 4 — Integrar o frontend

1. Substituir a autenticação simulada em `App.tsx` e `Login.tsx` por chamadas à
   API.
2. Guardar o access token apenas em memória. O navegador envia o refresh cookie
   automaticamente apenas para a API e conforme os atributos definidos.
3. Quando uma chamada protegida falhar por access token expirado, tentar
   `/auth/refresh` uma única vez, atualizar o token em memória e repetir o pedido
   original uma única vez.
4. Se o refresh falhar, for reutilizado ou a sessão estiver expirada/revogada,
   limpar o estado local e encaminhar para login. Não entrar num ciclo infinito
   de refresh/retry.
5. Adicionar ação explícita “Terminar sessão” que chama `/auth/logout`, limpa o
   estado local mesmo se a API estiver indisponível e volta ao ecrã de login.
6. Aplicar temporizador de inatividade no cliente para UX, mas nunca confiar
   apenas nele: o backend é a autoridade que aplica expiração e revogação.

### Fase 5 — Testes e rollout

1. Testar login válido/inválido, criação da sessão e ausência de refresh token
   no corpo JSON e nos logs.
2. Testar access token expirado, assinatura inválida, `sid` ausente e sessão
   revogada em todas as rotas protegidas.
3. Testar refresh válido, rotação de token, token expirado, sessão inativa,
   limite absoluto, utilizador desativado e reutilização do token anterior.
4. Testar logout atual, logout global, remoção do cookie, CSRF/CORS e duas
   renovações concorrentes.
5. Testar no frontend: refresh e retry apenas uma vez, falha do refresh, logout,
   expiração durante uso e recarga da página (o access token em memória será
   perdido; o cliente pode tentar renovar usando o cookie).
6. Durante o rollout, tokens antigos de 8 horas podem expirar naturalmente; não
   são sessões persistidas e não podem ser revogados individualmente. Se for
   necessário invalidá-los imediatamente, rotacionar o segredo JWT invalida
   todos os tokens assinados com o segredo anterior e obriga todos a entrar
   novamente.

## Pseudocódigo de referência

### Login

```text
login(email, password):
    user = procurar utilizador por email normalizado
    se password inválida ou user inativo:
        responder 401

    rawRefresh = gerar token aleatório criptograficamente seguro
    session = criar AuthSession(
        userId = user.id,
        lastUsedAt = agora,
        idleExpiresAt = agora + 30 minutos,
        absoluteExpiresAt = agora + 8 horas
    )
    guardar hash(rawRefresh) ligado à session

    access = assinar JWT(
        sub = user.id,
        sid = session.id,
        expiração = agora + 10 minutos
    )
    definir cookie HttpOnly/Secure/SameSite com rawRefresh
    devolver access e perfil público do user
```

### Refresh

```text
refresh(cookieToken):
    se cookie ausente:
        responder 401

    em transação atómica:
        tokenRecord = procurar hash(cookieToken), incluindo tokens consumidos
        se tokenRecord não existe:
            responder 401

        session = obter e bloquear session ligada ao tokenRecord
        se tokenRecord já foi usado:
            revogar session e todos os seus refresh tokens
            responder 401 (possível reutilização)

        se session revogada ou inativa há mais de 30 minutos
           ou agora >= session.absoluteExpiresAt
           ou utilizador inativo:
            revogar session
            responder 401

        marcar tokenRecord atual como usado
        criar e guardar hash de um novo refresh token
        atualizar lastUsedAt e idleExpiresAt (sem ultrapassar absoluteExpiresAt)

    emitir novo access JWT com o mesmo sid e expiração de 10 minutos
    substituir cookie pelo novo refresh token
    devolver novo access JWT
```

### Proteção de pedido e logout

```text
validarPedido(bearerJWT):
    validar assinatura e expiração do JWT
    session = procurar JWT.sid
    se session não existe, está revogada ou excedeu os limites:
        responder 401
    se user inativo:
        revogar session
        responder 401
    continuar para o controller

logout(cookieToken):
    identificar sessão pelo hash do refresh token, quando possível
    revogar sessão e refresh tokens associados
    limpar cookie com os mesmos atributos de configuração
    responder sucesso idempotente
```

## O que esta solução protege — e o que não promete

- Um access token roubado continua utilizável até expirar **ou** até a sessão
  correspondente ser revogada; com validação de `sid` no guard, a revogação
  pode ter efeito imediato nos pedidos seguintes.
- Um refresh token roubado é mais perigoso que um access token. Cookie
  `HttpOnly` dificulta a extração por JavaScript, e a rotação/reutilização
  permite detetar replay e revogar a sessão. Se um atacante roubar e usar o
  refresh token antes do utilizador legítimo, não há garantia de deteção
  imediata; para requisitos mais rigorosos, avaliar tokens vinculados ao cliente
  (por exemplo, DPoP), reautenticação para operações sensíveis e alertas de
  segurança.
- A proteção completa ainda depende de HTTPS, gestão segura de segredos,
  prevenção de XSS/CSRF, autorização por perfil no servidor e não registar
  credenciais ou tokens.

## Referências

- [RFC 9700 — OAuth 2.0 Security Best Current Practice](https://datatracker.ietf.org/doc/html/rfc9700)
  recomenda limitar refresh tokens inativos e proteger refresh tokens de clientes
  públicos com rotação ou mecanismos de vinculação ao cliente.
- [OWASP OAuth 2.0 Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html)
  descreve rotação e proteção contra replay de refresh tokens.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
  aborda gestão de sessão, expiração e cookies.
