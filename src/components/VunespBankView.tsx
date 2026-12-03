import { useState } from 'react';
import { Filter, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  BlocoId,
  MOTIVOS_ERRO,
  MotivoErro,
  VunespQuestion,
} from '../data/catalog';
import { QuestionAttempt, QuestionCard } from './QuestionCard.tsx';

interface VunespBankViewProps {
  questions: VunespQuestion[];
  attempts: Record<string, QuestionAttempt>;
  onSelectOption: (questionId: string, letter: string) => void;
  onToggleCross: (questionId: string, letter: string) => void;
  onToggleChute: (questionId: string, chute: boolean) => void;
  onChangeMotivo: (questionId: string, motivo: MotivoErro) => void;
  onSubmit: (questionId: string) => void;
  onReset: (questionId: string) => void;
  onAdvanceReviewStage: (questionId: string) => void;
}

type BankFilter = 'todas' | 'pendentes' | 'acertadas' | 'caderno_erros';

const REVIEW_STAGES = [1, 3, 7, 15];

function getNextStageLabel(currentStage?: number): string {
  const stage = currentStage ?? 1;
  return `Revisão ${stage}d`;
}

export function VunespBankView({
  questions,
  attempts,
  onSelectOption,
  onToggleCross,
  onToggleChute,
  onChangeMotivo,
  onSubmit,
  onReset,
  onAdvanceReviewStage,
}: VunespBankViewProps) {
  const [filter, setFilter] = useState<BankFilter>('todas');
  const [blocoFilter, setBlocoFilter] = useState<'Todos' | BlocoId>('Todos');
  const [disciplineFilter, setDisciplineFilter] = useState<string>('Todas');

  const disciplines = [
    'Todas',
    ...Array.from(new Set(questions.map((q) => q.disciplina))),
  ];

  const errorNotebookCount = questions.filter((q) => {
    const attempt = attempts[q.id];
    if (!attempt?.isSubmitted) return false;
    return attempt.selectedOption !== q.gabarito || attempt.marcadoChute;
  }).length;

  const filteredQuestions = questions.filter((q) => {
    if (blocoFilter !== 'Todos' && !q.bloco.startsWith(blocoFilter)) {
      return false;
    }
    if (disciplineFilter !== 'Todas' && q.disciplina !== disciplineFilter) {
      return false;
    }
    const attempt = attempts[q.id];
    const submitted = attempt?.isSubmitted ?? false;
    const isCorrect = submitted && attempt?.selectedOption === q.gabarito;
    const isErrorOrChute = submitted && (!isCorrect || attempt?.marcadoChute);

    if (filter === 'pendentes') return !submitted;
    if (filter === 'acertadas') return submitted && isCorrect && !attempt?.marcadoChute;
    if (filter === 'caderno_erros') return isErrorOrChute;
    return true;
  });

  const filterTabs: { id: BankFilter; label: string }[] = [
    { id: 'todas', label: 'Todas' },
    { id: 'pendentes', label: 'Pendentes' },
    { id: 'acertadas', label: 'Acertadas' },
    { id: 'caderno_erros', label: `Caderno Erros (${errorNotebookCount})` },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="font-label text-[11px] font-bold text-emerald-action">
            Banco Comentado (A–E) & Caderno de Erros
          </span>
          <h1 className="font-headline text-[20px] leading-[28px] font-bold text-forest-deep">
            Questões VUNESP & Revisão Espaçada
          </h1>
        </div>
        <span className="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-sage-border font-mono text-[12px] text-light-on-surface-variant tabular-nums">
          {filteredQuestions.length} de {questions.length} questões
        </span>
      </div>

      {/* Filters */}
      <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filtrar status das questões"
          className="grid grid-cols-2 sm:grid-cols-4 p-1 rounded-md bg-light-surface-container-low border border-sage-border gap-1"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`py-1.5 px-2.5 rounded font-label text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-forest-deep text-on-forest-deep'
                    : 'text-light-on-surface-variant hover:text-forest-deep'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          <select
            aria-label="Filtrar por bloco"
            value={blocoFilter}
            onChange={(e) => setBlocoFilter(e.target.value as 'Todos' | BlocoId)}
            className="rounded border border-sage-border bg-paper-ground px-2.5 py-1.5 font-label text-[12px] font-bold text-forest-deep"
          >
            <option value="Todos">Todos os Blocos</option>
            <option value="Bloco I">Bloco I (Português)</option>
            <option value="Bloco II">Bloco II (Específicos)</option>
            <option value="Bloco III">Bloco III (Gerais)</option>
          </select>

          <select
            aria-label="Filtrar por disciplina"
            value={disciplineFilter}
            onChange={(e) => setDisciplineFilter(e.target.value)}
            className="rounded border border-sage-border bg-paper-ground px-2.5 py-1.5 font-label text-[12px] font-bold text-forest-deep"
          >
            {disciplines.map((disc) => (
              <option key={disc} value={disc}>
                {disc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Grid */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-6 text-center flex flex-col items-center gap-2">
          <p className="font-title text-[15px] font-bold text-forest-deep">
            Nenhuma questão encontrada neste filtro
          </p>
          <p className="font-body text-[13px] text-light-on-surface-variant">
            {filter === 'caderno_erros'
              ? 'Ainda não há erros ou marcações de chute registrados. As questões erradas ou marcadas como chute aparecem aqui automaticamente.'
              : 'Altere os filtros acima ou importe novos lotes JSON na aba Telemetria.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('todas');
              setBlocoFilter('Todos');
              setDisciplineFilter('Todas');
            }}
            className="mt-2 px-4 py-2 rounded bg-emerald-action text-on-emerald-action font-label text-[12px] font-bold cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {filteredQuestions.map((question, idx) => {
            const attempt = attempts[question.id] ?? {
              selectedOption: null,
              crossedOptions: [],
              isSubmitted: false,
            };
            const isInErrorNotebook =
              attempt.isSubmitted &&
              (attempt.selectedOption !== question.gabarito || attempt.marcadoChute);
            const motivoLabel =
              MOTIVOS_ERRO.find((m) => m.value === attempt.motivoErro)?.label ||
              'Revisão pendente';

            return (
              <div key={question.id} className="flex flex-col gap-2">
                {isInErrorNotebook && (
                  <div className="px-3 py-2 rounded bg-warning-container border border-sage-border flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-[12px] text-on-warning-container">
                      <AlertCircle className="w-4 h-4 shrink-0 text-warning" aria-hidden="true" />
                      <span className="font-bold">
                        {attempt.selectedOption !== question.gabarito
                          ? `Erro (${motivoLabel})`
                          : 'Acerto com chute'}
                      </span>
                      <span className="font-mono text-[11px]">
                        • {getNextStageLabel(attempt.reviewStageDays)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdvanceReviewStage(question.id)}
                      className="px-2.5 py-1 rounded bg-forest-deep text-on-forest-deep font-label text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Avançar ciclo (
                      {REVIEW_STAGES[
                        Math.min(
                          REVIEW_STAGES.length - 1,
                          REVIEW_STAGES.indexOf(attempt.reviewStageDays ?? 1) + 1
                        )
                      ]}
                      d)
                    </button>
                  </div>
                )}

                <QuestionCard
                  question={question}
                  attempt={attempt}
                  onSelectOption={(letter) => onSelectOption(question.id, letter)}
                  onToggleCross={(letter) => onToggleCross(question.id, letter)}
                  onToggleChute={(chute) => onToggleChute(question.id, chute)}
                  onChangeMotivo={(motivo) => onChangeMotivo(question.id, motivo)}
                  onSubmit={() => onSubmit(question.id)}
                  onReset={() => onReset(question.id)}
                  questionIndexLabel={`${question.bloco} • ${question.disciplina} (#${idx + 1})`}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
