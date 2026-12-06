import { useRef, useState } from 'react';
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
} from 'lucide-react';
import {
  ALL_CATALOG_ITEMS,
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

interface TelemetryViewProps {
  questions: VunespQuestion[];
  materials: VisualMaterial[];
  attempts: Record<string, QuestionAttempt>;
  masteredCardIds: string[];
  notesByArticle: Record<string, string>;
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
}

export function TelemetryView({
  questions,
  materials,
  attempts,
  masteredCardIds,
  notesByArticle,
  elapsedSeconds,
  activeBlock,
  blockMinutes,
  importedBatchSummaries,
  nativeBatchSummaries,
  onImportBatch,
  onRemoveImportedBatch,
  onExportBackup,
  onJumpToSource,
}: TelemetryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    warnings?: string[];
  } | null>(null);

  const submittedQuestions = questions.filter((q) => attempts[q.id]?.isSubmitted);
  const correctCount = submittedQuestions.filter(
    (q) => attempts[q.id]?.selectedOption === q.gabarito
  ).length;
  const accuracy =
    submittedQuestions.length > 0
      ? Math.round((correctCount / submittedQuestions.length) * 100)
      : 0;

  const totalNotes = Object.values(notesByArticle).filter(
    (n) => n.trim().length > 0
  ).length;

  const totalDailyMinutes = blockMinutes.I + blockMinutes.II + blockMinutes.III;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const routineProgress = Math.min(
    100,
    Math.round((elapsedMinutes / Math.max(1, totalDailyMinutes)) * 100)
  );

  // Coverage stats across all 975 base items
  const coveredRefSet = new Set<string>([
    ...questions.map((q) => q.referencia_id),
    ...materials.map((m) => m.referencia_id),
  ]);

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
            result.unlinkedRefs.length > 0
              ? result.unlinkedRefs
              : undefined,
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
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="font-label text-[11px] font-bold text-emerald-action">
            Rotina 3h/dia • Edital 01/2026 & Lotes NotebookLM
          </span>
          <h1 className="font-headline text-[20px] leading-[28px] font-bold text-forest-deep">
            Telemetria Estratégica & Cobertura da Base
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-sage-border font-mono text-[12px] text-light-on-surface-variant tabular-nums">
            {ALL_CATALOG_ITEMS.length} itens no edital
          </span>
          <button
            type="button"
            onClick={onExportBackup}
            className="px-3 py-1.5 rounded bg-forest-deep hover:bg-emerald-action text-on-forest-deep font-label text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
            <span className="font-label text-[11px] font-bold">Aproveitamento</span>
            <Target className="w-4 h-4 text-emerald-action" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {submittedQuestions.length > 0 ? `${accuracy}%` : '—'}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {correctCount}/{submittedQuestions.length} resolvidas ({questions.length} no banco)
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[11px] font-bold">Tempo na Sessão</span>
            <Clock className="w-4 h-4 text-emerald-action" aria-hidden="true" />
          </div>
          <p className="font-mono text-[22px] leading-[32px] font-bold text-forest-deep tabular-nums">
            {formatTimer(elapsedSeconds)}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {routineProgress}% da meta ({totalDailyMinutes} min)
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[11px] font-bold">Cobertura Lotes</span>
            <Database className="w-4 h-4 text-emerald-action" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {coveredRefSet.size}/{ALL_CATALOG_ITEMS.length}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {materials.length} materiais • {masteredCardIds.length} cards dominados
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-[11px] font-bold">Anotações</span>
            <BookOpen className="w-4 h-4 text-emerald-action" aria-hidden="true" />
          </div>
          <p className="font-headline text-[24px] font-bold text-forest-deep tabular-nums">
            {totalNotes}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant">
            Artigos/tópicos anotados
          </span>
        </div>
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
                  Aviso: referencia_id sem correspondência direta na base: {importFeedback.warnings.join(', ')}
                </span>
              )}
            </div>
          )}

          {/* Loaded Batches List */}
          <div className="flex flex-col gap-2 pt-1">
            <h3 className="font-label text-[11px] font-bold uppercase text-light-on-surface-variant">
              Lotes Ativos no Ecossistema ({nativeBatchSummaries.length + importedBatchSummaries.length})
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
                      <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                        {batch.totalQuestions} questões • {batch.totalMaterials} materiais • {batch.importedAt}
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
            Base Integral do Edital 01/2026 (18 Fontes • {ALL_CATALOG_ITEMS.length} itens)
          </h2>
          <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
            Clique em qualquer norma ou matriz para abrir no Estudo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CATALOG_SOURCES.map((source) => {
            const refIds = new Set(source.items.map((i) => i.referencia_id));
            const linkedQ = questions.filter((q) => refIds.has(q.referencia_id)).length;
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
                      {source.bloco} • {source.tipo_base === 'norma_legal' ? 'Norma' : 'Matriz'}
                    </span>
                    <p className="font-title text-[14px] font-bold text-forest-deep truncate">
                      {source.shortTitle}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-sage-border font-mono text-[11px] font-bold text-forest-deep tabular-nums shrink-0">
                    {source.totalItems}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-light-on-surface-variant border-t border-sage-border/70 pt-1.5 tabular-nums">
                  <span>{linkedQ} questões</span>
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
