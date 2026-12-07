import {
  ALL_CATALOG_ITEMS,
  BlocoId,
  MOTIVOS_ERRO,
  MotivoErro,
  VisualMaterial,
  VunespQuestion,
} from '../data/catalog';
import { QuestionAttempt } from '../components/QuestionCard.tsx';

export interface BlocoSummaryStat {
  bloco: BlocoId;
  examQuestions: number;
  ruleLabel: string;
  totalBank: number;
  submitted: number;
  correct: number;
  pureCorrect: number;
  chutes: number;
  errors: number;
  accuracyPct: number | null;
  meetsMinimum: boolean | null;
}

export interface DisciplineSummaryStat {
  disciplina: string;
  bloco: BlocoId;
  totalBank: number;
  submitted: number;
  correct: number;
  pureCorrect: number;
  chutes: number;
  errors: number;
  accuracyPct: number | null;
}

export interface MotivoBreakdownStat {
  value: MotivoErro;
  label: string;
  count: number;
  pct: number;
}

export interface Evolution30dPoint {
  dateKey: string;
  label: string;
  fullDateLabel: string;
  questoesDia: number;
  acertosDia: number;
  questoesAcumuladas: number;
  acertosAcumulados: number;
  acertosAcumuladosPct: number | null;
}

export interface CandidateAnalytics {
  daysUntilExam: number;
  examDateLabel: string;
  totalBank: number;
  submittedCount: number;
  pendingCount: number;
  correctCount: number;
  pureCorrectCount: number;
  chuteCount: number;
  errorCount: number;
  errorNotebookCount: number;
  accuracyPct: number | null;
  pureAccuracyPct: number | null;
  coveredRefsCount: number;
  totalCatalogItems: number;
  coveragePct: number;
  totalNotes: number;
  totalChecklistsChecked: number;
  blocoStats: BlocoSummaryStat[];
  disciplineStats: DisciplineSummaryStat[];
  motivoBreakdown: MotivoBreakdownStat[];
  revisionQueue: Array<{ days: number; count: number }>;
  evolution30d: Evolution30dPoint[];
}

function normalizeQuestionBloco(raw: string | undefined): BlocoId {
  if (!raw) return 'Bloco II';
  if (raw.startsWith('Bloco III')) return 'Bloco III';
  if (raw.startsWith('Bloco I') && !raw.startsWith('Bloco II')) return 'Bloco I';
  return 'Bloco II';
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDaysUntilExam(now = new Date()): number {
  const examDate = new Date('2027-03-14T09:00:00-03:00');
  const diffMs = examDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / 86_400_000));
}

const BLOCO_META: Record<BlocoId, { examQuestions: number; ruleLabel: string; minPct: number }> = {
  'Bloco I': {
    examQuestions: 15,
    ruleLabel: '15 questões · Mín. 50% · 1º desempate',
    minPct: 50,
  },
  'Bloco II': {
    examQuestions: 40,
    ruleLabel: '40 questões (57,1%) · Mín. 50% + Discursiva',
    minPct: 50,
  },
  'Bloco III': {
    examQuestions: 15,
    ruleLabel: '15 questões · Não zerar o bloco',
    minPct: 1,
  },
};

