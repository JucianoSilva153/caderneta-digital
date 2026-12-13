import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  IncidentSeverity,
  MeasureState,
  MeetingStatus,
  ContactMethod,
} from '../../generated/prisma/enums.js';
import {
  StudentHistoryResponseDto,
  HistoryEntryType,
  BaseHistoryEntry,
  MeasureAuditDto,
} from './dto/student-history-response.dto.js';

type TimelineSourceItem = {
  type: HistoryEntryType;
  date: Date;
  data: any;
};

/**
 * Merge k-way de arrays já ordenados por data DESC.
 *
 * POR QUE ESTE ALGORITMO:
 * - Cada fonte (incidents, measures, contacts, meetings) já vem do Prisma
 *   ordenada por data DESC via `orderBy`.
 * - Concatenar tudo e ordenar de novo seria O(N log N).
 * - Como K=4 (fixo) e cada array já está ordenado, o merge k-way faz
 *   O(N log K) = O(N), mais eficiente e mantém estabilidade.
 * - Evita carregar todos os dados em memória para reordenar.
 *
 * Complexidade: O(N log K) onde K = número de fontes (4), N = total de itens.
 */
function mergeTimelinesDesc(
  sources: TimelineSourceItem[][],
): TimelineSourceItem[] {
  const indices = sources.map(() => 0);
  const result: TimelineSourceItem[] = [];

  while (true) {
    let latestIdx = -1;
    let latestTime = -Infinity;

    sources.forEach((arr, i) => {
      const idx = indices[i];
      if (idx < arr.length) {
        const time = new Date(arr[idx].date).getTime();
        if (time > latestTime) {
          latestTime = time;
          latestIdx = i;
        }
      }
    });

    if (latestIdx === -1) break;

    result.push(sources[latestIdx][indices[latestIdx]]);
    indices[latestIdx]++;
  }

  return result;
}

