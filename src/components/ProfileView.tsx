import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronRight,
  Copy,
  Download,
  Flame,
  Info,
  Medal,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Upload,
  Volume2,
} from 'lucide-react';
import type { Rank, UserProgress } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import { getUserRankStatus } from '../data/progression';
import { getAchievements } from '../data/achievements';
import { exportProgressCode, parseProgressCode } from '../utils/progressBackup';
import { getLocalDateKey, getYesterdayDateKey } from '../utils/dailyChallenge';
import { shareOrDownloadProfileCard } from '../utils/shareProfileCard';
import type { FeedbackPrefs } from '../utils/feedback';
import { RankInsignia } from './RankInsignia';

interface ProfileViewProps {
  progress: UserProgress;
  feedbackPrefs: FeedbackPrefs;
  onChangeFeedbackPrefs: (next: FeedbackPrefs) => void;
  onOpenRank: (rank: Rank) => void;
  onResetProgress: () => void;
  onImportProgress: (next: UserProgress) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  progress,
  feedbackPrefs,
  onChangeFeedbackPrefs,
  onOpenRank,
  onResetProgress,
  onImportProgress,
}) => {
  const rankSvgRef = useRef<SVGSVGElement | null>(null);
  const [sharingProfile, setSharingProfile] = useState(false);
  const [shareProfileMsg, setShareProfileMsg] = useState<string | null>(null);
  const [exportedCode, setExportedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [backupMessage, setBackupMessage] = useState<{
    tone: 'ok' | 'err';
    text: string;
  } | null>(null);

  const achievements = useMemo(() => getAchievements(progress), [progress]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleShareProfile = async () => {
    if (sharingProfile) return;
    setSharingProfile(true);
    setShareProfileMsg(null);
    const result = await shareOrDownloadProfileCard(progress, rankSvgRef.current);
    setSharingProfile(false);
    if (result === 'shared') {
      setShareProfileMsg('Cartão pronto para partilhar!');
    } else if (result === 'downloaded') {
      setShareProfileMsg('Cartão guardado no dispositivo.');
    } else {
      setShareProfileMsg('Não foi possível gerar o cartão agora.');
    }
  };

  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();
  const activeDailyStreak =
    progress.dailyLastDate === todayKey || progress.dailyLastDate === yesterdayKey
      ? progress.dailyStreak
      : 0;

  const handleExport = async () => {
    const code = exportProgressCode(progress);
    setExportedCode(code);
    setShowImport(false);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setBackupMessage({
        tone: 'ok',
        text: 'Código de cópia de segurança copiado! Guarda-o num sítio seguro.',
      });
    } catch {
      setBackupMessage({
        tone: 'ok',
        text: 'Código gerado abaixo. Seleciona e copia manualmente.',
      });
    }
  };

  const handleCopyAgain = async () => {
    if (!exportedCode) return;
    try {
      await navigator.clipboard.writeText(exportedCode);
      setCopied(true);
      setBackupMessage({
        tone: 'ok',
        text: 'Código copiado para a área de transferência.',
      });
    } catch {
      setBackupMessage({
        tone: 'err',
        text: 'Seleciona o texto manualmente para copiar.',
      });
    }
  };

  const handleImport = () => {
    const parsed = parseProgressCode(importText);
    if (!parsed) {
      setBackupMessage({
        tone: 'err',
        text: 'Código inválido ou incompleto. Confirma se copiaste tudo desde «POSTOSPT1:».',
      });
      return;
    }
    onImportProgress(parsed);
    setImportText('');
    setShowImport(false);
    setExportedCode(null);
    setBackupMessage({
      tone: 'ok',
      text: 'Progresso restaurado com sucesso!',
    });
  };
  const favoriteRanks = RANKS.filter((r) => progress.favorites.includes(r.id));
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const rankStatus = getUserRankStatus(progress.totalCorrect);

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* User Rank Progression Card */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-2.5 shrink-0">
            <RankInsignia spec={rankStatus.current.insignia} size="md" svgRef={rankSvgRef} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium text-[var(--md-primary)] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                Patente do Perfil · Nível {rankStatus.levelIndex}/{rankStatus.totalLevels}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[var(--md-on-surface)] mt-0.5 truncate">
              {rankStatus.current.title}
            </h1>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
              {rankStatus.next ? (
                <>
                  Faltam <strong className="font-mono tabular-nums text-[var(--md-on-surface)]">{rankStatus.remaining}</strong> acertos no quiz para subir a{' '}
                  <strong className="text-[var(--md-on-surface)]">{rankStatus.next.title}</strong>.
                </>
              ) : (
                'Atingiste o topo da hierarquia no PostosPT!'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
            <span>{progress.totalCorrect} acertos acumulados</span>
            <span>{rankStatus.progressPct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
            <div
              className="h-full bg-[var(--md-primary)] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(3, rankStatus.progressPct)}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={sharingProfile}
            onClick={() => void handleShareProfile()}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border border-[var(--md-primary)]/40 text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Share2 className="w-3.5 h-3.5" />
            {sharingProfile ? 'A gerar cartão...' : 'Partilhar patente (Stories)'}
          </button>
          {shareProfileMsg && (
            <span className="text-xs font-medium text-[var(--md-primary)]">{shareProfileMsg}</span>
          )}
        </div>
      </section>

      {/* Achievements / Medals */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Medal className="w-4 h-4 text-[var(--md-primary)]" />
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              Conquistas e Medalhas
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--md-primary)] font-semibold">
            {unlockedCount}/{achievements.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {achievements.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl p-3.5 border flex items-start gap-3 transition-colors ${
                item.unlocked
                  ? 'bg-[var(--md-primary-container)]/35 border-[var(--md-primary)]/50'
                  : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/50 opacity-75'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  item.unlocked
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                <Medal className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                  {item.title}
                </div>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug mt-0.5">
                  {item.description}
                </p>
                <div
                  className={`text-[10px] font-mono tabular-nums mt-1.5 font-semibold ${
                    item.unlocked ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {item.unlocked ? 'Desbloqueada' : item.progressLabel}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Favorites */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[var(--md-primary)]" />
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">Postos guardados</h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
            {favoriteRanks.length}
          </span>
        </div>

        {favoriteRanks.length === 0 ? (
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-6 text-center text-xs text-[var(--md-on-surface-variant)]">
            Ainda não guardaste nenhum posto. Toca no ícone de marcador em qualquer patente para a rever aqui.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoriteRanks.map((rank) => {
              const force = FORCE_MAP[rank.forceId];
              return (
                <button
                  key={rank.id}
                  type="button"
                  onClick={() => onOpenRank(rank)}
                  className="w-full min-h-[64px] p-3 rounded-xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <RankInsignia spec={rank.insignia} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                      {rank.shortName || rank.name}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] truncate">
                      {force.shortName}
                      {rank.natoCode ? ` · ${rank.natoCode}` : ''}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Progress & Reset */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            Progresso no dispositivo
          </h2>
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-xs font-medium text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Repor dados locais
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-center">
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)] inline-flex items-center justify-center gap-1">
              <Flame className={`w-3 h-3 ${activeDailyStreak > 0 ? 'text-amber-400' : ''}`} />
              Diário
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {activeDailyStreak}d
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Rondas</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.totalQuizzes}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Acerto</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Insígnias</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreInsignia}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Equival.</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreEquivalence}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Superior</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreSuperior}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">M. Súbita</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestSuddenDeath}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">60s</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestTimeAttack}
            </div>
          </div>
        </div>

        {/* Quiz feedback preferences */}
        <div className="pt-4 border-t border-[var(--md-outline-variant)] flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              Som e vibração no Quiz
            </h3>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Feedback discreto ao acertar ou errar uma pergunta.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={feedbackPrefs.soundEnabled}
              onClick={() =>
                onChangeFeedbackPrefs({
                  ...feedbackPrefs,
                  soundEnabled: !feedbackPrefs.soundEnabled,
                })
              }
              className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--md-on-surface)]">
                <Volume2 className="w-4 h-4 text-[var(--md-primary)]" />
                Efeitos sonoros
              </span>
              <span
                className={`text-[11px] font-mono font-bold ${
                  feedbackPrefs.soundEnabled ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
                }`}
              >
                {feedbackPrefs.soundEnabled ? 'LIGADO' : 'DESLIG.'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={feedbackPrefs.hapticsEnabled}
              onClick={() =>
                onChangeFeedbackPrefs({
                  ...feedbackPrefs,
                  hapticsEnabled: !feedbackPrefs.hapticsEnabled,
                })
              }
              className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--md-on-surface)]">
                <Smartphone className="w-4 h-4 text-[var(--md-primary)]" />
                Vibração tátil
              </span>
              <span
                className={`text-[11px] font-mono font-bold ${
                  feedbackPrefs.hapticsEnabled ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
                }`}
              >
                {feedbackPrefs.hapticsEnabled ? 'LIGADA' : 'DESLIG.'}
              </span>
            </button>
          </div>
        </div>

        {/* Backup & Restore Progress (no account required) */}
        <div className="pt-4 border-t border-[var(--md-outline-variant)] flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              Cópia de segurança (sem conta)
            </h3>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Transfere favoritos, recordes, sequência diária e a patente do perfil para outro telemóvel usando um código.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleExport()}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              Exportar código
            </button>
            <button
              type="button"
              onClick={() => {
                setShowImport((v) => !v);
                setExportedCode(null);
                setBackupMessage(null);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              Importar código
            </button>
          </div>

          {exportedCode && (
            <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3 flex flex-col gap-2">
              <textarea
                readOnly
                value={exportedCode}
                rows={3}
                aria-label="Código de cópia de segurança"
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-2.5 font-mono text-[11px] text-[var(--md-on-surface)] break-all resize-none focus:outline-none focus:ring-1 focus:ring-[var(--md-primary)]"
              />
              <button
                type="button"
                onClick={() => void handleCopyAgain()}
                className="self-end min-h-[36px] px-3.5 rounded-lg bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar código'}
              </button>
            </div>
          )}

          {showImport && (
            <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3 flex flex-col gap-2">
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={3}
                placeholder="Cola aqui o código que começa por POSTOSPT1:..."
                aria-label="Colar código de cópia de segurança"
                className="w-full rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-2.5 font-mono text-[11px] text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)] resize-none focus:outline-none focus:ring-1 focus:ring-[var(--md-primary)]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowImport(false);
                    setImportText('');
                    setBackupMessage(null);
                  }}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!importText.trim()}
                  onClick={handleImport}
                  className="min-h-[36px] px-4 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold disabled:opacity-45 cursor-pointer"
                >
                  Aplicar cópia
                </button>
              </div>
            </div>
          )}

          {backupMessage && (
            <p
              className={`text-xs ${
                backupMessage.tone === 'ok'
                  ? 'text-[var(--md-primary)]'
                  : 'text-[var(--md-error)]'
              }`}
            >
              {backupMessage.text}
            </p>
          )}
        </div>
      </section>

      {/* Independent Project Disclaimer */}
      <footer className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]/80 px-4 py-3.5 text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[var(--md-primary)] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[var(--md-on-surface)]">Aviso:</strong> Projeto independente, educativo e não oficial, sem qualquer afiliação ou ligação ao Exército, Marinha, Força Aérea, PSP, GNR, Bombeiros ou Proteção Civil (ANEPC).
        </span>
      </footer>
    </div>
  );
};
