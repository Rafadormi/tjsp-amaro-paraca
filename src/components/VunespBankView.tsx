import { useEffect, useMemo, useState } from 'react';
import {
  Filter,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import {
  BlocoId,
  MOTIVOS_ERRO,
  MotivoErro,
  VunespQuestion,
} from '../data/catalog';
import { QuestionAttempt, QuestionCard } from './QuestionCard.tsx';

export type BankFilter = 'todas' | 'pendentes' | 'acertadas' | 'caderno_erros';

export interface BankPreset {
  filter?: BankFilter;
  bloco?: 'Todos' | BlocoId;
  discipline?: string;
  key: number;
}

interface VunespBankViewProps {
  questions: VunespQuestion[];
  attempts: Record<string, QuestionAttempt>;
  preset?: BankPreset | null;
  onSelectOption: (questionId: string, letter: string) => void;
  onToggleCross: (questionId: string, letter: string) => void;
  onToggleChute: (questionId: string, chute: boolean) => void;
  onChangeMotivo: (questionId: string, motivo: MotivoErro) => void;
  onSubmit: (questionId: string) => void;
  onReset: (questionId: string) => void;
  onAdvanceReviewStage: (questionId: string) => void;
}

const REVIEW_STAGES = [1, 3, 7, 15];
const PAGE_SIZE = 10;

function getNextStageLabel(currentStage?: number): string {
  const stage = currentStage ?? 1;
  return `Revisão ${stage}d`;
}

export function VunespBankView({
  questions,
  attempts,
  preset,
  onSelectOption,
  onToggleCross,
  onToggleChute,
  onChangeMotivo,
  onSubmit,
  onReset,
  onAdvanceReviewStage,
}: VunespBankViewProps) {
  const [filter, setFilter] = useState<BankFilter>(preset?.filter ?? 'todas');
  const [blocoFilter, setBlocoFilter] = useState<'Todos' | BlocoId>(
    preset?.bloco ?? 'Todos'
  );
  const [disciplineFilter, setDisciplineFilter] = useState<string>(
    preset?.discipline ?? 'Todas'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    if (!preset) return;
    if (preset.filter !== undefined) setFilter(preset.filter);
    if (preset.bloco !== undefined) setBlocoFilter(preset.bloco);
    if (preset.discipline !== undefined) setDisciplineFilter(preset.discipline);
    setSearchQuery('');
    setPage(1);
  }, [preset]);

  const blocoScopedQuestions = useMemo(() => {
    if (blocoFilter === 'Todos') return questions;
    return questions.filter((q) => (q.bloco || '').startsWith(blocoFilter));
  }, [questions, blocoFilter]);

  const disciplineCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of blocoScopedQuestions) {
      counts.set(q.disciplina, (counts.get(q.disciplina) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'pt-BR')
    );
  }, [blocoScopedQuestions]);

  const errorNotebookCount = useMemo(
    () =>
      questions.filter((q) => {
        const attempt = attempts[q.id];
        if (!attempt?.isSubmitted) return false;
        return attempt.selectedOption !== q.gabarito || attempt.marcadoChute;
      }).length,
    [questions, attempts]
  );

  const filteredQuestions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return blocoScopedQuestions.filter((q) => {
      if (disciplineFilter !== 'Todas' && q.disciplina !== disciplineFilter) {
        return false;
      }
      if (normalizedQuery) {
        const haystack =
          `${q.id} ${q.referencia_id} ${q.disciplina} ${q.enunciado}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      const attempt = attempts[q.id];
      const submitted = attempt?.isSubmitted ?? false;
      const isCorrect = submitted && attempt?.selectedOption === q.gabarito;
      const isErrorOrChute = submitted && (!isCorrect || attempt?.marcadoChute);

      if (filter === 'pendentes') return !submitted;
      if (filter === 'acertadas')
        return submitted && isCorrect && !attempt?.marcadoChute;
      if (filter === 'caderno_erros') return isErrorOrChute;
      return true;
    });
  }, [blocoScopedQuestions, disciplineFilter, searchQuery, attempts, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedQuestions = filteredQuestions.slice(startIdx, startIdx + PAGE_SIZE);

  const handleChangeFilter = (next: BankFilter) => {
    setFilter(next);
    setPage(1);
  };

  const handleChangeBloco = (next: 'Todos' | BlocoId) => {
    setBlocoFilter(next);
    setDisciplineFilter('Todas');
    setPage(1);
  };

  const handleChangeDiscipline = (next: string) => {
    setDisciplineFilter(next);
    setPage(1);
  };

  const handleChangeSearch = (next: string) => {
    setSearchQuery(next);
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilter('todas');
    setBlocoFilter('Todos');
    setDisciplineFilter('Todas');
    setSearchQuery('');
    setPage(1);
  };

  const goToPage = (targetPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, targetPage));
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, safePage + 2);
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [safePage, totalPages]);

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
      <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-3 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                  onClick={() => handleChangeFilter(tab.id)}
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
              onChange={(e) => handleChangeBloco(e.target.value as 'Todos' | BlocoId)}
              className="rounded border border-sage-border bg-paper-ground px-2.5 py-1.5 font-label text-[12px] font-bold text-forest-deep"
            >
              <option value="Todos">Todos os Blocos ({questions.length})</option>
              <option value="Bloco I">Bloco I (Português)</option>
              <option value="Bloco II">Bloco II (Específicos)</option>
              <option value="Bloco III">Bloco III (Gerais)</option>
            </select>

            <select
              aria-label="Filtrar por disciplina"
              value={disciplineFilter}
              onChange={(e) => handleChangeDiscipline(e.target.value)}
              className="rounded border border-sage-border bg-paper-ground px-2.5 py-1.5 font-label text-[12px] font-bold text-forest-deep max-w-full sm:max-w-[290px]"
            >
              <option value="Todas">
                Todas as disciplinas ({blocoScopedQuestions.length})
              </option>
              {disciplineCounts.map(([disc, count]) => (
                <option key={disc} value={disc}>
                  {disc} ({count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search + Discipline Distribution Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-sage-border/60">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-3.5 h-3.5 text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleChangeSearch(e.target.value)}
              placeholder="Buscar por palavra-chave, artigo ou ID..."
              aria-label="Buscar questões no banco VUNESP"
              className="w-full pl-8 pr-2.5 py-1.5 rounded border border-sage-border bg-paper-ground font-body text-[12px] text-light-on-surface"
            />
          </div>

          {filteredQuestions.length > 0 && (
            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
              Exibindo {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filteredQuestions.length)} de{' '}
              {filteredQuestions.length} • Página {safePage} de {totalPages}
            </span>
          )}
        </div>

        {/* Compact per-subject quick selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 pt-1">
          {disciplineCounts.map(([disc, count]) => {
            const active = disciplineFilter === disc;
            return (
              <button
                key={disc}
                type="button"
                onClick={() => handleChangeDiscipline(active ? 'Todas' : disc)}
                className={`px-2.5 py-1.5 rounded border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-forest-deep text-on-forest-deep border-forest-deep'
                    : 'bg-paper-ground text-forest-deep border-sage-border hover:border-emerald-action'
                }`}
              >
                <span className="font-label text-[11px] font-bold truncate">
                  {disc}
                </span>
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                    active ? 'text-on-forest-deep/90' : 'text-emerald-action'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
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
              : 'Altere os filtros acima ou limpe a busca para visualizar todas as questões.'}
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-2 px-4 py-2 rounded bg-emerald-action text-on-emerald-action font-label text-[12px] font-bold cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {paginatedQuestions.map((question, idx) => {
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
                    questionIndexLabel={`${question.bloco} • ${question.disciplina} (#${startIdx + idx + 1})`}
                  />
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Paginação do banco de questões"
              className="bg-light-surface-container-lowest border border-sage-border rounded-md p-3 flex items-center justify-between gap-2 flex-wrap"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="px-3 py-1.5 rounded border border-sage-border bg-paper-ground text-forest-deep font-label text-[12px] font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Anterior
              </button>

              <div className="flex items-center gap-1 flex-wrap">
                {pageNumbers[0] > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goToPage(1)}
                      className="px-2.5 py-1 rounded border border-sage-border bg-paper-ground text-forest-deep font-mono text-[12px] font-bold cursor-pointer"
                    >
                      1
                    </button>
                    {pageNumbers[0] > 2 && (
                      <span className="px-1 font-mono text-[12px] text-light-on-surface-variant">
                        ...
                      </span>
                    )}
                  </>
                )}

                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    aria-current={p === safePage ? 'page' : undefined}
                    className={`px-2.5 py-1 rounded border font-mono text-[12px] font-bold tabular-nums cursor-pointer ${
                      p === safePage
                        ? 'bg-forest-deep text-on-forest-deep border-forest-deep'
                        : 'bg-paper-ground text-forest-deep border-sage-border hover:border-emerald-action'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {pageNumbers[pageNumbers.length - 1] < totalPages && (
                  <>
                    {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                      <span className="px-1 font-mono text-[12px] text-light-on-surface-variant">
                        ...
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => goToPage(totalPages)}
                      className="px-2.5 py-1 rounded border border-sage-border bg-paper-ground text-forest-deep font-mono text-[12px] font-bold cursor-pointer"
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="px-3 py-1.5 rounded border border-sage-border bg-paper-ground text-forest-deep font-label text-[12px] font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Próxima
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
