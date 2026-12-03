import { useState, Fragment } from 'react';
import { Highlighter, CheckSquare, Square, AlertTriangle, Target } from 'lucide-react';
import { CatalogItem } from '../data/catalog';

interface LeiSecaPanelProps {
  item: CatalogItem;
  checkedChecklistIndices?: number[];
  onToggleChecklistItem?: (referenciaId: string, index: number) => void;
}

const LEGAL_HIGHLIGHT_REGEX =
  /(\b\d+\s*\([^)]+\)\s*(?:dias?\s+úteis|dias?\s+corridos|dias?|horas?|meses?|anos?|vezes)\b|\bdia útil imediato\b|\bsuspeita de ocultação\b|\bindependentemente de novo despacho\b|\bfuncionário da portaria\b|\bexceto\b|\bsalvo\b|\bvedad[oa]s?\b|\bobrigatóri[oa]s?\b|\bimediatamente\b)/gi;

function renderHighlightedText(text: string, active: boolean) {
  if (!active || !text) return text;
  const parts = text.split(LEGAL_HIGHLIGHT_REGEX);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      const isTrap = /salvo|exceto|vedad|úteis|corridos|ocultação|despacho/i.test(part);
      return (
        <Fragment key={idx}>
          <mark
            className={`px-1 rounded-sm font-bold ${
              isTrap
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-light-secondary-container text-forest-deep'
            }`}
          >
            {part}
          </mark>
        </Fragment>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function LeiSecaPanel({
  item,
  checkedChecklistIndices = [],
  onToggleChecklistItem,
}: LeiSecaPanelProps) {
  const [showHighlights, setShowHighlights] = useState(true);

  if (item.kind === 'matriz_nao_normativa') {
    const pesoTone =
      item.peso_estrategico_vunesp === 'critico'
        ? 'bg-error-container text-on-error-container'
        : item.peso_estrategico_vunesp === 'alto'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-light-secondary-container text-forest-deep';

    return (
      <section
        aria-label="Matriz Programática do Edital"
        className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-2.5 flex-wrap">
          <h2 className="font-headline text-[16px] leading-[24px] font-bold text-forest-deep">
            Matriz Programática • {item.rotulo}
          </h2>
          <span
            className={`px-2 py-0.5 rounded-sm font-label text-[11px] font-bold uppercase ${pesoTone}`}
          >
            Peso {item.peso_estrategico_vunesp}
          </span>
        </div>

        <p className="font-title text-[15px] leading-[22px] font-bold text-forest-deep">
          {item.titulo_topico}
        </p>

        {item.subtopicos.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <h3 className="font-label text-[11px] font-bold uppercase tracking-[0.3px] text-emerald-action">
              Subtópicos do Edital
            </h3>
            <ul className="flex flex-col gap-1.5 pl-4 list-disc font-body text-[13px] leading-[20px] text-light-on-surface">
              {item.subtopicos.map((sub, idx) => (
                <li key={idx}>{sub}</li>
              ))}
            </ul>
          </div>
        )}

        {item.foco_vunesp && (
          <div className="p-3 rounded bg-light-primary-container/45 border border-sage-border flex items-start gap-2">
            <Target className="w-4 h-4 shrink-0 mt-0.5 text-forest-deep" aria-hidden="true" />
            <div className="font-body text-[13px] leading-[20px] text-light-on-primary-container">
              <strong className="font-label text-[11px] uppercase block mb-0.5">
                Foco da Banca VUNESP
              </strong>
              {item.foco_vunesp}
            </div>
          </div>
        )}

        {item.pegadinhas_classicas.length > 0 && (
          <div className="p-3 rounded bg-warning-container/60 border border-sage-border flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 font-label text-[11px] font-bold uppercase text-on-warning-container">
              <AlertTriangle className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
              Pegadinhas Clássicas
            </div>
            <ul className="flex flex-col gap-1 pl-4 list-disc font-body text-[13px] leading-[20px] text-on-warning-container">
              {item.pegadinhas_classicas.map((peg, idx) => (
                <li key={idx}>{peg}</li>
              ))}
            </ul>
          </div>
        )}

        {item.checklist_dominio.length > 0 && (
          <div className="pt-2 border-t border-sage-border flex flex-col gap-2">
            <h3 className="font-label text-[11px] font-bold uppercase tracking-[0.3px] text-forest-deep">
              Checklist de Domínio (POP)
            </h3>
            <div className="flex flex-col gap-1.5">
              {item.checklist_dominio.map((step, idx) => {
                const checked = checkedChecklistIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onToggleChecklistItem?.(item.referencia_id, idx)
                    }
                    className={`w-full text-left p-2.5 rounded border transition-colors flex items-start gap-2 cursor-pointer ${
                      checked
                        ? 'bg-success-container/50 border-success/40 text-on-success-container'
                        : 'bg-paper-ground border-sage-border text-light-on-surface hover:border-emerald-action'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0 mt-0.5 text-light-outline" aria-hidden="true" />
                    )}
                    <span
                      className={`font-body text-[13px] leading-[19px] ${
                        checked ? 'line-through opacity-80' : ''
                      }`}
                    >
                      {step}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Texto Normativo Limpo"
      className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-sage-border pb-2.5 flex-wrap">
        <h2 className="font-headline text-[16px] leading-[24px] font-bold text-forest-deep">
          Texto Normativo Limpo
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHighlights((v) => !v)}
            aria-pressed={showHighlights}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm border font-label text-[11px] font-bold transition-colors cursor-pointer ${
              showHighlights
                ? 'bg-warning-container text-on-warning-container border-sage-border'
                : 'bg-paper-ground text-light-on-surface-variant border-sage-border'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
            {showHighlights ? 'Grifos ativos' : 'Sem grifos'}
          </button>
          {item.recorte && (
            <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-forest-deep font-label text-[11px] font-bold">
              {item.recorte}
            </span>
          )}
        </div>
      </div>

      {item.hierarquia && (
        <p className="font-mono text-[11px] leading-[16px] text-light-on-surface-variant bg-paper-ground px-2.5 py-1.5 rounded border border-sage-border">
          {item.hierarquia}
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        <p className="font-body text-[14px] leading-[24px] text-light-on-surface">
          <strong className="text-forest-deep font-bold">{item.rotulo}. </strong>
          {renderHighlightedText(item.caput, showHighlights)}
        </p>

        {item.dispositivos.map((disp, idx) => {
          const isAlinea = disp.tipo === 'alinea';
          const isInciso = disp.tipo === 'inciso';
          return (
            <p
              key={idx}
              className={`font-body text-[14px] leading-[23px] text-light-on-surface ${
                isAlinea ? 'pl-6' : isInciso ? 'pl-3' : ''
              }`}
            >
              <strong className="text-forest-deep font-bold">{disp.rotulo} </strong>
              {renderHighlightedText(disp.texto, showHighlights)}
            </p>
          );
        })}
      </div>
    </section>
  );
}
