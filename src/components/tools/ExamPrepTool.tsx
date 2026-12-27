import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import {
  EXAM_QUESTIONS,
  EXAM_TOPIC_LABELS,
  type ExamQuestion,
  type ExamTopic,
} from '../../data/examQuestions';

const BEST_EXAM_KEY = 'postospt:exam-best-pct';

function shuffleList<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ExamPrepTool: React.FC = () => {
  const [topic, setTopic] = useState<'Todos' | ExamTopic>('Todos');
  const [round, setRound] = useState<ExamQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bestPct, setBestPct] = useState<number>(() => {
    try {
      const v = parseInt(window.localStorage.getItem(BEST_EXAM_KEY) ?? '0', 10);
      return Number.isFinite(v) ? v : 0;
    } catch {
      return 0;
    }
  });

  const pool = useMemo(() => {
    return topic === 'Todos'
      ? EXAM_QUESTIONS
      : EXAM_QUESTIONS.filter((q) => q.topic === topic);
  }, [topic]);

  const startRound = () => {
    const picked = shuffleList(pool).slice(0, Math.min(10, pool.length));
    setRound(picked);
    setIndex(0);
    setChosen(null);
    setScore(0);
    setFinished(false);
  };

  const current = round?.[index] ?? null;

  const handleChoose = (optIdx: number) => {
    if (!current || chosen !== null) return;
    setChosen(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (!round) return;
    if (index + 1 >= round.length) {
      const pct = Math.round((score / round.length) * 100);
      if (pct > bestPct) {
        setBestPct(pct);
        try {
          window.localStorage.setItem(BEST_EXAM_KEY, String(pct));
        } catch {
          // Ignore storage error
        }
      }
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setChosen(null);
    }
  };

  if (round && finished) {
    const pct = Math.round((score / round.length) * 100);
    return (
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[#d4af5a]/35 p-6 text-center flex flex-col items-center gap-4">
        <GraduationCap className="w-10 h-10 text-[#f2cc4d]" />
        <div>
          <div className="font-mono text-3xl font-extrabold text-[#f2cc4d]">
            {score} / {round.length} ({pct}%)
          </div>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-1">
            Tema: {EXAM_TOPIC_LABELS[topic]} · Melhor marca: {bestPct}%
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={startRound}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Nova bateria
          </button>
          <button
            type="button"
            onClick={() => setRound(null)}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mudar tema
          </button>
        </div>
      </div>
    );
  }

  if (round && current) {
    return (
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#f2cc4d]">
            {EXAM_TOPIC_LABELS[current.topic]}
          </span>
          <span className="font-mono text-[var(--md-on-surface-variant)]">
            {index + 1} / {round.length} · Pontos: {score}
          </span>
        </div>

        <h3 className="text-base font-bold text-[var(--md-on-surface)] leading-snug">
          {current.question}
        </h3>

        <div className="flex flex-col gap-2">
          {current.options.map((opt, optIdx) => {
            const isCorrect = optIdx === current.correctIndex;
            const isChosen = optIdx === chosen;
            let cls =
              'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]';
            if (chosen !== null) {
              if (isCorrect) {
                cls = 'bg-emerald-500/18 border-emerald-400/60 text-emerald-200';
              } else if (isChosen) {
                cls = 'bg-rose-500/18 border-rose-400/60 text-rose-200';
              } else {
                cls = 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/40 opacity-60 text-[var(--md-on-surface-variant)]';
              }
            }
            return (
              <button
                key={optIdx}
                type="button"
                disabled={chosen !== null}
                onClick={() => handleChoose(optIdx)}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span>{opt}</span>
                {chosen !== null && isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {chosen !== null && isChosen && !isCorrect && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {chosen !== null && (
          <div className="rounded-xl bg-[#d4af5a]/10 border border-[#d4af5a]/35 p-3.5 text-xs text-[var(--md-on-surface)] leading-relaxed flex flex-col gap-3">
            <p>{current.explanation}</p>
            <button
              type="button"
              onClick={handleNext}
              className="self-end min-h-[38px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold cursor-pointer"
            >
              {index + 1 >= round.length ? 'Ver resultado' : 'Próxima pergunta'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
            Modo Estudo para Concursos (GNR / PSP / FA)
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
            Treina perguntas de escolha múltipla sobre orgânica das forças, Constituição da República Portuguesa, hierarquia e cultura geral militar/policial.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(EXAM_TOPIC_LABELS) as Array<'Todos' | ExamTopic>).map((t) => {
          const active = topic === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {EXAM_TOPIC_LABELS[t]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--md-outline-variant)]/40">
        <div className="text-xs text-[var(--md-on-surface-variant)]">
          <strong className="text-[var(--md-on-surface)]">{pool.length}</strong> perguntas disponíveis · Melhor marca: <strong className="text-[#f2cc4d] font-mono">{bestPct}%</strong>
        </div>
        <button
          type="button"
          onClick={startRound}
          className="min-h-[42px] px-5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold cursor-pointer hover:opacity-90"
        >
          Começar treino
        </button>
      </div>
    </div>
  );
};
