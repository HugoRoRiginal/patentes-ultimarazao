import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Award, Check, Loader2, RefreshCw, Send, Trash2, Trophy } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { auth } from '../../services/firebase';
import { isUserPollAdmin } from '../../services/polls';
import {
  LEADERBOARD_MIN_SCORE,
  LEADERBOARD_NAME_MAX,
  LEADERBOARD_NAME_MIN,
  deleteGameScore,
  fetchGameTop10,
  isReservedArcadeName,
  loadArcadeNickname,
  readCachedTop10,
  sanitizePlayerName,
  submitGameScore,
  type LeaderboardEntry,
  type LeaderboardGameId,
} from '../../services/gameLeaderboard';

interface GameTop10PanelProps {
  game: LeaderboardGameId;
  /** Current run score on Game Over (triggers optional save form when >= 10) */
  finalScore: number;
  /** Bonus metric (Tetris level or Pinball multiplier) */
  finalMeta: number;
  /** True when the current run just ended */
  gameOver: boolean;
  /** Increments every time a new run starts so the save form resets */
  runId: number;
}

const GAME_META: Record<
  LeaderboardGameId,
  {
    subtitle: { pt: string; en: string; es: string };
    scoreUnit: { pt: string; en: string; es: string };
    formatMeta?: (meta: number, lang: 'pt' | 'en' | 'es') => string;
  }
