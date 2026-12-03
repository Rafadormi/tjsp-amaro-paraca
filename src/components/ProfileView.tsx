import { useState } from 'react';
import { UserCheck, RotateCcw, Check } from 'lucide-react';
import { ROUTINE_BLOCKS, RoutineBlockId } from '../data/catalog';

interface ProfileViewProps {
  userName: string;
  userJurisdiction: string;
  blockMinutes: Record<RoutineBlockId, number>;
  onUpdateProfile: (name: string, jurisdiction: string) => void;
  onUpdateBlockMinutes: (minutes: Record<RoutineBlockId, number>) => void;
  onResetAllProgress: () => void;
}

export function ProfileView({
  userName,
  userJurisdiction,
  blockMinutes,
  onUpdateProfile,
  onUpdateBlockMinutes,
  onResetAllProgress,
}: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(userName);
  const [jurisdictionDraft, setJurisdictionDraft] = useState(userJurisdiction);
  const [minutesDraft, setMinutesDraft] = useState(blockMinutes);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(
      nameDraft.trim() || 'Cristina',
      jurisdictionDraft.trim() || '41ª CJ Ribeirão Preto'
    );
    onUpdateBlockMinutes(minutesDraft);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <div>
        <span className="font-label text-[11px] font-bold text-emerald-action">
          Credenciais & Plano de Estudo
        </span>
        <h1 className="font-headline text-[20px] leading-[28px] font-bold text-forest-deep">
          Perfil da Candidata
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-sage-border">
          <div className="w-11 h-11 rounded-full bg-forest-deep text-on-forest-deep flex items-center justify-center font-headline font-bold text-[18px] shrink-0">
            {(nameDraft[0] || 'C').toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-title text-[15px] font-bold text-forest-deep truncate">
              {nameDraft || 'Cristina'}
            </p>
            <p className="font-label text-[12px] text-light-on-surface-variant truncate">
              {jurisdictionDraft || '41ª CJ Ribeirão Preto'} • Meta 3h/dia
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="profile-name"
              className="font-label text-[12px] font-bold text-forest-deep"
            >
              Nome da Candidata
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="px-3 py-2 rounded border border-sage-border bg-paper-ground font-body text-[14px] text-light-on-surface"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="profile-jurisdiction"
              className="font-label text-[12px] font-bold text-forest-deep"
            >
              Circunscrição / Concurso Alvo
            </label>
            <input
              id="profile-jurisdiction"
              type="text"
              value={jurisdictionDraft}
              onChange={(e) => setJurisdictionDraft(e.target.value)}
              className="px-3 py-2 rounded border border-sage-border bg-paper-ground font-body text-[14px] text-light-on-surface"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-sage-border flex flex-col gap-2.5">
          <p className="font-title text-[13px] font-bold text-forest-deep">
            Distribuição dos Blocos Diários (minutos)
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {ROUTINE_BLOCKS.map((block) => (
              <div key={block.id} className="flex flex-col gap-1">
                <label
                  htmlFor={`block-min-${block.id}`}
                  className="font-label text-[11px] font-bold text-light-on-surface-variant"
                >
                  Bloco {block.id}
                </label>
                <input
                  id={`block-min-${block.id}`}
                  type="number"
                  min={10}
                  max={180}
                  value={minutesDraft[block.id]}
                  onChange={(e) =>
                    setMinutesDraft((prev) => ({
                      ...prev,
                      [block.id]: Math.max(10, Number(e.target.value) || 10),
                    }))
                  }
                  className="px-2.5 py-2 rounded border border-sage-border bg-paper-ground font-mono text-[13px] text-forest-deep tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="font-label text-[12px] text-success font-bold flex items-center gap-1">
            {savedFeedback && (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Preferências atualizadas
              </>
            )}
          </span>
          <button
            type="submit"
            className="px-4 py-2.5 min-h-[44px] rounded bg-emerald-action hover:bg-emerald-action/90 text-on-emerald-action font-label text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            Salvar Perfil
          </button>
        </div>
      </form>

      {/* Reset Local Progress */}
      <div className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="font-title text-[14px] font-bold text-forest-deep">
            Reiniciar Ciclo de Estudos
          </p>
          <p className="font-body text-[12px] text-light-on-surface-variant">
            Limpa respostas marcadas, flashcards dominados e cronômetro desta sessão.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 min-h-[40px] rounded border border-error/40 bg-error-container text-on-error-container font-label text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar Progresso
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 rounded border border-sage-border bg-paper-ground font-label text-[12px] font-bold text-forest-deep cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAllProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-2 rounded bg-error text-on-error font-label text-[12px] font-bold cursor-pointer"
            >
              Confirmar Limpeza
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