export function computeCandidateAnalytics(params: {
  questions: VunespQuestion[];
  materials: VisualMaterial[];
  attempts: Record<string, QuestionAttempt>;
  notesByArticle: Record<string, string>;
  checklistByRef: Record<string, number[]>;
}): CandidateAnalytics {
  const { questions, materials, attempts, notesByArticle, checklistByRef } = params;

  let submittedCount = 0;
  let correctCount = 0;
  let pureCorrectCount = 0;
  let chuteCount = 0;
  let errorCount = 0;
  let errorNotebookCount = 0;

  const blocoMap = new Map<BlocoId, BlocoSummaryStat>();
  (['Bloco I', 'Bloco II', 'Bloco III'] as BlocoId[]).forEach((b) => {
    blocoMap.set(b, {
      bloco: b,
      examQuestions: BLOCO_META[b].examQuestions,
      ruleLabel: BLOCO_META[b].ruleLabel,
      totalBank: 0,
      submitted: 0,
      correct: 0,
      pureCorrect: 0,
      chutes: 0,
      errors: 0,
      accuracyPct: null,
      meetsMinimum: null,
    });
  });

  const discMap = new Map<string, DisciplineSummaryStat>();
  const motivoCounts = new Map<MotivoErro, number>();
  MOTIVOS_ERRO.forEach((m) => motivoCounts.set(m.value, 0));

  const revisionCounts = new Map<number, number>([
    [1, 0],
    [3, 0],
    [7, 0],
    [15, 0],
  ]);

  const coveredRefSet = new Set<string>();
  for (const m of materials) coveredRefSet.add(m.referencia_id);

  // Rolling 30-day calendar window (today - 29d .. today)
  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const windowDays: Array<{ dateKey: string; label: string; fullDateLabel: string }> = [];
  const dailyBuckets = new Map<string, { answered: number; correct: number }>();

  for (let offset = 29; offset >= 0; offset--) {
    const dt = new Date(todayMid);
    dt.setDate(todayMid.getDate() - offset);
    const key = toLocalDateKey(dt);
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const yyyy = dt.getFullYear();
    windowDays.push({
      dateKey: key,
      label: `${dd}/${mm}`,
      fullDateLabel: `${dd}/${mm}/${yyyy}`,
    });
    dailyBuckets.set(key, { answered: 0, correct: 0 });
  }

  const windowStartKey = windowDays[0].dateKey;
  const windowEndKey = windowDays[windowDays.length - 1].dateKey;
  let priorAnswered = 0;
  let priorCorrect = 0;

  for (const q of questions) {
    coveredRefSet.add(q.referencia_id);
    const bloco = normalizeQuestionBloco(q.bloco);
    const bEntry = blocoMap.get(bloco)!;
    bEntry.totalBank += 1;

    let dEntry = discMap.get(q.disciplina);
    if (!dEntry) {
      dEntry = {
        disciplina: q.disciplina,
        bloco,
        totalBank: 0,
        submitted: 0,
        correct: 0,
        pureCorrect: 0,
        chutes: 0,
        errors: 0,
        accuracyPct: null,
      };
      discMap.set(q.disciplina, dEntry);
    }
    dEntry.totalBank += 1;

    const attempt = attempts[q.id];
    if (attempt?.isSubmitted) {
      const isCorrect = attempt.selectedOption === q.gabarito;
      const isChute = Boolean(attempt.marcadoChute);

      submittedCount += 1;
      bEntry.submitted += 1;
      dEntry.submitted += 1;

      if (isCorrect) {
        correctCount += 1;
        bEntry.correct += 1;
        dEntry.correct += 1;
        if (!isChute) {
          pureCorrectCount += 1;
          bEntry.pureCorrect += 1;
          dEntry.pureCorrect += 1;
        }
      } else {
        errorCount += 1;
        bEntry.errors += 1;
        dEntry.errors += 1;
      }

      if (isChute) {
        chuteCount += 1;
        bEntry.chutes += 1;
        dEntry.chutes += 1;
      }

      if (!isCorrect || isChute) {
        errorNotebookCount += 1;
        const motivo: MotivoErro = attempt.motivoErro ?? 'troca_prazo';
        motivoCounts.set(motivo, (motivoCounts.get(motivo) ?? 0) + 1);
        const stage = attempt.reviewStageDays ?? 1;
        revisionCounts.set(stage, (revisionCounts.get(stage) ?? 0) + 1);
      }

      const parsedDate = attempt.answeredAt ? new Date(attempt.answeredAt) : todayMid;
      const safeDate = Number.isNaN(parsedDate.getTime()) ? todayMid : parsedDate;
      const attemptKey = toLocalDateKey(safeDate);
      if (attemptKey < windowStartKey) {
        priorAnswered += 1;
        if (isCorrect) priorCorrect += 1;
      } else {
        const targetKey = attemptKey > windowEndKey ? windowEndKey : attemptKey;
        const bucket = dailyBuckets.get(targetKey);
        if (bucket) {
          bucket.answered += 1;
          if (isCorrect) bucket.correct += 1;
        }
      }
    }
  }

  const blocoStats = Array.from(blocoMap.values()).map((entry) => {
    const accuracyPct =
      entry.submitted > 0 ? Math.round((entry.correct / entry.submitted) * 100) : null;
    const meetsMinimum =
      accuracyPct === null ? null : accuracyPct >= BLOCO_META[entry.bloco].minPct;
    return { ...entry, accuracyPct, meetsMinimum };
  });

  const blocoOrder: Record<BlocoId, number> = {
    'Bloco I': 1,
    'Bloco II': 2,
    'Bloco III': 3,
  };

  const disciplineStats = Array.from(discMap.values())
    .map((entry) => ({
      ...entry,
      accuracyPct:
        entry.submitted > 0 ? Math.round((entry.correct / entry.submitted) * 100) : null,
    }))
    .sort((a, b) => {
      if (blocoOrder[a.bloco] !== blocoOrder[b.bloco]) {
        return blocoOrder[a.bloco] - blocoOrder[b.bloco];
      }
      return a.disciplina.localeCompare(b.disciplina, 'pt-BR');
    });

  const motivoBreakdown: MotivoBreakdownStat[] = MOTIVOS_ERRO.map((m) => {
    const count = motivoCounts.get(m.value) ?? 0;
    const pct = errorNotebookCount > 0 ? Math.round((count / errorNotebookCount) * 100) : 0;
    return { value: m.value, label: m.label, count, pct };
  }).sort((a, b) => b.count - a.count);

  const totalNotes = Object.values(notesByArticle).filter(
    (n) => n.trim().length > 0
  ).length;

  const totalChecklistsChecked = Object.values(checklistByRef).reduce(
    (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
    0
  );

  let runningAnswered = priorAnswered;
  let runningCorrect = priorCorrect;
  const evolution30d: Evolution30dPoint[] = windowDays.map((day) => {
    const bucket = dailyBuckets.get(day.dateKey) ?? { answered: 0, correct: 0 };
    runningAnswered += bucket.answered;
    runningCorrect += bucket.correct;
    return {
      dateKey: day.dateKey,
      label: day.label,
      fullDateLabel: day.fullDateLabel,
      questoesDia: bucket.answered,
      acertosDia: bucket.correct,
      questoesAcumuladas: runningAnswered,
      acertosAcumulados: runningCorrect,
      acertosAcumuladosPct:
        runningAnswered > 0
          ? Math.round((runningCorrect / runningAnswered) * 100)
          : null,
    };
  });

  return {
    daysUntilExam: computeDaysUntilExam(),
    examDateLabel: '14/03/2027',
    totalBank: questions.length,
    submittedCount,
    pendingCount: Math.max(0, questions.length - submittedCount),
    correctCount,
    pureCorrectCount,
    chuteCount,
    errorCount,
    errorNotebookCount,
    accuracyPct:
      submittedCount > 0 ? Math.round((correctCount / submittedCount) * 100) : null,
    pureAccuracyPct:
      submittedCount > 0 ? Math.round((pureCorrectCount / submittedCount) * 100) : null,
    coveredRefsCount: coveredRefSet.size,
    totalCatalogItems: ALL_CATALOG_ITEMS.length,
    coveragePct: Math.round(
      (coveredRefSet.size / Math.max(1, ALL_CATALOG_ITEMS.length)) * 100
    ),
    totalNotes,
    totalChecklistsChecked,
    blocoStats,
    disciplineStats,
    motivoBreakdown,
    revisionQueue: [1, 3, 7, 15].map((days) => ({
      days,
      count: revisionCounts.get(days) ?? 0,
    })),
    evolution30d,
  };
}