> = {
  tetris: {
    subtitle: {
      pt: 'Melhores pontuações do Tetris Tático',
      en: 'Best tactical Tetris scores',
      es: 'Mejores puntuaciones de Tetris',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
    formatMeta: (m, l) => `${l === 'en' ? 'Lv' : 'Nv'}${m}`,
  },
  pinball: {
    subtitle: {
      pt: 'Melhores pontuações do Pinball Tático',
      en: 'Best tactical Pinball scores',
      es: 'Mejores puntuaciones de Pinball',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
    formatMeta: (m) => `${m}×`,
  },
  memory: {
    subtitle: {
      pt: 'Melhores marcas da Memória de Insígnias',
      en: 'Best Insignia Memory runs',
      es: 'Mejores marcas de Memoria',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
    formatMeta: (m, l) => `${m} ${l === 'en' ? 'mv' : l === 'es' ? 'int' : 'jog'}`,
  },
  order: {
    subtitle: {
      pt: 'Maiores séries em Ordenar Hierarquia',
      en: 'Longest Hierarchy Order streaks',
      es: 'Mayores rachas en Ordenar Jerarquía',
    },
    scoreUnit: { pt: 'seg.', en: 'str.', es: 'seg.' },
  },
  battle: {
    subtitle: {
      pt: 'Melhores séries na Batalha de Patentes',
      en: 'Best Rank Battle runs',
      es: 'Mejores marcas en Batalla de Rangos',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
    formatMeta: (m, l) => `${l === 'en' ? 'max' : 'máx'} ${m}`,
  },
  'force-guess': {
    subtitle: {
      pt: 'Melhores rondas em Adivinha a Força',
      en: 'Best Guess the Force rounds',
      es: 'Mejores rondas en Adivina la Fuerza',
    },
    scoreUnit: { pt: '/10', en: '/10', es: '/10' },
  },
  'true-false': {
    subtitle: {
      pt: 'Melhores pontuações em Verdadeiro / Falso',
      en: 'Best True / False scores',
      es: 'Mejores puntuaciones en V / F',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
  },
  'who-am-i': {
    subtitle: {
      pt: 'Melhores pontuações em Quem Sou Eu?',
      en: 'Best Who Am I? scores',
      es: 'Mejores puntuaciones en ¿Quién Soy?',
    },
    scoreUnit: { pt: 'pts', en: 'pts', es: 'pts' },
  },
  bingo: {
    subtitle: {
      pt: 'Mais bingos no Bingo de Siglas e Boinas',
      en: 'Most bingos in Acronyms & Berets',
      es: 'Más bingos en Siglas y Boinas',
    },
    scoreUnit: { pt: 'bingos', en: 'bingos', es: 'bingos' },
  },
};

export const GameTop10Panel: React.FC<GameTop10PanelProps> = ({
  game,
  finalScore,
  finalMeta,
  gameOver,
  runId,
}) => {
  const { lang } = useI18n();
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => readCachedTop10(game));
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState<string>(() => loadArcadeNickname());
  const [submitting, setSubmitting] = useState(false);
  const [savedRunId, setSavedRunId] = useState<number>(-1);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isAdmin = isUserPollAdmin(user);
  const metaInfo = GAME_META[game];
  const scoreUnit = metaInfo.scoreUnit[lang];

  useEffect(() => {
    setEntries(readCachedTop10(game));
    setHighlightId(null);
    setErrorMsg(null);
  }, [game]);

  const copy = {
    title:
      lang === 'en'
        ? 'Global Top 10'
        : lang === 'es'
          ? 'Top 10 Global'
          : 'Top 10 Global',
    subtitle: metaInfo.subtitle[lang],
    empty:
      lang === 'en'
        ? 'No records yet. Play and claim #1!'
        : lang === 'es'
          ? 'Aún sin récords. ¡Juega y lidera el #1!'
          : 'Ainda sem recordes. Joga e conquista o 1.º lugar!',
    saveHeading:
      lang === 'en'
        ? 'Save your score to Top 10'
        : lang === 'es'
          ? 'Guarda tu récord en el Top 10'
          : 'Guardar pontuação no Top 10',
    placeholder:
      lang === 'en'
        ? 'Your nickname (2–20 chars)'
        : lang === 'es'
          ? 'Tu apodo (2–20 caract.)'
          : 'O teu nome/alcunha (2–20)',
    saveBtn:
      lang === 'en' ? 'Save' : lang === 'es' ? 'Guardar' : 'Guardar',
    savedOk:
      lang === 'en'
        ? 'Score saved to leaderboard!'
        : lang === 'es'
          ? '¡Puntuación guardada!'
          : 'Pontuação guardada no Top 10!',
    nameShort:
      lang === 'en'
        ? 'Use at least 2 characters.'
        : lang === 'es'
          ? 'Usa al menos 2 caracteres.'
          : 'Usa pelo menos 2 caracteres.',
    nameReserved:
      lang === 'en'
        ? 'That name is reserved.'
        : lang === 'es'
          ? 'Ese nombre está reservado.'
          : 'Esse nome está reservado.',
    saveFail:
      lang === 'en'
        ? 'Could not save right now. Check connection.'
        : lang === 'es'
          ? 'No se pudo guardar ahora.'
          : 'Não foi possível guardar agora. Verifica a ligação.',
    loadFail:
      lang === 'en'
        ? 'Offline — showing saved scores.'
        : lang === 'es'
          ? 'Sin conexión — mostrando caché.'
          : 'Sem ligação — a mostrar últimos recordes guardados.',
    youBadge: lang === 'en' ? 'YOU' : lang === 'es' ? 'TÚ' : 'TU',
    refreshAria: lang === 'en' ? 'Refresh ranking' : lang === 'es' ? 'Actualizar ranking' : 'Atualizar Top 10',
    deleteAria: lang === 'en' ? 'Remove entry' : lang === 'es' ? 'Eliminar entrada' : 'Remover pontuação',
  };

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchGameTop10(game);
      setEntries(list);
    } catch {
      setErrorMsg(copy.loadFail);
    } finally {
      setLoading(false);
    }
  }, [game, copy.loadFail]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const canSubmitRun =
    gameOver && finalScore >= LEADERBOARD_MIN_SCORE && savedRunId !== runId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitRun || submitting) return;
    const clean = sanitizePlayerName(playerName);
    if (clean.length < LEADERBOARD_NAME_MIN) {
      setErrorMsg(copy.nameShort);
      return;
    }
    if (isReservedArcadeName(clean)) {
      setErrorMsg(copy.nameReserved);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await submitGameScore({
        game,
        playerName: clean,
        score: finalScore,
        meta: finalMeta,
      });
      setPlayerName(clean);
      setSavedRunId(runId);
      setHighlightId(created.id);
      const list = await fetchGameTop10(game);
      setEntries(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'NAME_TOO_SHORT') setErrorMsg(copy.nameShort);
      else if (msg === 'NAME_RESERVED') setErrorMsg(copy.nameReserved);
      else setErrorMsg(copy.saveFail);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    if (!isAdmin || deletingId) return;
    setDeletingId(entryId);
    try {
      await deleteGameScore(game, entryId);
      setEntries((prev) => prev.filter((item) => item.id !== entryId));
    } catch {
      setErrorMsg(copy.saveFail);
    } finally {
      setDeletingId(null);
    }
  };

  const medalStyle = (idx: number) => {
    if (idx === 0)
      return 'bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.5)]';
    if (idx === 1)
      return 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-500 text-slate-950 shadow-[0_0_10px_rgba(203,213,225,0.35)]';
    if (idx === 2)
      return 'bg-gradient-to-br from-orange-300 via-amber-600 to-orange-800 text-white shadow-[0_0_10px_rgba(217,119,6,0.38)]';
    return 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] border border-[var(--md-outline-variant)]/60';
  };

  return (
    <section
      aria-label={copy.title}
      className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-3.5 sm:p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/18 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--md-on-surface)] leading-tight truncate">
              {copy.title}
            </h3>
            <p className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          aria-label={copy.refreshAria}
          className="tap-snappy min-w-[34px] min-h-[34px] rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/75 text-[var(--md-on-surface-variant)] hover:text-[var(--md-primary)] flex items-center justify-center cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Inline save form right after a valid Game Over */}
      {canSubmitRun && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl bg-[var(--md-primary-container)]/35 border border-[var(--md-primary)]/50 p-2.5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--md-primary)]">
            <span className="inline-flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              {copy.saveHeading}
            </span>
            <span className="font-mono tabular-nums">
              {finalScore.toLocaleString('pt-PT')}
              {scoreUnit === '/10' ? '/10' : ` ${scoreUnit}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value.slice(0, LEADERBOARD_NAME_MAX))}
              maxLength={LEADERBOARD_NAME_MAX}
              placeholder={copy.placeholder}
              className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-[#090d16]/75 border border-[var(--md-outline-variant)] text-xs text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/80"
            />
            <button
              type="submit"
              disabled={submitting}
              className="tap-snappy min-h-[38px] px-3.5 rounded-xl bg-gradient-to-r from-[#f5d04e] to-[#fb923c] text-[#141124] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{copy.saveBtn}</span>
            </button>
          </div>
        </form>
      )}

      {gameOver && savedRunId === runId && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/45 px-3 py-2 text-[11px] font-semibold text-emerald-200 inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{copy.savedOk}</span>
        </div>
      )}

      {errorMsg && (
        <p className="text-[11px] text-amber-300 font-medium px-1">{errorMsg}</p>
      )}

      {/* Ranked List */}
      {entries.length === 0 ? (
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 px-4 py-6 text-center text-xs text-[var(--md-on-surface-variant)]">
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ...
            </span>
          ) : (
            copy.empty
          )}
        </div>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {entries.map((entry, idx) => {
            const isMine = highlightId !== null && entry.id === highlightId;
            return (
              <li
                key={entry.id}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-2xl border transition-colors ${
                  isMine
                    ? 'bg-[var(--md-primary-container)]/40 border-[var(--md-primary)]/70'
                    : idx === 0
                      ? 'bg-amber-500/10 border-amber-400/35'
                      : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/45'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg text-[11px] font-mono font-extrabold flex items-center justify-center shrink-0 tabular-nums ${medalStyle(
                    idx
                  )}`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1 flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                    {entry.playerName}
                  </span>
                  {isMine && (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[var(--md-primary)] text-[var(--md-on-primary)] shrink-0">
                      {copy.youBadge}
                    </span>
                  )}
                </div>
                {entry.meta > 0 && metaInfo.formatMeta && (
                  <span className="text-[10px] font-mono text-[var(--md-on-surface-variant)] shrink-0 tabular-nums">
                    {metaInfo.formatMeta(entry.meta, lang)}
                  </span>
                )}
                <span className="font-mono text-xs font-extrabold text-[var(--md-primary)] shrink-0 tabular-nums">
                  {entry.score.toLocaleString('pt-PT')}
                  {scoreUnit === '/10' ? '/10' : ''}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void handleDelete(entry.id)}
                    disabled={deletingId === entry.id}
                    aria-label={copy.deleteAria}
                    className="min-w-[26px] min-h-[26px] rounded-lg text-rose-300 hover:bg-rose-500/20 flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-45"
                  >
                    {deletingId === entry.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
