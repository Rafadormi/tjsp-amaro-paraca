import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Target,
  BookOpen,
  Upload,
  Download,
  Trash2,
  AlertTriangle,
  Database,
  AlertCircle,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ALL_CATALOG_ITEMS,
  BlocoId,
  CATALOG_SOURCES,
  ImportedBatchSummary,
  ROUTINE_BLOCKS,
  RoutineBlockId,
  VisualMaterial,
  VunespQuestion,
  parseAndValidateBatchJson,
} from '../data/catalog';
import { formatTimer } from './Header';
import { QuestionAttempt } from './QuestionCard.tsx';
import {
  Evolution30dPoint,
  computeCandidateAnalytics,
} from '../utils/candidateStats';

interface TelemetryViewProps {
  userName: string;
  userJurisdiction: string;
  questions: VunespQuestion[];
  materials: VisualMaterial[];
  attempts: Record<string, QuestionAttempt>;
  masteredCardIds: string[];
  notesByArticle: Record<string, string>;
  checklistByRef: Record<string, number[]>;
  elapsedSeconds: number;
  activeBlock: RoutineBlockId;
  blockMinutes: Record<RoutineBlockId, number>;
  importedBatchSummaries: ImportedBatchSummary[];
  nativeBatchSummaries: ImportedBatchSummary[];
  onImportBatch: (payload: {
    loteId: string;
    descricao?: string;
    questions: VunespQuestion[];
    materials: VisualMaterial[];
    unlinkedRefs: string[];
  }) => void;
  onRemoveImportedBatch: (loteId: string) => void;
  onExportBackup: () => void;
  onJumpToSource: (sourceId: string) => void;
  onOpenBankPreset: (preset: {
    filter?: 'todas' | 'pendentes' | 'acertadas' | 'caderno_erros';
    bloco?: 'Todos' | BlocoId;
    discipline?: string;
  }) => void;
}

