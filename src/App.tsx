import { useEffect, useMemo, useState } from 'react';
import { Search, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BlocoId,
  CATALOG_ITEM_MAP,
  CATALOG_SOURCES,
  ImportedBatchSummary,
  MotivoErro,
  NATIVE_BATCH_SUMMARIES,
  NATIVE_MATERIALS,
  NATIVE_QUESTIONS,
  RoutineBlockId,
  VisualMaterial,
  VunespQuestion,
} from './data/catalog';
import { Header, NavTab } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { QuestionAttempt, QuestionCard } from './components/QuestionCard.tsx';
import { LeiSecaPanel } from './components/LeiSecaPanel';
import { VisualStudioPanel } from './components/VisualStudioPanel';
import { NotesDrawer } from './components/NotesDrawer';
import { HomeView } from './components/HomeView';
import { TelemetryView } from './components/TelemetryView';
import { BankFilter, BankPreset, VunespBankView } from './components/VunespBankView';
import { ProfileView } from './components/ProfileView';

type StudyTab = 'questoes' | 'leiseca' | 'estudio';

const INITIAL_TIMER_SECONDS = 1 * 3600 + 42 * 60 + 18; // 01:42:18
const DEFAULT_REF_ID = 'LEI_13105_2015_252';
const STORAGE_KEY = 'amaro_paraca_norma_state_v2';

