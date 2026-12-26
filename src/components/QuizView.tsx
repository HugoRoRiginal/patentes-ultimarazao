import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { ForceId, QuizMode, Rank, UserProgress } from '../types/ranks';
import { FORCE_MAP, FORCES } from '../data/forces';
import { getEquivalentRanks, RANKS } from '../data/ranks';
import { RankInsignia } from './RankInsignia';

interface QuizViewProps {
  progress: UserProgress;
  onRecordResult: (payload: {
    mode: QuizMode;
    score: number;
    maxStreak: number;
    total: number;
  }) => void;
}

interface QuizQuestion {
  target: Rank;
  promptLabel: string;
  options: Rank[];
  correctId: string;
  explanation: string;
}

const ROUND_LENGTH = 10;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRound(mode: QuizMode, forceFilter: 'all' | ForceId): QuizQuestion[] {
  const pool =
    forceFilter === 'all' ? RANKS : RANKS.filter((r) => r.forceId === forceFilter);

  if (mode === 'equivalence') {
    const eligible = shuffle(
      pool.filter((r) => getEquivalentRanks(r).length > 0)
    ).slice(0, ROUND_LENGTH);

    return eligible.map((target) => {
      const equivs = getEquivalentRanks(target);
      const correct = equivs[Math.floor(Math.random() * equivs.length)];
      const distractors = shuffle(
        RANKS.filter(
          (r) => r.forceId === correct.forceId && r.id !== correct.id
        )
      ).slice(0, 3);
      return {
        target,
        promptLabel: `Qual é o posto equivalente em ${FORCE_MAP[correct.forceId].shortName}?`,
        options: shuffle([correct, ...distractors]),
        correctId: correct.id,
        explanation: `${target.shortName || target.name} (${FORCE_MAP[target.forceId].shortName}) corresponde aproximadamente a ${correct.shortName || correct.name} (${FORCE_MAP[correct.forceId].shortName}).`,
      };
    });
  }

  const targets = shuffle(pool).slice(0, Math.min(ROUND_LENGTH, pool.length));
  return targets.map((target) => {
    const sameForce = RANKS.filter((r) => r.forceId === target.forceId && r.id !== target.id);
    const distractors = shuffle(sameForce).slice(0, 3);
    return {
      target,
      promptLabel: `Identifica este posto de ${FORCE_MAP[target.forceId].shortName}`,
      options: shuffle([target, ...distractors]),
      correctId: target.id,
      explanation: `${target.name}${target.natoCode ? ` (${target.natoCode})` : ''} — ${target.roleSummary}`,
    };
  });
}