@Injectable()
export class StudentHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudentTimeline(
    studentId: string,
  ): Promise<StudentHistoryResponseDto> {
    // 1. Verifica se o aluno existe
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        processNumber: true,
        class: { select: { name: true } },
      },
    });

    if (!student) {
      throw new NotFoundException('Aluno não encontrado.');
    }

    // 2. Busca ocorrências do aluno (via IncidentStudent)
    const incidentStudents = await this.prisma.incidentStudent.findMany({
      where: { studentId },
      include: {
        incident: {
          include: {
            registeredByUser: { select: { name: true } },
            witnesses: true,
          },
        },
        classAtIncident: { select: { name: true } },
      },
      orderBy: { incident: { date: 'desc' } },
    });

    // 3. Busca medidas aplicadas ao aluno
    const measures = await this.prisma.measure.findMany({
      where: { studentId },
      include: {
        measureAudits: {
          include: { actor: { select: { name: true } } },
          orderBy: { changedAt: 'asc' },
        },
      },
      orderBy: { date: 'desc' },
    });

    // 4. Busca contactos
    const contacts = await this.prisma.contact.findMany({
      where: { studentId },
      include: {
        user: { select: { name: true } },
        studentParent: { include: { parent: true } },
      },
      orderBy: { date: 'desc' },
    });

    // 5. Busca reuniões
    const meetings = await this.prisma.meeting.findMany({
      where: {
        parent: {
          studentParents: { some: { studentId } },
        },
      },
      include: {
        registeredByUser: { select: { name: true } },
        parent: true,
      },
      orderBy: { date: 'desc' },
    });

    // 6. Converte cada fonte para formato unificado (já ordenados DESC)
    const incidentSources = incidentStudents.map((is) =>
      this.toIncidentEntry(is),
    );
    const measureSources = measures.map((measure) =>
      this.toMeasureEntry(measure),
    );
    const contactSources = contacts.map((contact) =>
      this.toContactEntry(contact),
    );
    const meetingSources = meetings.map((meeting) =>
      this.toMeetingEntry(meeting),
    );

    // 7. Realiza o Merge mantendo ordem cronológica DESC
    const merged = mergeTimelinesDesc([
      incidentSources,
      measureSources,
      contactSources,
      meetingSources,
    ]);

    // 8. Serializa para DTOs de resposta
    const timeline: BaseHistoryEntry[] = merged.map((item) => item.data);

    return {
      student: {
        id: student.id,
        name: student.name,
        processNumber: student.processNumber,
        className: student.class?.name ?? '',
      },
      timeline,
    };
  }

  // ========== MAPPERS (toHistoryEntry) ==========
  //
  // POR QUE MAPERS SEPARADOS:
  // - Cada fonte de dados (IncidentStudent, Measure, Contact, Meeting) tem
  //   estrutura diferente no banco. O mapper normaliza tudo para o mesmo
  //   shape `BaseHistoryEntry` definido no DTO.
  // - Centraliza a lógica de transformação: formatação de título, meta,
  //   derivação de campos computados (isOverdue, labels).
  // - Facilita testes: cada mapper é função pura, testável isoladamente.
  // - Separa responsabilidades: Service orquestra, mappers transformam.
  // - O `satisfies BaseHistoryEntry` garante tipagem estrita em tempo de
  //   compilação sem fazer cast runtime.

  private toIncidentEntry(is: any): TimelineSourceItem {
    const incident = is.incident;
    const roleLabel = this.getRoleLabel(is.role);
    const severityLabel = this.getSeverityLabel(incident.severity);

    return {
      type: HistoryEntryType.INCIDENT,
      date: incident.date,
      data: {
        type: HistoryEntryType.INCIDENT,
        date: incident.date,
        title: `${roleLabel}: ${incident.description.substring(0, 80)}${
          incident.description.length > 80 ? '…' : ''
        }`,
        description: incident.description,
        meta: `${incident.registeredByUser?.name ?? '—'} · ${incident.local} · ${is.classAtIncident?.name ?? ''}`,
        severity: incident.severity,
        state: incident.status,
      } satisfies BaseHistoryEntry,
    };
  }

  private toMeasureEntry(measure: any): TimelineSourceItem {
    const now = new Date();
    const isOverdue =
      measure.state !== MeasureState.FULFILLED &&
      measure.dueDate !== null &&
      new Date(measure.dueDate).getTime() < now.getTime();

    return {
      type: HistoryEntryType.MEASURE,
      date: measure.date,
      data: {
        type: HistoryEntryType.MEASURE,
        date: measure.date,
        title: `Medida: ${measure.description.substring(0, 80)}${
          measure.description.length > 80 ? '…' : ''
        }`,
        description: measure.description,
        meta: measure.observation ?? '',
        state: measure.state,
        // isOverdue: calculado no service (não no frontend) porque:
        // - Regra de negócio: "atraso" = state != FULFILLED E dueDate < agora
        // - Evita duplicar lógica no frontend
        // - Garante consistência: API é fonte da verdade
        isOverdue,
        // audits: histórico de mudanças de estado da medida (RF-15)
        // - Inclui actor (quem mudou), previousState, newState, reason, changedAt
        // - Ordenado ASC no Prisma (mais antigo primeiro) para timeline linear
        audits: measure.measureAudits.map((audit: any) =>
          this.toAuditDto(audit),
        ),
      } satisfies BaseHistoryEntry,
    };
  }

  private toContactEntry(contact: any): TimelineSourceItem {
    const methodLabel = this.getContactMethodLabel(contact.method);

    return {
      type: HistoryEntryType.CONTACT,
      date: contact.date,
      data: {
        type: HistoryEntryType.CONTACT,
        date: contact.date,
        title: `Contacto (${methodLabel})`,
        description: contact.result,
        meta: `${contact.studentParent?.parent?.name ?? '—'} · ${contact.user?.name ?? '—'}`,
      } satisfies BaseHistoryEntry,
    };
  }

  private toMeetingEntry(meeting: any): TimelineSourceItem {
    const effectiveStatus =
      meeting.status === MeetingStatus.SCHEDULED &&
      new Date(meeting.date).getTime() <= Date.now()
        ? MeetingStatus.COMPLETED
        : meeting.status;
    const statusLabel = this.getMeetingStatusLabel(effectiveStatus);

    return {
      type: HistoryEntryType.MEETING,
      date: meeting.date,
      data: {
        id: meeting.id,
        type: HistoryEntryType.MEETING,
        date: meeting.date,
        title: `Reunião (${statusLabel})`,
        description: meeting.summary ?? '',
        meta: `${meeting.parent?.name ?? '—'} · ${meeting.registeredByUser?.name ?? '—'}`,
      } satisfies BaseHistoryEntry,
    };
  }

  private toAuditDto(audit: any): MeasureAuditDto {
    // Converte entidade Prisma MeasureAudit para DTO de resposta.
    // Mantém apenas campos necessários ao frontend:
    // - changedAt: quando a mudança ocorreu (para timeline)
    // - previousState/newState: transição de estado (ex: PENDING -> FULFILLED)
    // - reason: justificativa opcional (ex: "Aluno cumpriu tarefa")
    // - actor: quem fez a mudança (coordenação/professor)
    // O `reason ?? undefined` omite o campo se null (JSON mais limpo).
    return {
      changedAt: audit.changedAt,
      previousState: audit.previousState,
      newState: audit.newState,
      reason: audit.reason ?? undefined,
      actor: {
        id: audit.actorId,
        name: audit.actor?.name ?? '—',
      },
    };
  }

  // ========== HELPERS DE LABELS ==========
  //
  // POR QUE ESTES HELPERS EXISTEM:
  // - O banco armazena enums em inglês (SUSPECT, LOW, PHONE, SCHEDULED).
  //   São valores estáveis, ideais para queries, índices, migrações.
  // - A UI precisa de strings em português legíveis pelo usuário final.
  // - Centralizar a tradução AQUI (service/DTO) evita:
  //     * Duplicar switch/map em múltiplos componentes React
  //     * Inconsistências ("Leve" vs "Baixa" vs "Leve ")
  //     * Acoplamento do frontend a enums do Prisma
  // - Fallback `?? role` garante robustez: se vier valor novo do banco
  //   (migração pendente), não quebra — mostra o valor bruto.
  // - Funções puras, sem side effects, fáceis de testar unitariamente.
  // - Se no futuro houver i18n, basta trocar a implementação aqui.

  private getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      SUSPECT: 'Suspeito',
      VICTIM: 'Vítima',
      WITNESS: 'Testemunha',
    };
    return labels[role] ?? role;
  }

  private getSeverityLabel(severity: IncidentSeverity): string {
    const labels: Record<IncidentSeverity, string> = {
      LOW: 'Leve',
      MEDIUM: 'Média',
      HIGH: 'Grave',
    };
    return labels[severity] ?? severity;
  }

  private getContactMethodLabel(method: ContactMethod): string {
    const labels: Record<ContactMethod, string> = {
      PHONE: 'Telefone',
      EMAIL: 'E-mail',
      IN_PERSON: 'Presencial',
      OTHER: 'Outro',
    };
    return labels[method] ?? method;
  }

  private getMeetingStatusLabel(status: MeetingStatus): string {
    const labels: Record<MeetingStatus, string> = {
      SCHEDULED: 'Agendada',
      COMPLETED: 'Realizada',
      CANCELED: 'Cancelada',
    };
    return labels[status] ?? status;
  }
}
