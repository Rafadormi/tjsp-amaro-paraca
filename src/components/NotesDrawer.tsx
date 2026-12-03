import { useState, useEffect } from 'react';
import { FileEdit, ChevronDown, Check } from 'lucide-react';

interface NotesDrawerProps {
  articleId: string;
  articleTitle: string;
  savedNote: string;
  onSaveNote: (articleId: string, content: string) => void;
}

export function NotesDrawer({
  articleId,
  articleTitle,
  savedNote,
  onSaveNote,
}: NotesDrawerProps) {
  const [draft, setDraft] = useState(savedNote);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraft(savedNote);
    setJustSaved(false);
  }, [articleId, savedNote]);

  const handleSave = () => {
    onSaveNote(articleId, draft);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  return (
    <details className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 group">
      <summary className="cursor-pointer list-none flex items-center justify-between font-title text-[14px] leading-[20px] font-bold text-forest-deep">
        <span className="flex items-center gap-1.5">
          <FileEdit className="w-[18px] h-[18px] text-emerald-action" aria-hidden="true" />
          <span>Minhas Anotações do Artigo</span>
          {savedNote.trim().length > 0 && (
            <span className="font-mono text-[11px] font-medium text-emerald-action ml-1">
              ({savedNote.trim().length} car.)
            </span>
          )}
        </span>
        <ChevronDown
          className="w-[18px] h-[18px] text-light-outline transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="pt-3 mt-3 border-t border-sage-border flex flex-col gap-2.5">
        <label htmlFor={`note-${articleId}`} className="sr-only">
          Anotações para {articleTitle}
        </label>
        <textarea
          id={`note-${articleId}`}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Observações de revisão para ${articleTitle}...`}
          className="w-full p-2.5 rounded border border-sage-border bg-paper-ground font-body text-[14px] leading-[22px] text-light-on-surface placeholder:text-light-outline focus:border-emerald-action"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] text-light-on-surface-variant">
            {justSaved ? (
              <span className="inline-flex items-center gap-1 text-success font-bold">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Nota salva localmente
              </span>
            ) : (
              'Salvo por artigo no navegador'
            )}
          </span>
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-2 min-h-[36px] rounded bg-emerald-action hover:bg-emerald-action/90 text-on-emerald-action font-label text-[11px] font-bold transition-colors cursor-pointer"
          >
            Salvar Nota
          </button>
        </div>
      </div>
    </details>
  );
}