export const QuizView: React.FC<QuizViewProps> = ({ progress, onRecordResult }) => {
  const [mode, setMode] = useState<QuizMode>('insignia');
  const [forceFilter, setForceFilter] = useState<'all' | ForceId>('all');
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const accuracy = useMemo(() => {
    if (progress.totalAnswered === 0) return 0;
    return Math.round((progress.totalCorrect / progress.totalAnswered) * 100);
  }, [progress.totalCorrect, progress.totalAnswered]);

  const startQuiz = () => {
    const round = buildRound(mode, forceFilter);
    setQuestions(round);
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setFinished(false);
  };

  const handleAnswer = (optionId: string) => {
    if (!questions || selectedId !== null) return;
    const q = questions[currentIdx];
    const isCorrect = optionId === q.correctId;
    setSelectedId(optionId);
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setMaxStreak((m) => Math.max(m, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (!questions) return;
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      onRecordResult({
        mode,
        score,
        maxStreak,
        total: questions.length,
      });
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedId(null);
  };

  if (!questions) {
    return (
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
        <section className="rounded-3xl bg-[var(--md-surface-container)] p-6 sm:p-8 flex flex-col gap-6">
          <div>
            <div className="text-xs text-[var(--md-on-surface-variant)]">
              Treino rápido · Rondas de 10 perguntas
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] mt-1.5 text-balance">
              Quiz de patentes e equivalências
            </h1>
            <p className="text-sm text-[var(--md-on-surface-variant)] mt-2 leading-relaxed">
              Ideal para preparar concursos, provas de ingresso ou testar o reconhecimento de insígnias entre ramos militares e civis.
            </p>
          </div>

          {/* Mode Selector */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              Modo de treino
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'insignia' as const,
                    title: 'Insígnia → Posto',
                    desc: 'Observa o galão vetorial e escolhe a patente correta.',
                  },
                  {
                    id: 'equivalence' as const,
                    title: 'Equivalências entre forças',
                    desc: 'Encontra o posto correspondente noutra instituição.',
                  },
                ]
              ).map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`p-4 rounded-2xl text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                        : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                    }`}
                  >
                    <div className="text-sm font-bold">{item.title}</div>
                    <div className="text-xs opacity-85 mt-1 leading-relaxed">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Force Selector */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="quiz-force" className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              Força / Instituição
            </label>
            <select
              id="quiz-force"
              value={forceFilter}
              onChange={(e) => setForceFilter(e.target.value as 'all' | ForceId)}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            >
              <option value="all">Todas as forças (misturado)</option>
              {FORCES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={startQuiz}
            className="w-full min-h-[52px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold transition-transform active:scale-[0.99] cursor-pointer"
          >
            Começar ronda
          </button>
        </section>

        {/* Local Stats Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-3xl bg-[var(--md-surface-container)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Melhor Pontuação</div>
            <div className="text-2xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {Math.max(progress.bestScoreInsignia, progress.bestScoreEquivalence)}/10
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Melhor Sequência</div>
            <div className="text-2xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestStreak}
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Acerto Global</div>
            <div className="text-2xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {accuracy}%
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-xl mx-auto w-full rounded-3xl bg-[var(--md-surface-container)] p-7 sm:p-8 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[var(--md-on-surface)]">Ronda concluída</h2>
          <p className="text-sm text-[var(--md-on-surface-variant)] mt-1">
            Acertaste <strong className="text-[var(--md-on-surface)] font-mono tabular-nums">{score}</strong> de{' '}
            <span className="font-mono tabular-nums">{questions.length}</span> perguntas ({pct}%).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-4">
            <div className="text-xs text-[var(--md-on-surface-variant)]">Melhor sequência</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {maxStreak}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-4">
            <div className="text-xs text-[var(--md-on-surface-variant)]">Recorde pessoal</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {mode === 'insignia' ? progress.bestScoreInsignia : progress.bestScoreEquivalence}/10
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
          <button
            type="button"
            onClick={startQuiz}
            className="flex-1 min-h-[48px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Jogar novamente
          </button>
          <button
            type="button"
            onClick={() => setQuestions(null)}
            className="flex-1 min-h-[48px] rounded-2xl bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] text-sm font-semibold cursor-pointer"
          >
            Mudar opções
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const progressPct = ((currentIdx + (selectedId ? 1 : 0)) / questions.length) * 100;
  const targetForce = FORCE_MAP[q.target.forceId];

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col gap-5">
      {/* Progress Header */}
      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
        <span>
          Pergunta {currentIdx + 1} / {questions.length}
        </span>
        <span>
          Pontos: <strong className="text-[var(--md-on-surface)]">{score}</strong>
          {streak > 1 ? ` · Sequência ${streak}` : ''}
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-[var(--md-surface-container-high)] overflow-hidden">
        <div
          className="h-full bg-[var(--md-primary)] transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${Math.max(0.05, progressPct / 100)})` }}
        />
      </div>

      {/* Question Card */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] p-5 sm:p-7 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            {q.promptLabel}
          </div>

          <div className="rounded-3xl bg-[var(--md-surface-container-low)] px-10 py-6 flex flex-col items-center gap-2">
            <RankInsignia spec={q.target.insignia} size="lg" />
            {mode === 'equivalence' && (
              <div className="mt-1">
                <div className="text-base font-bold text-[var(--md-on-surface)]">
                  {q.target.shortName || q.target.name}
                </div>
                <div className="text-xs text-[var(--md-on-surface-variant)]">
                  {targetForce.shortName}
                  {q.target.natoCode ? ` · ${q.target.natoCode}` : ''}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((opt) => {
            const isChosen = selectedId === opt.id;
            const isRight = opt.id === q.correctId;
            let stateClasses =
              'bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)]';
            if (selectedId !== null) {
              if (isRight) {
                stateClasses = 'bg-emerald-600/20 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500';
              } else if (isChosen && !isRight) {
                stateClasses = 'bg-rose-600/20 text-rose-800 dark:text-rose-200 ring-2 ring-rose-500';
              } else {
                stateClasses = 'bg-[var(--md-surface-container-low)] opacity-55 text-[var(--md-on-surface)]';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={selectedId !== null}
                onClick={() => handleAnswer(opt.id)}
                className={`min-h-[56px] px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                <span className="leading-snug">{opt.shortName || opt.name}</span>
                {selectedId !== null && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                )}
                {selectedId !== null && isChosen && !isRight && (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation + Next */}
        {selectedId !== null && (
          <div className="rounded-2xl bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs leading-relaxed">
              <strong className="font-semibold">
                {selectedId === q.correctId ? 'Correto! ' : 'Quase! '}
              </strong>
              {q.explanation}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentIdx + 1 >= questions.length ? 'Ver resultado' : 'Próxima'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
