import {
  Scissors,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  GitBranch,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { MOTIVOS_ERRO, MotivoErro, VunespQuestion } from '../data/catalog';

export interface QuestionAttempt {
  selectedOption: string | null;
  crossedOptions: string[];
  isSubmitted: boolean;
  marcadoChute?: boolean;
  motivoErro?: MotivoErro;
  answeredAt?: string;
  reviewStageDays?: number;
}

interface QuestionCardProps {
  question: VunespQuestion;
  attempt: QuestionAttempt;
  onSelectOption: (letter: string) => void;
  onToggleCross: (letter: string) => void;
  onToggleChute: (chute: boolean) => void;
  onChangeMotivo: (motivo: MotivoErro) => void;
  onSubmit: () => void;
  onReset: () => void;
  onNextQuestion?: () => void;
  questionIndexLabel?: string;
}

export function QuestionCard({
  question,
  attempt,
  onSelectOption,
  onToggleCross,
  onToggleChute,
  onChangeMotivo,
  onSubmit,
  onReset,
  onNextQuestion,
  questionIndexLabel,
}: QuestionCardProps) {
  const {
    selectedOption,
    crossedOptions,
    isSubmitted,
    marcadoChute = false,
    motivoErro = 'troca_prazo',
  } = attempt;

  const isCorrect = selectedOption === question.gabarito;
  const optionEntries = Object.entries(question.alternativas || {});
  const commentEntries = Object.entries(question.comentarios_alternativas || {});

  return (
    <section
      aria-label="Questão VUNESP"
      className="bg-light-surface-container-lowest border border-sage-border rounded-md p-4 lg:p-5 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-sage-border flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-forest-deep font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold">
            VUNESP • {question.referencia_id}
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            {question.id}
          </span>
          {questionIndexLabel && (
            <span className="font-mono text-[11px] font-bold text-emerald-action tabular-nums">
              {questionIndexLabel}
            </span>
          )}
        </div>
        <span className="font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-forest-deep">
          {question.professor}
        </span>
      </div>

      {/* Statement */}
      <p className="font-body text-[14px] leading-[22px] text-light-on-surface text-pretty">
        {question.enunciado}
      </p>

      {/* Pre-submission controls: Chute & Motivo de Erro */}
      {!isSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-paper-ground border border-sage-border rounded p-3 text-[12px] text-light-on-surface-variant">
          <label className="inline-flex items-center gap-2 cursor-pointer font-label font-bold text-forest-deep">
            <input
              type="checkbox"
              checked={marcadoChute}
              onChange={(e) => onToggleChute(e.target.checked)}
              className="rounded border-sage-border text-emerald-action focus:ring-emerald-action w-4 h-4"
            />
            Marcar como chute / dúvida alta
          </label>

          <label className="inline-flex items-center gap-2 flex-wrap">
            <span className="font-label text-[11px] font-bold">
              Se errar, classificar como:
            </span>
            <select
              value={motivoErro}
              onChange={(e) => onChangeMotivo(e.target.value as MotivoErro)}
              className="rounded border border-sage-border bg-light-surface-container-lowest px-2 py-1 font-body text-[12px] text-forest-deep"
            >
              {MOTIVOS_ERRO.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Options A-E with Strike-through tool */}
      <div className="flex flex-col gap-2">
        {optionEntries.map(([letter, text]) => {
          const isSelected = selectedOption === letter;
          const isCrossed = crossedOptions.includes(letter);
          const isRightAnswer = letter === question.gabarito;

          let containerStyle =
            'border-sage-border bg-paper-ground hover:border-emerald-action/60';
          let badgeStyle = 'bg-light-surface-container text-forest-deep';

          if (isSubmitted) {
            if (isRightAnswer) {
              containerStyle = 'border-success bg-success-container/60';
              badgeStyle = 'bg-success text-on-success';
            } else if (isSelected && !isRightAnswer) {
              containerStyle = 'border-error bg-error-container/60';
              badgeStyle = 'bg-error text-on-error';
            }
          } else if (isSelected) {
            containerStyle = 'border-forest-deep bg-light-secondary-container/40';
            badgeStyle = 'bg-forest-deep text-on-forest-deep';
          }

          return (
            <div key={letter} className="flex items-stretch gap-1.5">
              <button
                type="button"
                onClick={() => !isSubmitted && onSelectOption(letter)}
                disabled={isSubmitted}
                aria-pressed={isSelected}
                className={`flex-1 text-left p-3 min-h-[44px] rounded border transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${containerStyle}`}
              >
                <span
                  className={`w-5 h-5 rounded-sm font-mono text-[12px] leading-[16px] font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeStyle}`}
                >
                  {letter}
                </span>
                <span
                  className={`font-body text-[14px] leading-[22px] text-light-on-surface transition-opacity ${
                    isCrossed ? 'line-through opacity-50' : ''
                  }`}
                >
                  {text}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCross(letter)}
                aria-label={`Riscar ${letter}`}
                aria-pressed={isCrossed}
                title={`Riscar alternativa ${letter}`}
                className={`w-11 min-h-[44px] rounded border transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
                  isCrossed
                    ? 'border-forest-deep bg-light-secondary-container text-forest-deep'
                    : 'border-sage-border bg-light-surface-container-lowest text-light-on-surface-variant hover:text-forest-deep'
                }`}
              >
                <Scissors className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Action Button */}
      {!isSubmitted ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={!selectedOption}
          className="w-full py-2.5 px-4 min-h-[44px] rounded bg-emerald-action hover:bg-emerald-action/90 disabled:opacity-50 disabled:cursor-not-allowed text-on-emerald-action font-label text-[13px] leading-[18px] tracking-[0.2px] font-bold transition-colors cursor-pointer"
        >
          {selectedOption
            ? 'Confirmar Resposta'
            : 'Selecione uma alternativa (A–E) para confirmar'}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 py-2.5 px-4 min-h-[44px] rounded border border-sage-border bg-paper-ground hover:bg-light-surface-container-low text-forest-deep font-label text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Refazer Questão
          </button>
          {onNextQuestion && (
            <button
              type="button"
              onClick={onNextQuestion}
              className="flex-1 py-2.5 px-4 min-h-[44px] rounded bg-emerald-action hover:bg-emerald-action/90 text-on-emerald-action font-label text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Próxima
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Post-Answer Audit: Gabarito + All A-E Comments + Esquema / Pegadinha / Macete */}
      {isSubmitted && (
        <div className="pt-3 border-t border-sage-border flex flex-col gap-3">
          <div
            className={`p-3 rounded font-title text-[14px] leading-[20px] font-bold flex items-center gap-2 ${
              isCorrect
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isCorrect
                ? `Resposta correta! Gabarito ${question.gabarito}${
                    marcadoChute ? ' (enviada ao Caderno de Revisão por chute)' : ''
                  }`
                : `Incorreta. Gabarito ${question.gabarito} — enviada ao Caderno de Erros (revisão em 1d)`}
            </span>
          </div>

          {commentEntries.length > 0 && (
            <div className="rounded bg-paper-ground border border-sage-border p-3.5 flex flex-col gap-2">
              <h3 className="font-label text-[11px] font-bold uppercase tracking-[0.3px] text-forest-deep">
                Comentário Alternativa por Alternativa (A–E)
              </h3>
              <div className="flex flex-col gap-1.5">
                {commentEntries.map(([letter, text]) => (
                  <p
                    key={letter}
                    className={`font-body text-[13px] leading-[20px] ${
                      letter === question.gabarito
                        ? 'text-on-success-container font-medium'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    <strong className="font-mono text-forest-deep">{letter}:</strong>{' '}
                    {text}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {question.esquema && (
              <div className="p-3 rounded bg-light-primary-container/50 border border-sage-border font-body text-[13px] leading-[20px] text-light-on-primary-container flex items-start gap-2">
                <GitBranch className="w-4 h-4 shrink-0 mt-0.5 text-forest-deep" aria-hidden="true" />
                <div>
                  <strong className="font-label text-[11px] uppercase tracking-[0.3px] block mb-0.5">
                    Esquema
                  </strong>
                  <span>{question.esquema}</span>
                </div>
              </div>
            )}

            {question.pegadinha_vunesp && (
              <div className="p-3 rounded bg-warning-container/70 border border-sage-border font-body text-[13px] leading-[20px] text-on-warning-container flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-warning" aria-hidden="true" />
                <div>
                  <strong className="font-label text-[11px] uppercase tracking-[0.3px] block mb-0.5">
                    Atenção / Pegadinha VUNESP
                  </strong>
                  <span>{question.pegadinha_vunesp}</span>
                </div>
              </div>
            )}

            {question.macete && (
              <div className="p-3 rounded bg-success-container/60 border border-sage-border font-body text-[13px] leading-[20px] text-on-success-container flex items-start gap-2">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                <div>
                  <strong className="font-label text-[11px] uppercase tracking-[0.3px] block mb-0.5">
                    Macete
                  </strong>
                  <span>{question.macete}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
