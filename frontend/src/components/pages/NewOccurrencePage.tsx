import { useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';

const DESCRICAO_INICIAL =
  'A aluna foi reiteradamente advertida pelo docente em aula teórica devido à utilização continuada de dispositivo eletrónico móvel. Após a recusa de desligar o equipamento, foi encaminhada à coordenação de turno para registo formal.';

export default function NewOccurrencePage() {
  const [descricao, setDescricao] = useState(DESCRICAO_INICIAL);
  const [mensagem, setMensagem] = useState<string | null>(null);

  function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensagem(
      'Registo validado localmente. A gravação na API será ativada na Sprint 3; os dados deste ecrã são fictícios.',
    );
  }

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar às ocorrências
          </a>
          <span aria-hidden="true">/</span>
          <span>Nova ocorrência</span>
          <span className="migalhas-meta">
            <span className="etiqueta-mono">REGISTO #147</span>
            <span aria-hidden="true">·</span>
            <span className="mono pequeno">30/11/2026 · 10:15</span>
          </span>
        </div>
      }
      etiqueta="M3 · NOVA OCORRÊNCIA"
      titulo="Nova ocorrência"
      subtitulo="Preencha os dados da ocorrência disciplinar ou incidente reportado no turno."
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <div className="grelha-12">
        <section className="col-7 cartao" aria-labelledby="formulario-ocorrencia">
          <h2 id="formulario-ocorrencia" className="sr-only">
            Formulário de registo de ocorrência
          </h2>

          <form className="formulario-ocorrencia" onSubmit={submeter} noValidate>
            <fieldset className="seccao-formulario">
              <legend>
                <span>1. Identificação do aluno e enquadramento</span>
                <span className="texto-primario pequeno">Obrigatório</span>
              </legend>

              <div className="campo-app">
                <label htmlFor="aluno-input">Aluno envolvido (nome ou n.º de processo)</label>
                <input id="aluno-input" name="aluno" type="text" defaultValue="Ana Costa" />
              </div>

              <div className="pre-visualizacao-aluno">
                <div className="pre-visualizacao-identidade">
                  <span className="avatar avatar-pequeno" aria-hidden="true">
                    AC
                  </span>
                  <div>
                    <p>
                      <strong>Ana Rita da Costa</strong>
                      <span className="etiqueta-mono">ALU-10A</span>
                    </p>
                    <span className="texto-secundario pequeno">
                      Processo: <span className="mono">2026-0142</span> · Regularmente matriculada
                    </span>
                  </div>
                </div>
                <Icone nome="verificado" tamanho={18} className="icone-sucesso" />
              </div>

              <div className="grelha-2">
                <div className="campo-app">
                  <label htmlFor="select-turma">Turma</label>
                  <select id="select-turma" name="turma" defaultValue="10A">
                    <option value="10A">10.º Ano - Turma A (Ciências Físicas e Biológicas)</option>
                    <option value="10B">10.º Ano - Turma B</option>
                    <option value="11A">11.º Ano - Turma A</option>
                    <option value="12A">12.º Ano - Turma A</option>
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="select-local">Local do incidente</label>
                  <select id="select-local" name="local" defaultValue="S204">
                    <option value="S204">Sala 204 (Piso 2 - Bloco A)</option>
                    <option value="PORT">Portaria Principal</option>
                    <option value="CORR_B">Corredor do Bloco B</option>
                    <option value="REF">Refeitório Central</option>
                    <option value="PAT">Pátio Interior</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <hr className="divisor" />

            <fieldset className="seccao-formulario">
              <legend>
                <span>2. Classificação da ocorrência</span>
              </legend>

              <div className="grelha-2">
                <div className="campo-app">
                  <label htmlFor="tipo-infracao">Tipo de ocorrência</label>
                  <select id="tipo-infracao" name="tipo" defaultValue="uso_telemovel">
                    <option value="uso_telemovel">Uso indevido de telemóvel na aula</option>
                    <option value="atraso">Atraso injustificado (&gt; 15 min)</option>
                    <option value="saida">Saída do recinto sem autorização</option>
                    <option value="comportamental">Incidente comportamental / discussão</option>
                    <option value="dano">Dano material / equipamento escolar</option>
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="nivel-gravidade">Gravidade</label>
                  <select id="nivel-gravidade" name="gravidade" defaultValue="media">
                    <option value="leve">Leve / Advertência verbal simples</option>
                    <option value="media">Média / Notificação ao encarregado</option>
                    <option value="grave">Grave / Medida corretiva formal</option>
                  </select>
                </div>
              </div>

              <div className="campo-app">
                <label htmlFor="docente-relator">Registado por</label>
                <input
                  id="docente-relator"
                  name="registado-por"
                  type="text"
                  defaultValue="Prof. Joaquim Baptista"
                />
              </div>
            </fieldset>

            <hr className="divisor" />

            <div className="campo-app">
              <div className="campo-cabecalho">
                <label htmlFor="descricao-factos">Descrição detalhada dos factos ocorridos</label>
                <span className="mono pequeno texto-secundario">
                  Caracteres: {descricao.length} / 1000
                </span>
              </div>
              <textarea
                id="descricao-factos"
                name="descricao"
                rows={4}
                maxLength={1000}
                value={descricao}
                onChange={(evento) => setDescricao(evento.target.value)}
                placeholder="Descreva de forma clara e factual o comportamento observado, circunstâncias e intervenção inicial do turno..."
              />
            </div>

            <hr className="divisor" />

            <fieldset className="seccao-formulario">
              <legend>
                <span>4. Alunos e testemunhas</span>
              </legend>

              <ul className="lista-intervenientes">
                <li>
                  <Icone nome="pessoa" tamanho={20} />
                  <div>
                    <strong>Ana Rita da Costa · 10.º A</strong>
                    <span>Aluna envolvida · processo 2026-0142</span>
                  </div>
                </li>
                <li>
                  <Icone nome="alunos" tamanho={20} />
                  <div>
                    <strong>Maria Costa</strong>
                    <span>Encarregada de educação · contacto a registar</span>
                  </div>
                </li>
                <li>
                  <Icone nome="pessoa" tamanho={20} />
                  <div>
                    <strong>Domingos Kiala</strong>
                    <span>Testemunha · professor</span>
                  </div>
                </li>
              </ul>
              <p className="texto-secundario pequeno">
                A medida é aplicada depois, na ocorrência, pelo coordenador ou administrador.
              </p>
            </fieldset>

            <div className="formulario-acoes">
              <button type="submit" className="botao-acao botao-acao-primario">
                <Icone nome="verificado" tamanho={18} />
                Guardar ocorrência
              </button>
              <a className="botao-texto" href="#/ocorrencias">
                Cancelar
              </a>
            </div>
          </form>
        </section>

        <aside className="col-5 pilha" aria-label="Apoio ao registo">
          <section className="cartao" aria-labelledby="resumo-registo">
            <div className="cartao-cabecalho">
              <h2 id="resumo-registo">Resumo do registo</h2>
              <span className="etiqueta-mono">NOVO</span>
            </div>

            <dl className="lista-resumo lista-resumo-vertical">
              <div>
                <dt>Turno em exercício</dt>
                <dd>
                  <span className="ponto-estado ponto-verde" aria-hidden="true" />
                  <strong>Turno da manhã</strong>
                  <span className="texto-secundario pequeno">(Mayele da Cruz)</span>
                </dd>
              </div>
              <div>
                <dt>Código gerado</dt>
                <dd className="mono forte texto-primario">#147</dd>
              </div>
              <div>
                <dt>Impacto no processo</dt>
                <dd>
                  <span className="ponto-estado ponto-vermelho" aria-hidden="true" />
                  <span>
                    <strong>3.ª ocorrência</strong> registada no ano letivo para este processo.
                  </span>
                </dd>
              </div>
              <div>
                <dt>Contacto com o encarregado</dt>
                <dd className="texto-secundario pequeno">
                  O contacto com o encarregado de educação é registado manualmente após a validação
                  final da coordenação.
                </dd>
              </div>
            </dl>
          </section>

          <section className="cartao" aria-labelledby="passos-seguintes">
            <div className="cartao-cabecalho-simples">
              <div>
                <h2 id="passos-seguintes">O que acontece a seguir</h2>
                <span className="texto-secundario pequeno">Procedimento regulamentar institucional</span>
              </div>
            </div>

            <ol className="passos">
              <li>
                <span className="passo-numero" aria-hidden="true">
                  1
                </span>
                <div>
                  <strong>Validação da coordenação</strong>
                  <p>
                    A ocorrência entra de imediato no estado <strong>«Registada»</strong> para
                    acompanhamento e homologação de medidas.
                  </p>
                </div>
              </li>
              <li>
                <span className="passo-numero" aria-hidden="true">
                  2
                </span>
                <div>
                  <strong>Comunicação à família</strong>
                  <p>
                    O contacto com a encarregada (<strong>Maria Costa</strong>) é registado no
                    histórico, com prazo regulamentar de resposta de 48 horas.
                  </p>
                </div>
              </li>
              <li>
                <span className="passo-numero" aria-hidden="true">
                  3
                </span>
                <div>
                  <strong>Audiência / Regularização</strong>
                  <p>
                    Registo compulsório no livro de turma e agendamento de conversa pedagógica em
                    caso de reincidência continuada.
                  </p>
                </div>
              </li>
            </ol>

            <div className="nota-regulamentar">
              <Icone nome="aviso" tamanho={18} />
              <p>
                Em estrita conformidade com o <strong>Regulamento Interno do ISPTEC</strong> e o
                regime disciplinar da <strong>Lei n.º 22/11</strong>.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