export function TelemetryView({
  userName,
  userJurisdiction,
  questions,
  materials,
  attempts,
  masteredCardIds,
  notesByArticle,
  checklistByRef,
  elapsedSeconds,
  activeBlock,
  blockMinutes,
  importedBatchSummaries,
  nativeBatchSummaries,
  onImportBatch,
  onRemoveImportedBatch,
  onExportBackup,
  onJumpToSource,
  onOpenBankPreset,
}: TelemetryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [chartMode, setChartMode] = useState<'acumulado' | 'diario'>('acumulado');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    warnings?: string[];
  } | null>(null);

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

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseAndValidateBatchJson(text);
      if (!result.ok) {
        setImportFeedback({ type: 'error', message: result.error });
      } else {
        onImportBatch(result);
        setImportFeedback({
          type: 'success',
          message: `Lote ${result.loteId} importado: ${result.questions.length} questões e ${result.materials.length} materiais visuais vinculados.`,
          warnings:
            result.unlinkedRefs.length > 0 ? result.unlinkedRefs : undefined,
        });
      }
    } catch {
      setImportFeedback({
        type: 'error',
        message: 'Não foi possível ler o arquivo selecionado.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Strip */}
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2 flex-wrap font-label text-[12px] font-bold text-emerald-action">
            <span>{userName}</span>
            <span aria-hidden="true">·</span>
            <span>{userJurisdiction}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {stats.examDateLabel} ({stats.daysUntilExam}d)
            </span>
          </div>
          <h1 className="font-headline text-[20px] leading-[28px] font-bold text-forest-deep">
            Telemetria Estratégica & Estatísticas da Candidata
          </h1>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
            {ALL_CATALOG_ITEMS.length} itens no edital · {questions.length} questões no banco
          </span>
          <button
            type="button"
            onClick={onExportBackup}
            className="px-3.5 py-2 rounded bg-forest-deep hover:bg-emerald-action text-on-forest-deep font-label text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Exportar Backup JSON
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Aproveitamento Global</span>
            <Target className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {stats.accuracyPct !== null ? `${stats.accuracyPct}%` : '—'}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {stats.correctCount}/{stats.submittedCount} resolvidas · {stats.pureCorrectCount} sem chute
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Tempo na Sessão</span>
            <Clock className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-mono text-[22px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {formatTimer(elapsedSeconds)}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {routineProgress}% da meta ({totalDailyMinutes} min/dia)
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Cobertura do Edital</span>
            <Database className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {stats.coveredRefsCount}/{stats.totalCatalogItems}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {stats.coveragePct}% da base · {materials.length} materiais visuais
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[12px] font-bold">Memória & Registros</span>
            <BookOpen className="w-4 h-4 text-emerald-action shrink-0" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {masteredCardIds.length}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            Flashcards · {stats.totalNotes} anotações · {stats.totalChecklistsChecked} checklists
          </span>
        </div>
      </div>

      {/* Recharts 30-Day Evolution Chart */}
      <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex items-start sm:items-center justify-between gap-3 border-b border-sage-border pb-3 flex-wrap">
          <div>
            <div className="flex items-center gap-1.5 font-label text-[11px] font-bold text-emerald-action">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Série Histórica · Últimos 30 dias</span>
            </div>
            <h2 className="font-headline text-[16px] font-bold text-forest-deep">
              Evolução de Questões Respondidas e Aproveitamento Acumulado
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Modo de exibição de questões no gráfico"
            className="inline-flex p-1 rounded-md bg-light-surface-container-low border border-sage-border gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartMode === 'acumulado'}
              onClick={() => setChartMode('acumulado')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                chartMode === 'acumulado'
                  ? 'bg-forest-deep text-on-forest-deep'
                  : 'text-light-on-surface-variant hover:text-forest-deep'
              }`}
            >
              Total Acumulado
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartMode === 'diario'}
              onClick={() => setChartMode('diario')}
              className={`px-3 py-1.5 rounded font-label text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                chartMode === 'diario'
                  ? 'bg-forest-deep text-on-forest-deep'
                  : 'text-light-on-surface-variant hover:text-forest-deep'
              }`}
            >
              Por Dia
            </button>
          </div>
        </div>

        {stats.submittedCount === 0 && (
          <div className="px-3.5 py-2.5 rounded border border-sage-border bg-paper-ground flex items-center justify-between gap-3 flex-wrap">
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Nenhuma questão resolvida ainda nos últimos 30 dias. Responda sua primeira questão para iniciar a curva de evolução.
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenBankPreset({
                  filter: 'pendentes',
                  bloco: 'Todos',
                  discipline: 'Todas',
                })
              }
              className="px-3 py-1.5 rounded bg-emerald-action text-on-emerald-action font-label text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Responder Questões
            </button>
          </div>
        )}

        <div className="w-full h-[290px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={stats.evolution30d}
              margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D8" />
              <XAxis
                dataKey="label"
                interval={4}
                tick={{ fontSize: 11, fill: '#464E4B', fontFamily: 'Red Hat Mono, monospace' }}
                stroke="#DCE3D8"
              />
              <YAxis
                yAxisId="left"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#193C35', fontFamily: 'Red Hat Mono, monospace' }}
                stroke="#DCE3D8"
                width={38}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: '#285B48', fontFamily: 'Red Hat Mono, monospace' }}
                stroke="#DCE3D8"
                width={44}
              />
              <ReferenceLine
                yAxisId="right"
                y={50}
                stroke="#9A5B13"
                strokeDasharray="4 4"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const point = payload[0]?.payload as Evolution30dPoint | undefined;
                  if (!point) return null;
                  return (
                    <div className="bg-light-surface-container-lowest border border-sage-border rounded p-3 shadow-sm text-[12px] flex flex-col gap-1">
                      <p className="font-mono font-bold text-forest-deep border-b border-sage-border pb-1">
                        {point.fullDateLabel}
                      </p>
                      <p className="font-mono text-forest-deep tabular-nums">
                        No dia: <strong>{point.questoesDia}</strong> ({point.acertosDia} acertos)
                      </p>
                      <p className="font-mono text-forest-deep tabular-nums">
                        Acumulado: <strong>{point.questoesAcumuladas}</strong> questões
                      </p>
                      <p className="font-mono text-emerald-action tabular-nums">
                        Acerto acumulado:{' '}
                        <strong>
                          {point.acertosAcumuladosPct !== null
                            ? `${point.acertosAcumuladosPct}%`
                            : 'Sem amostra'}
                        </strong>
                      </p>
                    </div>
                  );
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', fontFamily: 'Lato, sans-serif' }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey={chartMode === 'acumulado' ? 'questoesAcumuladas' : 'questoesDia'}
                name={
                  chartMode === 'acumulado'
                    ? 'Questões respondidas (acumulado)'
                    : 'Questões respondidas (no dia)'
                }
                stroke="#193C35"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: '#193C35' }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="acertosAcumuladosPct"
                name="Percentual de acertos acumulado (%)"
                stroke="#285B48"
                strokeWidth={2.5}
                connectNulls
                dot={{ r: 2.5, fill: '#285B48' }}
                activeDot={{ r: 5, fill: '#285B48' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="font-body text-[11px] text-light-on-surface-variant">
          Linha tracejada âmbar indica o mínimo eliminatório de 50% exigido pela VUNESP nos Blocos I e II.
        </p>
      </section>

      {/* Desempenho Analítico por Disciplina (12 Matérias) */}
      <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-sage-border pb-2.5 flex-wrap gap-2">
          <div>
            <h2 className="font-headline text-[16px] font-bold text-forest-deep">
              Desempenho por Disciplina ({stats.disciplineStats.length} matérias)
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Acompanhamento de resolução, acertos líquidos, chutes marcados e taxa de aproveitamento
            </p>
          </div>
          <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
            {stats.submittedCount} resolvidas de {stats.totalBank} disponíveis
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sage-border font-label text-[11px] font-bold text-light-on-surface-variant">
                <th className="py-2 pr-3">Disciplina</th>
                <th className="py-2 px-2">Bloco</th>
                <th className="py-2 px-2 text-right">Banco</th>
                <th className="py-2 px-2 text-right">Resolvidas</th>
                <th className="py-2 px-2 text-right">Acertos</th>
                <th className="py-2 px-2 text-right">Chutes</th>
                <th className="py-2 px-2 text-right">Erros</th>
                <th className="py-2 px-2 text-right">Taxa</th>
                <th className="py-2 px-2">Situação</th>
                <th className="py-2 pl-2 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/70 font-body text-[13px]">
              {stats.disciplineStats.map((d) => {
                const statusInfo =
                  d.accuracyPct === null
                    ? { label: 'Sem amostra', cls: 'text-light-on-surface-variant' }
                    : d.accuracyPct >= 75
                    ? { label: 'Competitivo', cls: 'text-success font-bold' }
                    : d.accuracyPct >= 50
                    ? { label: 'Na meta', cls: 'text-warning font-bold' }
                    : { label: 'Atenção (<50%)', cls: 'text-error font-bold' };

                return (
                  <tr key={d.disciplina} className="hover:bg-paper-ground/80 transition-colors">
                    <td className="py-2.5 pr-3 font-title font-bold text-forest-deep">
                      {d.disciplina}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-light-on-surface-variant whitespace-nowrap">
                      {d.bloco}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] tabular-nums">
                      {d.totalBank}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] tabular-nums">
                      {d.submitted}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] text-success tabular-nums">
                      {d.correct}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] text-warning tabular-nums">
                      {d.chutes}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] text-error tabular-nums">
                      {d.errors}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-[12px] font-bold text-forest-deep tabular-nums">
                      {d.accuracyPct !== null ? `${d.accuracyPct}%` : '—'}
                    </td>
                    <td className={`py-2.5 px-2 font-label text-[11px] whitespace-nowrap ${statusInfo.cls}`}>
                      {statusInfo.label}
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
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Diagnóstico do Caderno de Erros & Fila de Revisão Espaçada */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-sage-border pb-2.5 gap-2">
            <div>
              <h2 className="font-headline text-[16px] font-bold text-forest-deep">
                Diagnóstico de Erros por Causa Raiz
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Classificação das questões enviadas ao Caderno de Erros
              </p>
            </div>
            <span className="font-mono text-[12px] font-bold text-warning tabular-nums">
              {stats.errorNotebookCount} itens
            </span>
          </div>

          {stats.errorNotebookCount === 0 ? (
            <div className="py-4 text-center flex flex-col items-center gap-1.5">
              <AlertCircle className="w-5 h-5 text-light-outline" aria-hidden="true" />
              <p className="font-body text-[13px] text-light-on-surface-variant">
                Ainda não há erros ou chutes marcados. Ao responder questões com erro ou sinalizar chute, o diagnóstico por motivo aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {stats.motivoBreakdown.map((m) => (
                <div key={m.value} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-title font-bold text-forest-deep">
                      {m.label}
                    </span>
                    <span className="font-mono text-light-on-surface-variant tabular-nums">
                      {m.count} ({m.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-warning"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between border-b border-sage-border pb-2.5 gap-2">
              <div>
                <h2 className="font-headline text-[16px] font-bold text-forest-deep">
                  Fila de Revisão Espaçada (1d · 3d · 7d · 15d)
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Distribuição das questões ativas em ciclo de retenção
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenBankPreset({
                    filter: 'caderno_erros',
                    bloco: 'Todos',
                    discipline: 'Todas',
                  })
                }
                className="font-label text-[12px] font-bold text-emerald-action hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Abrir Caderno de Erros
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3">
              {stats.revisionQueue.map((bucket) => (
                <div
                  key={bucket.days}
                  className="p-3 rounded border border-sage-border bg-paper-ground flex flex-col gap-0.5"
                >
                  <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                    Ciclo {bucket.days}d
                  </span>
                  <span className="font-headline text-[22px] font-bold text-forest-deep tabular-nums">
                    {bucket.count}
                  </span>
                  <span className="font-body text-[11px] text-light-on-surface-variant">
                    {bucket.count === 1 ? 'questão' : 'questões'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="font-body text-[12px] text-light-on-surface-variant border-t border-sage-border pt-2.5">
            Regra operacional: acertos com chute e erros permanecem no Caderno de Erros até avançarem pelos ciclos de 1, 3, 7 e 15 dias.
          </p>
        </section>
      </div>

      {/* Batch Importer & Routine Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-sage-border pb-2.5">
            <h2 className="font-headline text-[16px] font-bold text-forest-deep">
              Importador de Lotes JSON (NotebookLM)
            </h2>
            <span className="font-mono text-[11px] text-emerald-action">
              referencia_id
            </span>
          </div>

          <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
            Carregue lotes JSON contendo <code className="font-mono">questoes_objetivas</code> e{' '}
            <code className="font-mono">materiais_visuais</code>. O sistema valida e vincula automaticamente cada item às 18 fontes do edital.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-4 min-h-[44px] rounded border-2 border-dashed border-emerald-action bg-paper-ground hover:bg-light-secondary-container/40 text-forest-deep font-label text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-action" aria-hidden="true" />
            Selecionar Arquivo Lote (.json)
          </button>

          {importFeedback && (
            <div
              className={`p-3 rounded border text-[13px] flex flex-col gap-1 ${
                importFeedback.type === 'success'
                  ? 'bg-success-container text-on-success-container border-success/30'
                  : 'bg-error-container text-on-error-container border-error/30'
              }`}
            >
              <span className="font-bold flex items-center gap-1.5">
                {importFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                {importFeedback.message}
              </span>
              {importFeedback.warnings && (
                <span className="font-mono text-[11px]">
                  Aviso: referencia_id sem correspondência direta na base:{' '}
                  {importFeedback.warnings.join(', ')}
                </span>
              )}
            </div>
          )}

          {/* Loaded Batches List */}
          <div className="flex flex-col gap-2 pt-1">
            <h3 className="font-label text-[11px] font-bold text-light-on-surface-variant">
              Lotes ativos no ecossistema ({nativeBatchSummaries.length + importedBatchSummaries.length})
            </h3>
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {[...nativeBatchSummaries, ...importedBatchSummaries].map((batch) => {
                const isCustom = importedBatchSummaries.some(
                  (b) => b.lote_id === batch.lote_id
                );
                return (
                  <div
                    key={batch.lote_id}
                    className="p-2.5 rounded border border-sage-border bg-paper-ground flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[12px] font-bold text-forest-deep truncate">
                        {batch.lote_id}
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant truncate tabular-nums">
                        {batch.totalQuestions} questões · {batch.totalMaterials} materiais · {batch.importedAt}
                      </p>
                    </div>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => onRemoveImportedBatch(batch.lote_id)}
                        aria-label={`Remover lote ${batch.lote_id}`}
                        className="p-1.5 rounded text-error hover:bg-error-container cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Routine 3h/day */}
        <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-sage-border pb-2.5">
            <h2 className="font-headline text-[16px] font-bold text-forest-deep">
              Ciclo Diário 3h (Blocos I, II e III)
            </h2>
            <span className="font-mono text-[11px] text-emerald-action tabular-nums">
              Ativo: Bloco {activeBlock}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {ROUTINE_BLOCKS.map((block) => {
              const isCurrent = activeBlock === block.id;
              const mins = blockMinutes[block.id];
              const pct = Math.round((mins / Math.max(1, totalDailyMinutes)) * 100);
              return (
                <div
                  key={block.id}
                  className={`p-3 rounded border ${
                    isCurrent
                      ? 'border-forest-deep bg-light-secondary-container/40'
                      : 'border-sage-border bg-paper-ground'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-title text-[13px] font-bold text-forest-deep">
                      {block.title}
                    </span>
                    <span className="font-mono text-[12px] font-bold text-emerald-action tabular-nums">
                      {mins} min ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isCurrent ? 'bg-forest-deep' : 'bg-emerald-action/60'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 18 Base Files Full Coverage Matrix */}
      <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-sage-border pb-2.5 flex-wrap gap-2">
          <h2 className="font-headline text-[16px] font-bold text-forest-deep">
            Base Integral do Edital 01/2026 (18 Fontes · {ALL_CATALOG_ITEMS.length} itens)
          </h2>
          <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
            Clique em qualquer norma ou matriz para abrir no Estudo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CATALOG_SOURCES.map((source) => {
            const refIds = new Set(source.items.map((i) => i.referencia_id));
            const linkedQuestions = questions.filter((q) => refIds.has(q.referencia_id));
            const solvedInSource = linkedQuestions.filter(
              (q) => attempts[q.id]?.isSubmitted
            ).length;
            const linkedM = materials.filter((m) => refIds.has(m.referencia_id)).length;

            return (
              <button
                key={source.id}
                type="button"
                onClick={() => onJumpToSource(source.id)}
                className="text-left p-3 rounded border border-sage-border bg-paper-ground hover:border-emerald-action transition-colors flex flex-col justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold text-emerald-action">
                      {source.bloco} · {source.tipo_base === 'norma_legal' ? 'Norma' : 'Matriz'}
                    </span>
                    <p className="font-title text-[14px] font-bold text-forest-deep truncate">
                      {source.shortTitle}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-forest-deep tabular-nums shrink-0">
                    {source.totalItems} {source.tipo_base === 'norma_legal' ? 'arts.' : 'tóp.'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-light-on-surface-variant border-t border-sage-border/70 pt-1.5 tabular-nums">
                  <span>
                    {solvedInSource}/{linkedQuestions.length} questões
                  </span>
                  <span>{linkedM} visuais</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