interface PersistedState {
  activeRefId: string;
  activeBlock: RoutineBlockId;
  elapsedSeconds: number;
  attempts: Record<string, QuestionAttempt>;
  masteredCardIds: string[];
  notesByArticle: Record<string, string>;
  checklistByRef: Record<string, number[]>;
  userName: string;
  userJurisdiction: string;
  blockMinutes: Record<RoutineBlockId, number>;
  importedQuestions: VunespQuestion[];
  importedMaterials: VisualMaterial[];
  importedBatchSummaries: ImportedBatchSummary[];
}

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    activeRefId: DEFAULT_REF_ID,
    activeBlock: 'II',
    elapsedSeconds: INITIAL_TIMER_SECONDS,
    attempts: {},
    masteredCardIds: [],
    notesByArticle: {},
    checklistByRef: {},
    userName: 'Cristina Amaro Begosso',
    userJurisdiction: '41ª CJ Ribeirão Preto',
    blockMinutes: { I: 45, II: 90, III: 45 },
    importedQuestions: [],
    importedMaterials: [],
    importedBatchSummaries: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaults,
      ...parsed,
      activeRefId:
        parsed.activeRefId && CATALOG_ITEM_MAP[parsed.activeRefId]
          ? parsed.activeRefId
          : DEFAULT_REF_ID,
      blockMinutes: {
        ...defaults.blockMinutes,
        ...(parsed.blockMinutes ?? {}),
      },
      importedQuestions: Array.isArray(parsed.importedQuestions)
        ? parsed.importedQuestions
        : [],
      importedMaterials: Array.isArray(parsed.importedMaterials)
        ? parsed.importedMaterials
        : [],
      importedBatchSummaries: Array.isArray(parsed.importedBatchSummaries)
        ? parsed.importedBatchSummaries
        : [],
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [activeNav, setActiveNav] = useState<NavTab>('inicio');
  const [mobileTab, setMobileTab] = useState<StudyTab>('questoes');
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [articleQuestionIdx, setArticleQuestionIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyWithContent, setOnlyWithContent] = useState<boolean>(false);
  const [bankPreset, setBankPreset] = useState<BankPreset | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setPersisted((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  // Merge native LOTE_00 / LOTE_01 with user-imported batches (dedup by id)
  const allQuestions = useMemo(() => {
    const map = new Map<string, VunespQuestion>();
    for (const q of NATIVE_QUESTIONS) map.set(q.id, q);
    for (const q of persisted.importedQuestions) map.set(q.id, q);
    return Array.from(map.values());
  }, [persisted.importedQuestions]);

  const allMaterials = useMemo(() => {
    const map = new Map<string, VisualMaterial>();
    for (const m of NATIVE_MATERIALS) map.set(m.id, m);
    for (const m of persisted.importedMaterials) map.set(m.id, m);
    return Array.from(map.values());
  }, [persisted.importedMaterials]);

  const refsWithContentSet = useMemo(() => {
    const s = new Set<string>();
    for (const q of allQuestions) s.add(q.referencia_id);
    for (const m of allMaterials) s.add(m.referencia_id);
    return s;
  }, [allQuestions, allMaterials]);

  const availableQuestionRefs = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ referencia_id: string; label: string }> = [];
    for (const q of allQuestions) {
      if (!seen.has(q.referencia_id) && CATALOG_ITEM_MAP[q.referencia_id]) {
        seen.add(q.referencia_id);
        const item = CATALOG_ITEM_MAP[q.referencia_id];
        list.push({
          referencia_id: q.referencia_id,
          label: `${item.rotulo} (${item.disciplina.split(' ')[0]})`,
        });
      }
    }
    return list;
  }, [allQuestions]);

  const availableMaterialRefs = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ referencia_id: string; label: string }> = [];
    for (const m of allMaterials) {
      if (!seen.has(m.referencia_id) && CATALOG_ITEM_MAP[m.referencia_id]) {
        seen.add(m.referencia_id);
        const item = CATALOG_ITEM_MAP[m.referencia_id];
        list.push({
          referencia_id: m.referencia_id,
          label: `${item.rotulo} (${m.formato === 'folha_a4' ? 'A4' : 'Slides'})`,
        });
      }
    }
    return list;
  }, [allMaterials]);

  const activeItem =
    CATALOG_ITEM_MAP[persisted.activeRefId] ??
    CATALOG_ITEM_MAP[DEFAULT_REF_ID] ??
    CATALOG_SOURCES[0].items[0];

  const activeSource =
    CATALOG_SOURCES.find((s) => s.id === activeItem.sourceId) ?? CATALOG_SOURCES[0];

  const sourcesInActiveBloco = useMemo(
    () => CATALOG_SOURCES.filter((s) => s.bloco === activeSource.bloco),
    [activeSource.bloco]
  );

  const filteredSourceItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSource.items.filter((it) => {
      if (onlyWithContent && !refsWithContentSet.has(it.referencia_id)) {
        return false;
      }
      if (!q) return true;
      return it.searchText.includes(q);
    });
  }, [activeSource, searchQuery, onlyWithContent, refsWithContentSet]);

  const itemQuestions = useMemo(
    () => allQuestions.filter((q) => q.referencia_id === activeItem.referencia_id),
    [allQuestions, activeItem.referencia_id]
  );

  const itemMaterials = useMemo(
    () => allMaterials.filter((m) => m.referencia_id === activeItem.referencia_id),
    [allMaterials, activeItem.referencia_id]
  );

  const activeQuestion =
    itemQuestions.length > 0
      ? itemQuestions[articleQuestionIdx % itemQuestions.length]
      : null;

  const activeAttempt: QuestionAttempt = activeQuestion
    ? persisted.attempts[activeQuestion.id] ?? {
        selectedOption: null,
        crossedOptions: [],
        isSubmitted: false,
      }
    : { selectedOption: null, crossedOptions: [], isSubmitted: false };

  const handleSelectRef = (referenciaId: string) => {
    if (!CATALOG_ITEM_MAP[referenciaId]) return;
    setPersisted((prev) => ({ ...prev, activeRefId: referenciaId }));
    setArticleQuestionIdx(0);
  };

  const handleSelectBloco = (bloco: BlocoId) => {
    const firstSource = CATALOG_SOURCES.find((s) => s.bloco === bloco);
    if (!firstSource || firstSource.items.length === 0) return;
    setSearchQuery('');
    const preferred =
      firstSource.items.find((i) => refsWithContentSet.has(i.referencia_id)) ??
      firstSource.items[0];
    handleSelectRef(preferred.referencia_id);
  };

  const handleSelectSource = (sourceId: string) => {
    const source = CATALOG_SOURCES.find((s) => s.id === sourceId);
    if (!source || source.items.length === 0) return;
    setSearchQuery('');
    const preferred =
      source.items.find((i) => refsWithContentSet.has(i.referencia_id)) ??
      source.items[0];
    handleSelectRef(preferred.referencia_id);
  };

  const handleOpenBankPreset = (preset: {
    filter?: BankFilter;
    bloco?: 'Todos' | BlocoId;
    discipline?: string;
  }) => {
    setBankPreset({ ...preset, key: Date.now() });
    setActiveNav('vunesp');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartBlocoStudy = (bloco: BlocoId, routineBlock: RoutineBlockId) => {
    setPersisted((prev) => ({ ...prev, activeBlock: routineBlock }));
    handleSelectBloco(bloco);
    setActiveNav('estudo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentIdxInSource = activeSource.items.findIndex(
    (i) => i.referencia_id === activeItem.referencia_id
  );

  const handleSelectOption = (questionId: string, letter: string) => {
    setPersisted((prev) => {
      const current = prev.attempts[questionId] ?? {
        selectedOption: null,
        crossedOptions: [],
        isSubmitted: false,
      };
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: { ...current, selectedOption: letter },
        },
      };
    });
  };

  const handleToggleCross = (questionId: string, letter: string) => {
    setPersisted((prev) => {
      const current = prev.attempts[questionId] ?? {
        selectedOption: null,
        crossedOptions: [],
        isSubmitted: false,
      };
      const exists = current.crossedOptions.includes(letter);
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: {
            ...current,
            crossedOptions: exists
              ? current.crossedOptions.filter((l) => l !== letter)
              : [...current.crossedOptions, letter],
          },
        },
      };
    });
  };

  const handleToggleChute = (questionId: string, marcadoChute: boolean) => {
    setPersisted((prev) => {
      const current = prev.attempts[questionId] ?? {
        selectedOption: null,
        crossedOptions: [],
        isSubmitted: false,
      };
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: { ...current, marcadoChute },
        },
      };
    });
  };

  const handleChangeMotivo = (questionId: string, motivoErro: MotivoErro) => {
    setPersisted((prev) => {
      const current = prev.attempts[questionId] ?? {
        selectedOption: null,
        crossedOptions: [],
        isSubmitted: false,
      };
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: { ...current, motivoErro },
        },
      };
    });
  };

  const handleSubmitQuestion = (questionId: string) => {
    setPersisted((prev) => {
      const current = prev.attempts[questionId];
      if (!current?.selectedOption) return prev;
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: {
            ...current,
            isSubmitted: true,
            motivoErro: current.motivoErro ?? 'troca_prazo',
            answeredAt: new Date().toISOString(),
            reviewStageDays: 1,
          },
        },
      };
    });
  };

  const handleResetQuestion = (questionId: string) => {
    setPersisted((prev) => ({
      ...prev,
      attempts: {
        ...prev.attempts,
        [questionId]: {
          selectedOption: null,
          crossedOptions: [],
          isSubmitted: false,
          marcadoChute: false,
          motivoErro: 'troca_prazo',
        },
      },
    }));
  };

  const handleAdvanceReviewStage = (questionId: string) => {
    const stages = [1, 3, 7, 15];
    setPersisted((prev) => {
      const current = prev.attempts[questionId];
      if (!current) return prev;
      const idx = stages.indexOf(current.reviewStageDays ?? 1);
      const nextStage = stages[Math.min(stages.length - 1, idx + 1)];
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: { ...current, reviewStageDays: nextStage },
        },
      };
    });
  };

  const handleToggleChecklistItem = (referenciaId: string, idx: number) => {
    setPersisted((prev) => {
      const current = prev.checklistByRef[referenciaId] ?? [];
      const exists = current.includes(idx);
      return {
        ...prev,
        checklistByRef: {
          ...prev.checklistByRef,
          [referenciaId]: exists
            ? current.filter((i) => i !== idx)
            : [...current, idx],
        },
      };
    });
  };

  const handleToggleMastered = (cardId: string) => {
    setPersisted((prev) => {
      const exists = prev.masteredCardIds.includes(cardId);
      return {
        ...prev,
        masteredCardIds: exists
          ? prev.masteredCardIds.filter((id) => id !== cardId)
          : [...prev.masteredCardIds, cardId],
      };
    });
  };

  const handleSaveNote = (articleId: string, content: string) => {
    setPersisted((prev) => ({
      ...prev,
      notesByArticle: { ...prev.notesByArticle, [articleId]: content },
    }));
  };

  const handleImportBatch = (payload: {
    loteId: string;
    descricao?: string;
    questions: VunespQuestion[];
    materials: VisualMaterial[];
    unlinkedRefs: string[];
  }) => {
    setPersisted((prev) => {
      const qMap = new Map(prev.importedQuestions.map((q) => [q.id, q]));
      for (const q of payload.questions) qMap.set(q.id, q);

      const mMap = new Map(prev.importedMaterials.map((m) => [m.id, m]));
      for (const m of payload.materials) mMap.set(m.id, m);

      const summary: ImportedBatchSummary = {
        lote_id: payload.loteId,
        descricao: payload.descricao,
        importedAt: new Date().toLocaleDateString('pt-BR'),
        totalQuestions: payload.questions.length,
        totalMaterials: payload.materials.length,
        unlinkedRefs: payload.unlinkedRefs,
      };

      const filteredSummaries = prev.importedBatchSummaries.filter(
        (b) => b.lote_id !== payload.loteId
      );

      return {
        ...prev,
        importedQuestions: Array.from(qMap.values()),
        importedMaterials: Array.from(mMap.values()),
        importedBatchSummaries: [...filteredSummaries, summary],
      };
    });
  };

  const handleRemoveImportedBatch = (loteId: string) => {
    setPersisted((prev) => ({
      ...prev,
      importedQuestions: prev.importedQuestions.filter((q) => q.loteId !== loteId),
      importedMaterials: prev.importedMaterials.filter((m) => m.loteId !== loteId),
      importedBatchSummaries: prev.importedBatchSummaries.filter(
        (b) => b.lote_id !== loteId
      ),
    }));
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(persisted, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amaro-paraca-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAllProgress = () => {
    setPersisted((prev) => ({
      ...prev,
      elapsedSeconds: INITIAL_TIMER_SECONDS,
      attempts: {},
      masteredCardIds: [],
      checklistByRef: {},
    }));
  };

  const renderEmptyQuestionCard = () => (
    <section className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-sage-border pb-2.5">
        <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-forest-deep font-label text-[11px] font-bold">
          VUNESP • {activeItem.referencia_id}
        </span>
        <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
          {activeItem.professor}
        </span>
      </div>

      <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
        Ainda não há questão objetiva vinculada a{' '}
        <strong className="font-mono text-forest-deep">{activeItem.referencia_id}</strong>.
        Você pode ler a Lei Seca/Matriz ao lado ou importar um novo lote JSON na aba{' '}
        <strong>Telemetria</strong>. Itens com questões já disponíveis:
      </p>

      <div className="flex flex-wrap gap-1.5">
        {availableQuestionRefs.slice(0, 12).map((ref) => (
          <button
            key={ref.referencia_id}
            type="button"
            onClick={() => handleSelectRef(ref.referencia_id)}
            className="px-2.5 py-1.5 rounded border border-sage-border bg-paper-ground hover:border-emerald-action text-forest-deep font-label text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-emerald-action" aria-hidden="true" />
            {ref.label}
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="bg-paper-ground text-light-on-surface font-body min-h-screen flex flex-col pb-20 lg:pb-8">
      <Header
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        activeBlock={persisted.activeBlock}
        onSelectBlock={(block) =>
          setPersisted((prev) => ({ ...prev, activeBlock: block }))
        }
        elapsedSeconds={persisted.elapsedSeconds}
        isTimerRunning={isTimerRunning}
        onToggleTimer={() => setIsTimerRunning((r) => !r)}
        userName={persisted.userName}
        userJurisdiction={persisted.userJurisdiction}
        blockMinutes={persisted.blockMinutes}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 lg:p-6 flex flex-col gap-4 lg:gap-5">
        {activeNav === 'inicio' && (
          <HomeView
            userName={persisted.userName}
            userJurisdiction={persisted.userJurisdiction}
            activeBlock={persisted.activeBlock}
            blockMinutes={persisted.blockMinutes}
            elapsedSeconds={persisted.elapsedSeconds}
            activeItem={activeItem}
            activeSource={activeSource}
            questions={allQuestions}
            materials={allMaterials}
            attempts={persisted.attempts}
            masteredCardIds={persisted.masteredCardIds}
            notesByArticle={persisted.notesByArticle}
            checklistByRef={persisted.checklistByRef}
            onNavigate={(tab) => {
              setActiveNav(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartBlocoStudy={handleStartBlocoStudy}
            onOpenBankPreset={handleOpenBankPreset}
          />
        )}

        {activeNav === 'estudo' && (
          <>
            {/* Contexto do Artigo / Tópico */}
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <span className="font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-emerald-action">
                    {activeItem.bloco} • {activeItem.disciplina}
                  </span>
                  <h1 className="font-headline text-[18px] leading-[26px] lg:text-[22px] lg:leading-[30px] font-bold text-forest-deep">
                    {activeItem.rotulo}{' '}
                    {activeItem.kind === 'norma_legal'
                      ? `— ${activeSource.shortTitle}`
                      : `— ${activeItem.titulo_topico.slice(0, 60)}${
                          activeItem.titulo_topico.length > 60 ? '...' : ''
                        }`}
                  </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-sage-border font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                    {activeItem.referencia_id}
                  </span>
                </div>
              </div>

              {/* Seletor Hierárquico: Bloco -> Norma/Matriz -> Busca & Dispositivo */}
              <div className="no-print bg-light-surface-container-lowest border border-sage-border rounded-md p-3 flex flex-col gap-2.5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  {/* Blocos I, II, III */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['Bloco I', 'Bloco II', 'Bloco III'] as BlocoId[]).map(
                      (bloco) => {
                        const active = activeSource.bloco === bloco;
                        return (
                          <button
                            key={bloco}
                            type="button"
                            onClick={() => handleSelectBloco(bloco)}
                            className={`px-3 py-1.5 rounded-sm border font-label text-[12px] font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-forest-deep text-on-forest-deep border-forest-deep'
                                : 'bg-paper-ground text-forest-deep border-sage-border hover:bg-light-surface-container-low'
                            }`}
                          >
                            {bloco}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Filtro rápido e Busca */}
                  <div className="flex items-center gap-2 flex-wrap flex-1 lg:justify-end">
                    <div className="relative flex-1 sm:flex-initial sm:w-56">
                      <Search
                        className="w-3.5 h-3.5 text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar artigo ou termo..."
                        aria-label="Buscar artigo ou tópico na norma selecionada"
                        className="w-full pl-8 pr-2.5 py-1.5 rounded border border-sage-border bg-paper-ground font-body text-[12px] text-light-on-surface"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setOnlyWithContent((v) => !v)}
                      aria-pressed={onlyWithContent}
                      className={`px-2.5 py-1.5 rounded border font-label text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        onlyWithContent
                          ? 'bg-emerald-action text-on-emerald-action border-emerald-action'
                          : 'bg-paper-ground text-forest-deep border-sage-border hover:bg-light-surface-container-low'
                      }`}
                    >
                      Só com lotes ({refsWithContentSet.size})
                    </button>
                  </div>
                </div>

                {/* Seletores de Norma/Matriz e Item */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-5">
                    <label htmlFor="select-source" className="sr-only">
                      Selecionar Norma ou Matriz
                    </label>
                    <select
                      id="select-source"
                      value={activeSource.id}
                      onChange={(e) => handleSelectSource(e.target.value)}
                      className="w-full rounded border border-sage-border bg-paper-ground px-2.5 py-2 font-label text-[12px] font-bold text-forest-deep"
                    >
                      {sourcesInActiveBloco.map((src) => (
                        <option key={src.id} value={src.id}>
                          {src.shortTitle} ({src.totalItems}{' '}
                          {src.tipo_base === 'norma_legal' ? 'arts.' : 'tóp.'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label htmlFor="select-item" className="sr-only">
                      Selecionar Artigo ou Tópico
                    </label>
                    <select
                      id="select-item"
                      value={activeItem.referencia_id}
                      onChange={(e) => handleSelectRef(e.target.value)}
                      className="w-full rounded border border-sage-border bg-paper-ground px-2.5 py-2 font-body text-[12px] text-forest-deep"
                    >
                      {filteredSourceItems.length === 0 ? (
                        <option value={activeItem.referencia_id}>
                          Nenhum item corresponde ao filtro atual
                        </option>
                      ) : (
                        filteredSourceItems.map((it) => {
                          const hasContent = refsWithContentSet.has(
                            it.referencia_id
                          );
                          const preview =
                            it.kind === 'norma_legal'
                              ? it.caput.slice(0, 52)
                              : it.titulo_topico.slice(0, 52);
                          return (
                            <option
                              key={it.referencia_id}
                              value={it.referencia_id}
                            >
                              {hasContent ? '★ ' : ''}
                              {it.rotulo} — {preview}...
                            </option>
                          );
                        })
                      )}
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      disabled={currentIdxInSource <= 0}
                      onClick={() =>
                        handleSelectRef(
                          activeSource.items[currentIdxInSource - 1].referencia_id
                        )
                      }
                      aria-label="Item anterior da norma"
                      className="flex-1 py-2 rounded border border-sage-border bg-paper-ground text-forest-deep disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        currentIdxInSource < 0 ||
                        currentIdxInSource >= activeSource.items.length - 1
                      }
                      onClick={() =>
                        handleSelectRef(
                          activeSource.items[currentIdxInSource + 1].referencia_id
                        )
                      }
                      aria-label="Próximo item da norma"
                      className="flex-1 py-2 rounded border border-sage-border bg-paper-ground text-forest-deep disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Abas Mobile (Questões | Lei Seca | Estúdio) */}
            <div
              role="tablist"
              aria-label="Modos de estudo mobile"
              className="lg:hidden grid grid-cols-3 p-1 rounded-md bg-light-surface-container-low border border-sage-border gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'questoes'}
                onClick={() => setMobileTab('questoes')}
                className={`py-2 px-1 min-h-[40px] rounded font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-center transition-colors cursor-pointer ${
                  mobileTab === 'questoes'
                    ? 'bg-forest-deep text-on-forest-deep'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Questões ({itemQuestions.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'leiseca'}
                onClick={() => setMobileTab('leiseca')}
                className={`py-2 px-1 min-h-[40px] rounded font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-center transition-colors cursor-pointer ${
                  mobileTab === 'leiseca'
                    ? 'bg-forest-deep text-on-forest-deep'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {activeItem.kind === 'norma_legal' ? 'Lei Seca' : 'Matriz'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'estudio'}
                onClick={() => setMobileTab('estudio')}
                className={`py-2 px-1 min-h-[40px] rounded font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-center transition-colors cursor-pointer ${
                  mobileTab === 'estudio'
                    ? 'bg-forest-deep text-on-forest-deep'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Estúdio ({itemMaterials.length})
              </button>
            </div>

            {/* Mobile Single-Panel View */}
            <div className="lg:hidden flex flex-col gap-4">
              {mobileTab === 'questoes' &&
                (activeQuestion ? (
                  <QuestionCard
                    question={activeQuestion}
                    attempt={activeAttempt}
                    onSelectOption={(letter) =>
                      handleSelectOption(activeQuestion.id, letter)
                    }
                    onToggleCross={(letter) =>
                      handleToggleCross(activeQuestion.id, letter)
                    }
                    onToggleChute={(chute) =>
                      handleToggleChute(activeQuestion.id, chute)
                    }
                    onChangeMotivo={(motivo) =>
                      handleChangeMotivo(activeQuestion.id, motivo)
                    }
                    onSubmit={() => handleSubmitQuestion(activeQuestion.id)}
                    onReset={() => handleResetQuestion(activeQuestion.id)}
                    onNextQuestion={
                      itemQuestions.length > 1
                        ? () =>
                            setArticleQuestionIdx(
                              (prev) => (prev + 1) % itemQuestions.length
                            )
                        : undefined
                    }
                    questionIndexLabel={
                      itemQuestions.length > 1
                        ? `${(articleQuestionIdx % itemQuestions.length) + 1}/${
                            itemQuestions.length
                          }`
                        : undefined
                    }
                  />
                ) : (
                  renderEmptyQuestionCard()
                ))}

              {mobileTab === 'leiseca' && (
                <LeiSecaPanel
                  item={activeItem}
                  checkedChecklistIndices={
                    persisted.checklistByRef[activeItem.referencia_id] ?? []
                  }
                  onToggleChecklistItem={handleToggleChecklistItem}
                />
              )}

              {mobileTab === 'estudio' && (
                <VisualStudioPanel
                  referenciaId={activeItem.referencia_id}
                  materials={itemMaterials}
                  masteredCardIds={persisted.masteredCardIds}
                  onToggleMastered={handleToggleMastered}
                  onJumpToMaterialRef={handleSelectRef}
                  availableMaterialRefs={availableMaterialRefs}
                />
              )}

              <NotesDrawer
                articleId={activeItem.referencia_id}
                articleTitle={`${activeItem.rotulo} (${activeSource.shortTitle})`}
                savedNote={persisted.notesByArticle[activeItem.referencia_id] ?? ''}
                onSaveNote={handleSaveNote}
              />
            </div>

            {/* Desktop Multi-Column Editorial Study Workspace */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-start">
              <div className="no-print lg:col-span-7 flex flex-col gap-4">
                {activeQuestion ? (
                  <QuestionCard
                    question={activeQuestion}
                    attempt={activeAttempt}
                    onSelectOption={(letter) =>
                      handleSelectOption(activeQuestion.id, letter)
                    }
                    onToggleCross={(letter) =>
                      handleToggleCross(activeQuestion.id, letter)
                    }
                    onToggleChute={(chute) =>
                      handleToggleChute(activeQuestion.id, chute)
                    }
                    onChangeMotivo={(motivo) =>
                      handleChangeMotivo(activeQuestion.id, motivo)
                    }
                    onSubmit={() => handleSubmitQuestion(activeQuestion.id)}
                    onReset={() => handleResetQuestion(activeQuestion.id)}
                    onNextQuestion={
                      itemQuestions.length > 1
                        ? () =>
                            setArticleQuestionIdx(
                              (prev) => (prev + 1) % itemQuestions.length
                            )
                        : undefined
                    }
                    questionIndexLabel={
                      itemQuestions.length > 1
                        ? `Questão ${
                            (articleQuestionIdx % itemQuestions.length) + 1
                          } de ${itemQuestions.length}`
                        : undefined
                    }
                  />
                ) : (
                  renderEmptyQuestionCard()
                )}

                <NotesDrawer
                  articleId={activeItem.referencia_id}
                  articleTitle={`${activeItem.rotulo} (${activeSource.shortTitle})`}
                  savedNote={persisted.notesByArticle[activeItem.referencia_id] ?? ''}
                  onSaveNote={handleSaveNote}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="no-print">
                  <LeiSecaPanel
                    item={activeItem}
                    checkedChecklistIndices={
                      persisted.checklistByRef[activeItem.referencia_id] ?? []
                    }
                    onToggleChecklistItem={handleToggleChecklistItem}
                  />
                </div>
                <VisualStudioPanel
                  referenciaId={activeItem.referencia_id}
                  materials={itemMaterials}
                  masteredCardIds={persisted.masteredCardIds}
                  onToggleMastered={handleToggleMastered}
                  onJumpToMaterialRef={handleSelectRef}
                  availableMaterialRefs={availableMaterialRefs}
                />
              </div>
            </div>
          </>
        )}

        {activeNav === 'telemetria' && (
          <TelemetryView
            userName={persisted.userName}
            userJurisdiction={persisted.userJurisdiction}
            questions={allQuestions}
            materials={allMaterials}
            attempts={persisted.attempts}
            masteredCardIds={persisted.masteredCardIds}
            notesByArticle={persisted.notesByArticle}
            checklistByRef={persisted.checklistByRef}
            elapsedSeconds={persisted.elapsedSeconds}
            activeBlock={persisted.activeBlock}
            blockMinutes={persisted.blockMinutes}
            importedBatchSummaries={persisted.importedBatchSummaries}
            nativeBatchSummaries={NATIVE_BATCH_SUMMARIES}
            onImportBatch={handleImportBatch}
            onRemoveImportedBatch={handleRemoveImportedBatch}
            onExportBackup={handleExportBackup}
            onJumpToSource={(sourceId) => {
              handleSelectSource(sourceId);
              setActiveNav('estudo');
            }}
            onOpenBankPreset={handleOpenBankPreset}
          />
        )}

        {activeNav === 'vunesp' && (
          <VunespBankView
            questions={allQuestions}
            attempts={persisted.attempts}
            preset={bankPreset}
            onSelectOption={handleSelectOption}
            onToggleCross={handleToggleCross}
            onToggleChute={handleToggleChute}
            onChangeMotivo={handleChangeMotivo}
            onSubmit={handleSubmitQuestion}
            onReset={handleResetQuestion}
            onAdvanceReviewStage={handleAdvanceReviewStage}
          />
        )}

        {activeNav === 'perfil' && (
          <ProfileView
            userName={persisted.userName}
            userJurisdiction={persisted.userJurisdiction}
            blockMinutes={persisted.blockMinutes}
            onUpdateProfile={(userName, userJurisdiction) =>
              setPersisted((prev) => ({ ...prev, userName, userJurisdiction }))
            }
            onUpdateBlockMinutes={(blockMinutes) =>
              setPersisted((prev) => ({ ...prev, blockMinutes }))
            }
            onResetAllProgress={handleResetAllProgress}
          />
        )}
      </main>

      <BottomNav activeNav={activeNav} onSelectNav={setActiveNav} />
    </div>
  );
}
