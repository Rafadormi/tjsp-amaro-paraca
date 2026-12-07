import { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import {
  BlocoId,
  CatalogItem,
  CatalogSource,
  ROUTINE_BLOCKS,
  RoutineBlockId,
  VisualMaterial,
  VunespQuestion,
} from '../data/catalog';
import { formatTimer, NavTab } from './Header';
import { QuestionAttempt } from './QuestionCard.tsx';
import { computeCandidateAnalytics } from '../utils/candidateStats';

interface HomeViewProps {
  userName: string;
  userJurisdiction: string;
  activeBlock: RoutineBlockId;
  blockMinutes: Record<RoutineBlockId, number>;
  elapsedSeconds: number;
  activeItem: CatalogItem;
  activeSource: CatalogSource;
  questions: VunespQuestion[];
  materials: VisualMaterial[];
  attempts: Record<string, QuestionAttempt>;
  masteredCardIds: string[];
  notesByArticle: Record<string, string>;
  checklistByRef: Record<string, number[]>;
  onNavigate: (tab: NavTab) => void;
  onStartBlocoStudy: (bloco: BlocoId, routineBlock: RoutineBlockId) => void;
  onOpenBankPreset: (preset: {
    filter?: 'todas' | 'pendentes' | 'acertadas' | 'caderno_erros';
    bloco?: 'Todos' | BlocoId;
    discipline?: string;
  }) => void;
}

const ROUTINE_TO_BLOCO: Record<RoutineBlockId, BlocoId> = {
  I: 'Bloco I',
  II: 'Bloco II',
  III: 'Bloco III',
};

export function HomeView({
  userName,
  userJurisdiction,
  activeBlock,
  blockMinutes,
  elapsedSeconds,
  activeItem,
  activeSource,
  questions,
  materials,
  attempts,
  masteredCardIds,
  notesByArticle,
  checklistByRef,
  onNavigate,
  onStartBlocoStudy,
  onOpenBankPreset,
}: HomeViewProps) {
  const stats = useMemo(
    () =>
      computeCandidateAnalytics({
        questions,
        materials,
        attempts,
        notesByArticle,
        checklistByRef,
      }),
    [questions, materials, attempts, notesByArticle, checklistByRef]
  );

  const totalDailyMinutes = blockMinutes.I + blockMinutes.II + blockMinutes.III;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const routineProgress = Math.min(
    100,
    Math.round((elapsedMinutes / Math.max(1, totalDailyMinutes)) * 100)
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Candidate Overview & Primary Action */}
      <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col gap-2 max-w-3xl">
          <div className="flex items-center gap-2 flex-wrap font-label text-[12px] font-bold text-emerald-action">
            <span>Oficial de Justiça TJSP · Edital nº 01/2026</span>
            <span aria-hidden="true">·</span>
            <span>{userJurisdiction} (6ª RAJ)</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Prova em {stats.examDateLabel} ({stats.daysUntilExam} dias)
            </span>
          </div>

          <h1 className="font-headline text-[22px] leading-[30px] lg:text-[26px] lg:leading-[34px] font-bold text-forest-deep [text-wrap:balance]">
            Painel da Candidata — {userName}
          </h1>

          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
            Preparação direcionada com foco na literalidade VUNESP, rotina de{' '}
            <strong className="text-forest-deep tabular-nums">{totalDailyMinutes} min/dia</strong>{' '}
            e controle estatístico por bloco. Último ponto ativo:{' '}
            <strong className="text-forest-deep">
              {activeItem.rotulo} ({activeSource.shortTitle})
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('estudo')}
            className="px-4 py-2.5 min-h-[44px] rounded bg-forest-deep hover:bg-emerald-action text-on-forest-deep font-label text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Continuar Estudo</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenBankPreset({ filter: 'pendentes', bloco: 'Todos', discipline: 'Todas' })}
            className="px-4 py-2.5 min-h-[44px] rounded border border-emerald-action bg-paper-ground hover:bg-light-secondary-container/40 text-forest-deep font-label text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
            <span>Treinar Banco ({stats.totalBank})</span>
          </button>
        </div>
      </section>

      {/* 4-Column Real Statistics KPI Strip */}
      <section aria-label="Estatísticas principais da candidata" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Aproveitamento Global</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {stats.accuracyPct !== null ? `${stats.accuracyPct}%` : '—'}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {stats.submittedCount > 0
              ? `${stats.correctCount}/${stats.submittedCount} acertos (${stats.pureCorrectCount} sem chute)`
              : `0 de ${stats.totalBank} questões resolvidas`}
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Ritmo da Sessão</span>
            <Clock className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-mono text-[22px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {formatTimer(elapsedSeconds)}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {routineProgress}% da meta diária ({totalDailyMinutes} min)
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Caderno de Erros</span>
            <AlertCircle className="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {stats.errorNotebookCount}
          </p>
          <button
            type="button"
            onClick={() =>
              onOpenBankPreset({
                filter: 'caderno_erros',
                bloco: 'Todos',
                discipline: 'Todas',
              })
            }
            className="text-left font-label text-[12px] font-bold text-emerald-action hover:underline cursor-pointer tabular-nums"
          >
            {stats.errorNotebookCount > 0
              ? `${stats.errorCount} erros · ${stats.chuteCount} chutes (revisar)`
              : 'Nenhum erro registrado ainda'}
          </button>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Domínio & Anotações</span>
            <BarChart3 className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {masteredCardIds.length}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            Flashcards dominados · {stats.totalNotes} anotações · {stats.totalChecklistsChecked} checklists
          </span>
        </div>
      </section>

      {/* 2-Column Strategic Grid: Blocos VUNESP vs 12 Disciplinas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Desempenho por Bloco + Rotina Diária 3h */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-3">
              <div>
                <h2 className="font-headline text-[16px] font-bold text-forest-deep">
                  Termômetro por Bloco (70 Questões)
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Acompanhamento frente às regras eliminatórias da VUNESP
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('telemetria')}
                className="font-label text-[12px] font-bold text-emerald-action hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver Telemetria
              </button>
            </div>

            <div className="flex flex-col divide-y divide-sage-border">
              {stats.blocoStats.map((b) => {
                const statusText =
                  b.accuracyPct === null
                    ? 'Sem amostra'
                    : b.meetsMinimum
                    ? 'Acima do mínimo'
                    : 'Abaixo do mínimo';
                const statusColor =
                  b.accuracyPct === null
                    ? 'text-light-on-surface-variant'
                    : b.meetsMinimum
                    ? 'text-success'
                    : 'text-error';

                return (
                  <div key={b.bloco} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="font-title text-[14px] font-bold text-forest-deep">
                          {b.bloco}
                        </p>
                        <p className="font-body text-[12px] text-light-on-surface-variant">
                          {b.ruleLabel}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-[14px] font-bold text-forest-deep tabular-nums">
                          {b.accuracyPct !== null ? `${b.accuracyPct}%` : '—'}
                        </p>
                        <p className={`font-label text-[11px] font-bold ${statusColor}`}>
                          {statusText}
                        </p>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          b.accuracyPct === null
                            ? 'bg-light-outline/30'
                            : b.meetsMinimum
                            ? 'bg-emerald-action'
                            : 'bg-error'
                        }`}
                        style={{ width: `${b.accuracyPct ?? 0}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[12px] font-mono text-light-on-surface-variant tabular-nums">
                      <span>
                        {b.submitted}/{b.totalBank} resolvidas ({b.correct} acertos)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBankPreset({
                            filter: 'todas',
                            bloco: b.bloco,
                            discipline: 'Todas',
                          })
                        }
                        className="font-label text-[11px] font-bold text-emerald-action hover:underline cursor-pointer"
                      >
                        Treinar bloco
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Rotina Diária 3h/dia */}
          <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-3">
              <h2 className="font-headline text-[16px] font-bold text-forest-deep">
                Ciclo Diário 3h · Engenharia do Entendimento
              </h2>
              <span className="font-mono text-[11px] font-bold text-emerald-action tabular-nums">
                Ativo: Bloco {activeBlock}
              </span>
            </div>

            <div className="flex flex-col divide-y divide-sage-border">
              {ROUTINE_BLOCKS.map((block) => {
                const isCurrent = activeBlock === block.id;
                const mins = blockMinutes[block.id];
                const targetBloco = ROUTINE_TO_BLOCO[block.id];
                return (
                  <div
                    key={block.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-[13px] font-bold text-forest-deep truncate">
                        {block.title}
                      </p>
                      <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                        Meta diária: {mins} min {isCurrent ? '· Em andamento' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartBlocoStudy(targetBloco, block.id)}
                      className={`px-3 py-1.5 rounded font-label text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-forest-deep text-on-forest-deep'
                          : 'border border-sage-border bg-paper-ground text-forest-deep hover:border-emerald-action'
                      }`}
                    >
                      Estudar {block.id}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Desempenho nas 12 Disciplinas */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-3 flex-wrap">
            <div>
              <h2 className="font-headline text-[16px] font-bold text-forest-deep">
                Mapa de Disciplinas ({stats.disciplineStats.length} matérias · {stats.totalBank} questões)
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Clique em qualquer disciplina para abrir suas questões no Banco VUNESP
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenBankPreset({
                  filter: 'todas',
                  bloco: 'Todos',
                  discipline: 'Todas',
                })
              }
              className="font-label text-[12px] font-bold text-emerald-action hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver todas (599+)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sage-border font-label text-[11px] font-bold text-light-on-surface-variant">
                  <th className="py-2 pr-3">Disciplina</th>
                  <th className="py-2 px-2 text-right whitespace-nowrap">Resolvidas</th>
                  <th className="py-2 px-2 text-right whitespace-nowrap">Acerto</th>
                  <th className="py-2 pl-2 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-border/70 font-body text-[13px]">
                {stats.disciplineStats.map((d) => (
                  <tr key={d.disciplina} className="hover:bg-paper-ground/80 transition-colors">
                    <td className="py-2.5 pr-3">
                      <p className="font-title font-bold text-forest-deep leading-snug">
                        {d.disciplina}
                      </p>
                      <p className="font-mono text-[11px] text-light-on-surface-variant">
                        {d.bloco} · {d.totalBank} questões no banco
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] text-forest-deep tabular-nums whitespace-nowrap">
                      {d.submitted}/{d.totalBank}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] font-bold tabular-nums whitespace-nowrap">
                      <span
                        className={
                          d.accuracyPct === null
                            ? 'text-light-on-surface-variant'
                            : d.accuracyPct >= 75
                            ? 'text-success'
                            : d.accuracyPct >= 50
                            ? 'text-warning'
                            : 'text-error'
                        }
                      >
                        {d.accuracyPct !== null ? `${d.accuracyPct}%` : '—'}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBankPreset({
                            filter: 'todas',
                            bloco: 'Todos',
                            discipline: d.disciplina,
                          })
                        }
                        className="px-2.5 py-1 rounded border border-sage-border bg-paper-ground hover:border-emerald-action text-forest-deep font-label text-[11px] font-bold cursor-pointer"
                      >
                        Praticar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
