import { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  FileText,
  Layers,
  Printer,
  Sparkles,
} from 'lucide-react';
import {
  VisualA4Section,
  VisualMaterial,
  VisualSlide,
} from '../data/catalog';

interface VisualStudioPanelProps {
  referenciaId: string;
  materials: VisualMaterial[];
  masteredCardIds: string[];
  onToggleMastered: (cardId: string) => void;
  onJumpToMaterialRef?: (referenciaId: string) => void;
  availableMaterialRefs?: Array<{ referencia_id: string; label: string }>;
}

export function VisualStudioPanel({
  referenciaId,
  materials,
  masteredCardIds,
  onToggleMastered,
  onJumpToMaterialRef,
  availableMaterialRefs = [],
}: VisualStudioPanelProps) {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setMaterialIdx(0);
    setSlideIdx(0);
    setFlippedMap({});
  }, [referenciaId]);

  if (materials.length === 0) {
    return (
      <section
        aria-label="Estúdio Visual"
        className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between border-b border-sage-border pb-2.5">
          <h2 className="font-headline text-[16px] leading-[24px] font-bold text-forest-deep">
            Estúdio Visual
          </h2>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            {referenciaId}
          </span>
        </div>

        <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
          Ainda não há Carrossel de Slides ou Ficha A4 vinculada a{' '}
          <strong className="font-mono text-forest-deep">{referenciaId}</strong>.
          Importe um novo lote JSON na aba <strong>Telemetria</strong> ou acesse um dos tópicos com material já carregado:
        </p>

        {availableMaterialRefs.length > 0 && onJumpToMaterialRef && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {availableMaterialRefs.map((ref) => (
              <button
                key={ref.referencia_id}
                type="button"
                onClick={() => onJumpToMaterialRef(ref.referencia_id)}
                className="px-2.5 py-1.5 rounded border border-sage-border bg-paper-ground hover:border-emerald-action text-forest-deep font-label text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-emerald-action" aria-hidden="true" />
                {ref.label}
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  const activeMaterial = materials[materialIdx] || materials[0];

  if (activeMaterial.formato === 'folha_a4') {
    const sections = (activeMaterial.conteudo as VisualA4Section[]) || [];
    return (
      <section
        aria-label="Estúdio Visual — Ficha Rápida A4"
        className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
      >
        <div className="no-print flex items-center justify-between gap-2 border-b border-sage-border pb-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-action" aria-hidden="true" />
            <h2 className="font-headline text-[16px] leading-[24px] font-bold text-forest-deep">
              Ficha Rápida A4
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {materials.length > 1 && (
              <select
                value={materialIdx}
                onChange={(e) => {
                  setMaterialIdx(Number(e.target.value));
                  setSlideIdx(0);
                }}
                aria-label="Selecionar material visual"
                className="rounded border border-sage-border bg-paper-ground px-2 py-1 font-label text-[11px] font-bold text-forest-deep"
              >
                {materials.map((m, idx) => (
                  <option key={m.id} value={idx}>
                    {m.formato === 'folha_a4' ? 'Ficha A4' : 'Carrossel'} #{idx + 1}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-forest-deep hover:bg-emerald-action text-on-forest-deep font-label text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Imprimir / PDF A4
            </button>
          </div>
        </div>

        <div className="print-a4-sheet rounded border border-sage-border bg-paper-ground p-4 flex flex-col gap-3">
          <div className="border-b border-sage-border pb-2.5">
            <div className="font-mono text-[11px] font-medium text-emerald-action">
              ΛMΛRO | PΛRΛCΛ • {activeMaterial.bloco} • {activeMaterial.disciplina}
            </div>
            <h3 className="font-headline text-[15px] leading-[22px] font-bold text-forest-deep mt-1">
              {activeMaterial.titulo}
            </h3>
          </div>

          {sections.map((sec, idx) => (
            <div
              key={idx}
              className="p-3 rounded bg-light-surface-container-lowest border border-sage-border flex flex-col gap-1"
            >
              <h4 className="font-title text-[13px] font-bold text-forest-deep">
                {sec.titulo || `Bloco ${idx + 1}`}
              </h4>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant whitespace-pre-line">
                {sec.corpo}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Carrossel de Slides
  const slides = (activeMaterial.conteudo as VisualSlide[]) || [];
  const currentSlide = slides[slideIdx] || slides[0];

  return (
    <section
      aria-label="Estúdio Visual — Carrossel Didático"
      className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-2.5 flex-wrap">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-action" aria-hidden="true" />
          <h2 className="font-headline text-[16px] leading-[24px] font-bold text-forest-deep">
            Estúdio Visual
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {materials.length > 1 && (
            <select
              value={materialIdx}
              onChange={(e) => {
                setMaterialIdx(Number(e.target.value));
                setSlideIdx(0);
              }}
              aria-label="Selecionar material visual"
              className="rounded border border-sage-border bg-paper-ground px-2 py-1 font-label text-[11px] font-bold text-forest-deep"
            >
              {materials.map((m, idx) => (
                <option key={m.id} value={idx}>
                  {m.formato === 'folha_a4' ? 'Ficha A4' : 'Carrossel'} #{idx + 1}
                </option>
              ))}
            </select>
          )}
          <span className="font-mono text-[11px] font-medium text-emerald-action tabular-nums">
            Tela {slideIdx + 1} / {slides.length}
          </span>
        </div>
      </div>

      {/* Dot steppers */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[11px] font-bold text-light-on-surface-variant truncate">
          {activeMaterial.titulo}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Ir para tela ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx
                  ? 'w-5 bg-forest-deep'
                  : 'w-2 bg-sage-border hover:bg-emerald-action/60'
              }`}
            />
          ))}
        </div>
      </div>

      {currentSlide && (
        <div className="p-4 rounded border border-sage-border bg-paper-ground flex flex-col gap-3 min-h-[210px] justify-between">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[15px] leading-[22px] font-bold text-forest-deep">
                {currentSlide.titulo}
              </h3>
              {currentSlide.tipo && (
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-forest-deep font-mono text-[10px] font-bold shrink-0">
                  {currentSlide.tipo}
                </span>
              )}
            </div>

            {Array.isArray(currentSlide.cards) ? (
              <div className="flex flex-col gap-3 pt-1">
                {currentSlide.cards.map((card, cIdx) => {
                  const cardKey = `${activeMaterial.id}_s${slideIdx}_c${cIdx}`;
                  const isFlipped = !!flippedMap[cIdx];
                  const isMastered = masteredCardIds.includes(cardKey);

                  return (
                    <div key={cardKey} className="flex flex-col gap-1.5">
                      <div className="flashcard-perspective w-full">
                        <button
                          type="button"
                          onClick={() =>
                            setFlippedMap((prev) => ({
                              ...prev,
                              [cIdx]: !prev[cIdx],
                            }))
                          }
                          aria-label={`Virar flashcard ${cIdx + 1}`}
                          className="w-full text-left cursor-pointer block"
                        >
                          <div
                            className={`flashcard-inner relative w-full min-h-[155px] ${
                              isFlipped ? 'is-flipped' : ''
                            }`}
                          >
                            <div className="flashcard-face absolute inset-0 p-3.5 rounded bg-light-surface-container-lowest border-2 border-emerald-action flex flex-col justify-between">
                              <span className="font-label text-[10px] font-bold uppercase tracking-[0.3px] text-emerald-action">
                                Frente {cIdx + 1} • Toque para virar
                              </span>
                              <p className="font-headline text-[14px] leading-[21px] font-bold text-forest-deep">
                                {card.frente}
                              </p>
                              <span className="font-mono text-[10px] text-light-on-surface-variant">
                                {activeMaterial.referencia_id}
                              </span>
                            </div>

                            <div className="flashcard-face flashcard-back absolute inset-0 p-3.5 rounded bg-forest-deep text-on-forest-deep flex flex-col justify-between">
                              <span className="font-label text-[10px] font-bold uppercase tracking-[0.3px] text-light-primary-container">
                                Verso
                              </span>
                              <p className="font-body text-[13px] leading-[20px]">
                                {card.verso}
                              </p>
                              <span className="font-label text-[10px] font-bold text-light-primary-container">
                                Toque para voltar
                              </span>
                            </div>
                          </div>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleMastered(cardKey)}
                        className={`self-end px-2.5 py-1 rounded font-label text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          isMastered
                            ? 'bg-success-container text-on-success-container border border-success/30'
                            : 'bg-light-surface-container-lowest text-forest-deep border border-sage-border hover:bg-light-secondary-container'
                        }`}
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                        {isMastered ? 'Memorizado' : 'Marcar como dominado'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface whitespace-pre-line">
                {currentSlide.corpo}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-sage-border">
            <button
              type="button"
              onClick={() => {
                setSlideIdx((p) => Math.max(0, p - 1));
                setFlippedMap({});
              }}
              disabled={slideIdx === 0}
              className="px-3 py-1.5 min-h-[36px] rounded border border-sage-border bg-light-surface-container-lowest text-forest-deep font-label text-[12px] font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Anterior
            </button>
            <span className="font-mono text-[11px] text-light-on-surface-variant">
              {activeMaterial.referencia_id}
            </span>
            <button
              type="button"
              onClick={() => {
                setSlideIdx((p) => Math.min(slides.length - 1, p + 1));
                setFlippedMap({});
              }}
              disabled={slideIdx >= slides.length - 1}
              className="px-3 py-1.5 min-h-[36px] rounded bg-emerald-action text-on-emerald-action font-label text-[12px] font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              Próxima
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
