import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Bookmark,
  Check,
  ChevronRight,
  Copy,
  Crosshair,
  Download,
  Flame,
  Globe,
  Hand,
  Medal,
  Moon,
  Mountain,
  PartyPopper,
  RotateCcw,
  Share2,
  ShieldCheck,
  Skull,
  Smartphone,
  Snowflake,
  Sparkles,
  Target,
  Trash2,
  Trees,
  Upload,
  Volume2,
  Zap,
  Cloud,
  CloudDownload,
  CloudUpload,
  Compass,
  Loader2,
  LogOut,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Rank, UserProgress } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import { getCareerXpBreakdown, getUserRankStatus } from '../data/progression';
import { getAchievements } from '../data/achievements';
import { exportProgressCode, parseProgressCode } from '../utils/progressBackup';
import { getLocalDateKey, getYesterdayDateKey } from '../utils/dailyChallenge';
import { shareOrDownloadProfileCard } from '../utils/shareProfileCard';
import type { CoordFormatPref, FeedbackPrefs, SpeedUnitPref } from '../utils/feedback';
import { clearAllMiniGameBests, countMiniGameRecords } from './games/miniGameStorage';
import { loadSavedWaypoints, saveWaypoints } from '../utils/gpsStorage';
import {
  loadThemeMode,
  setThemeMode,
  subscribeThemeMode,
  type AppThemeMode,
} from '../utils/theme';
import { RankInsignia } from './RankInsignia';
import { LanguageSelector } from './LanguageSelector';
import { useI18n } from '../i18n/I18nContext';
import { ACHIEVEMENT_TRANSLATIONS } from '../i18n/contentTranslations';
import {
  isUserPollAdmin,
  signInPollAdmin,
  signOutPollAdmin,
  subscribePollAuth,
} from '../services/polls';
import {
  loadProfileFromCloud,
  mergeCloudProfile,
  readLastCloudSyncMs,
  saveProfileToCloud,
} from '../services/profileSync';
import { CollapsibleCard } from './CollapsibleCard';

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
  const { t, lang } = useI18n();
  const rankSvgRef = useRef<SVGSVGElement | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isFounderAdmin, setIsFounderAdmin] = useState(false);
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

  useEffect(
    () =>
      subscribePollAuth((user) => {
        setAuthUser(user);
        setIsFounderAdmin(isUserPollAdmin(user));
      }),
    []
  );

  const achievements = useMemo(() => getAchievements(progress), [progress]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleShareProfile = async () => {
    if (sharingProfile) return;
    setSharingProfile(true);
    setShareProfileMsg(null);
    const result = await shareOrDownloadProfileCard(progress, rankSvgRef.current, {
      isFounderAdmin,
      founderBadgeLabel: t('profile.founderBadge'),
      lang,
    });
    setSharingProfile(false);
    if (result === 'shared') {
      setShareProfileMsg(t('profile.cardReady'));
    } else if (result === 'downloaded') {
      setShareProfileMsg(t('profile.cardSaved'));
    } else {
      setShareProfileMsg(t('profile.cardError'));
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
        text: t('profile.backupCopied'),
      });
    } catch {
      setBackupMessage({
        tone: 'ok',
        text: t('profile.backupGenerated'),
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
        text: t('profile.backupCopiedAgain'),
      });
    } catch {
      setBackupMessage({
        tone: 'err',
        text: t('profile.backupCopyManual'),
      });
    }
  };

  const handleImport = () => {
    const parsed = parseProgressCode(importText);
    if (!parsed) {
      setBackupMessage({
        tone: 'err',
        text: t('profile.backupInvalid'),
      });
      return;
    }
    onImportProgress(parsed);
    setImportText('');
    setShowImport(false);
    setExportedCode(null);
    setBackupMessage({
      tone: 'ok',
      text: t('profile.backupSuccess'),
    });
  };
  const favoriteRanks = RANKS.filter((r) => progress.favorites.includes(r.id));
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const arcadeRecordsCount = countMiniGameRecords();
  const xpInfo = useMemo(
    () => getCareerXpBreakdown(progress, arcadeRecordsCount),
    [progress, arcadeRecordsCount]
  );
  const rankStatus = getUserRankStatus(xpInfo.totalXp);

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* User Rank Progression Card */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-2.5 shrink-0">
            <RankInsignia spec={rankStatus.current.insignia} size="md" svgRef={rankSvgRef} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium text-[var(--md-primary)] flex flex-wrap items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t('profile.rankEyebrow', {
                  level: rankStatus.levelIndex,
                  total: rankStatus.totalLevels,
                })}
              </span>
              {isFounderAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f2cc4d]/18 border border-[#f2cc4d]/60 text-[10px] font-mono font-bold uppercase tracking-wide text-[#f2cc4d]">
                  ★ {t('profile.founderBadge')}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-[var(--md-on-surface)] mt-0.5 truncate">
              {rankStatus.current.title}
            </h1>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
              {rankStatus.next
                ? t('profile.remaining', {
                    count: rankStatus.remaining,
                    next: rankStatus.next.title,
                  })
                : t('profile.maxRank')}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
            <span>
              {xpInfo.totalXp.toLocaleString('pt-PT')} XP ·{' '}
              {t('profile.accumulated', { count: progress.totalCorrect })}
            </span>
            <span>{rankStatus.progressPct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
            <div
              className="h-full bg-[var(--md-primary)] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(3, rankStatus.progressPct)}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-mono tabular-nums text-[var(--md-on-surface-variant)] pt-0.5">
            <span>Quiz +{xpInfo.quizXp}</span>
            <span>Arcade +{xpInfo.arcadeXp}</span>
            <span>{lang === 'en' ? 'Study' : lang === 'es' ? 'Estudio' : 'Estudo'} +{xpInfo.studyXp}</span>
            <span>{lang === 'en' ? 'Streak' : lang === 'es' ? 'Racha' : 'Sequência'} +{xpInfo.streakXp}</span>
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
            {sharingProfile ? t('common.generatingCard') : t('profile.shareRank')}
          </button>
          {shareProfileMsg && (
            <span className="text-xs font-medium text-[var(--md-primary)]">{shareProfileMsg}</span>
          )}
        </div>
      </section>

      {/* Always-visible Theme Selector (Clássico ↔ Glass) */}
      <GlassThemeCard lang={lang} />

      {/* Language Selector Card (minimizable) */}
      <CollapsibleCard
        icon={<Globe className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('lang.label')}
        subtitle={t('lang.hint')}
        badge={
          <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[#f2cc4d]">
            {lang}
          </span>
        }
      >
        <LanguageSelector variant="segmented" />
      </CollapsibleCard>

      {/* Achievements / Medals (minimizable) */}
      <CollapsibleCard
        icon={<Medal className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('profile.achievements')}
        badge={
          <span className="text-[11px] font-mono tabular-nums text-[#f2cc4d] font-bold">
            {unlockedCount}/{achievements.length}
          </span>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {achievements.map((item) => {
            const tr = lang !== 'pt' ? ACHIEVEMENT_TRANSLATIONS[item.id]?.[lang] : undefined;
            const title = tr?.title ?? item.title;
            const description = tr?.description ?? item.description;
            const progressText =
              tr?.unit
                ? `${item.progressLabel.split(' ')[0]} ${tr.unit}`
                : item.progressLabel;
            return (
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
                    {title}
                  </div>
                  <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug mt-0.5">
                    {description}
                  </p>
                  <div
                    className={`text-[10px] font-mono tabular-nums mt-1.5 font-semibold ${
                      item.unlocked ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {item.unlocked ? t('profile.unlocked') : progressText}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CollapsibleCard>

      {/* Saved Favorites (minimizable) */}
      <CollapsibleCard
        icon={<Bookmark className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('profile.savedRanks')}
        badge={
          <span className="text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
            {favoriteRanks.length}
          </span>
        }
      >
        {favoriteRanks.length === 0 ? (
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-5 text-center text-xs text-[var(--md-on-surface-variant)]">
            {t('profile.savedEmpty')}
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
      </CollapsibleCard>

      {/* Progress & Reset (minimizable) */}
      <CollapsibleCard
        icon={<Flame className={`w-4 h-4 ${activeDailyStreak > 0 ? 'text-amber-400' : 'text-[var(--md-primary)]'}`} />}
        title={t('profile.progressTitle')}
        badge={
          <span className="text-[11px] font-mono tabular-nums text-[#f2cc4d] font-bold">
            {accuracy}%
          </span>
        }
        bodyClassName="flex flex-col gap-4"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-xs font-medium text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('profile.resetBtn')}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-center">
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)] inline-flex items-center justify-center gap-1">
              <Flame className={`w-3 h-3 ${activeDailyStreak > 0 ? 'text-amber-400' : ''}`} />
              {t('profile.statDaily')}
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {activeDailyStreak}d
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statRounds')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.totalQuizzes}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statAccuracy')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statInsignia')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreInsignia}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statEquiv')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreEquivalence}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statSuperior')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreSuperior}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statSudden')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestSuddenDeath}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('profile.statTime')}</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestTimeAttack}
            </div>
          </div>
        </div>
      </CollapsibleCard>

      {/* Quiz feedback preferences (minimizable) */}
      <CollapsibleCard
        icon={<Volume2 className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('profile.feedbackTitle')}
        subtitle={t('profile.feedbackSub')}
      >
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
              {t('profile.sound')}
            </span>
            <span
              className={`text-[11px] font-mono font-bold ${
                feedbackPrefs.soundEnabled ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
              }`}
            >
              {feedbackPrefs.soundEnabled ? t('profile.onM') : t('profile.off')}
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
              {t('profile.haptics')}
            </span>
            <span
              className={`text-[11px] font-mono font-bold ${
                feedbackPrefs.hapticsEnabled ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
              }`}
            >
              {feedbackPrefs.hapticsEnabled ? t('profile.onF') : t('profile.off')}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={feedbackPrefs.gesturesEnabled}
            onClick={() =>
              onChangeFeedbackPrefs({
                ...feedbackPrefs,
                gesturesEnabled: !feedbackPrefs.gesturesEnabled,
              })
            }
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] flex items-center justify-between gap-3 cursor-pointer text-left"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <Hand className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-[var(--md-on-surface)]">
                  {lang === 'en'
                    ? 'Touch gestures'
                    : lang === 'es'
                      ? 'Gestos táctiles'
                      : 'Gestos tácteis'}
                </span>
                <span className="block text-[11px] text-[var(--md-on-surface-variant)] truncate">
                  {lang === 'en'
                    ? 'Swipe between tabs & browse ranks'
                    : lang === 'es'
                      ? 'Desliza entre pestañas y patentes'
                      : 'Deslizar entre abas e patentes'}
                </span>
              </span>
            </span>
            <span
              className={`text-[11px] font-mono font-bold shrink-0 ${
                feedbackPrefs.gesturesEnabled ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
              }`}
            >
              {feedbackPrefs.gesturesEnabled ? t('profile.onM') : t('profile.off')}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={!!feedbackPrefs.reducedMotion}
            onClick={() =>
              onChangeFeedbackPrefs({
                ...feedbackPrefs,
                reducedMotion: !feedbackPrefs.reducedMotion,
              })
            }
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] flex items-center justify-between gap-3 cursor-pointer text-left"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <Zap className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-[var(--md-on-surface)]">
                  {lang === 'en'
                    ? 'Reduced motion'
                    : lang === 'es'
                      ? 'Movimiento reducido'
                      : 'Movimento reduzido'}
                </span>
                <span className="block text-[11px] text-[var(--md-on-surface-variant)] truncate">
                  {lang === 'en'
                    ? 'Calmer UI & less battery drain'
                    : lang === 'es'
                      ? 'Menos animaciones y más batería'
                      : 'Menos animações e mais bateria'}
                </span>
              </span>
            </span>
            <span
              className={`text-[11px] font-mono font-bold shrink-0 ${
                feedbackPrefs.reducedMotion ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
              }`}
            >
              {feedbackPrefs.reducedMotion ? t('profile.onM') : t('profile.off')}
            </span>
          </button>
        </div>
      </CollapsibleCard>

      {/* GPS & Local Data Preferences (moved out of Quiz Sound & Haptics) */}
      <CollapsibleCard
        icon={<Compass className="w-4 h-4 text-[var(--md-primary)]" />}
        title={
          lang === 'en'
            ? 'GPS & Local Data'
            : lang === 'es'
              ? 'GPS y Datos Locales'
              : 'GPS e Dados Locais'
        }
        subtitle={
          lang === 'en'
            ? 'Coordinate format, speed units and local resets.'
            : lang === 'es'
              ? 'Formato de coordenadas, velocidad y limpieza local.'
              : 'Formato de coordenadas, unidade de velocidade e limpeza local.'
        }
      >
        <SystemGpsSettingsRow
          lang={lang}
          feedbackPrefs={feedbackPrefs}
          onChangeFeedbackPrefs={onChangeFeedbackPrefs}
        />
      </CollapsibleCard>

      {/* Optional Cloud Profile Sync (owner-only Google Auth) */}
      <CloudSyncCard
        lang={lang}
        user={authUser}
        progress={progress}
        onImportProgress={onImportProgress}
      />

      {/* Backup & Restore Progress (minimizable) */}
      <CollapsibleCard
        icon={<Download className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('profile.backupTitle')}
        subtitle={t('profile.backupSub')}
        bodyClassName="flex flex-col gap-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[var(--md-primary)]" />
            {t('profile.exportBtn')}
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
            {t('profile.importBtn')}
          </button>
        </div>

        {exportedCode && (
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3 flex flex-col gap-2">
            <textarea
              readOnly
              value={exportedCode}
              rows={3}
              aria-label={t('profile.copyCode')}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-2.5 font-mono text-[11px] text-[var(--md-on-surface)] break-all resize-none focus:outline-none focus:ring-1 focus:ring-[var(--md-primary)]"
            />
            <button
              type="button"
              onClick={() => void handleCopyAgain()}
              className="self-end min-h-[36px] px-3.5 rounded-lg bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t('common.copied') : t('profile.copyCode')}
            </button>
          </div>
        )}

        {showImport && (
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3 flex flex-col gap-2">
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={3}
              placeholder={t('profile.importPlaceholder')}
              aria-label={t('profile.importPlaceholder')}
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
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={!importText.trim()}
                onClick={handleImport}
                className="min-h-[36px] px-4 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold disabled:opacity-45 cursor-pointer"
              >
                {t('profile.applyBackup')}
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
      </CollapsibleCard>
    </div>
  );
};

const SystemGpsSettingsRow: React.FC<{
  lang: string;
  feedbackPrefs: FeedbackPrefs;
  onChangeFeedbackPrefs: (next: FeedbackPrefs) => void;
}> = ({ lang, feedbackPrefs, onChangeFeedbackPrefs }) => {
  const [confirmClearGames, setConfirmClearGames] = useState(false);
  const [confirmClearWp, setConfirmClearWp] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [gamesCount, setGamesCount] = useState(() => countMiniGameRecords());
  const [wpCount, setWpCount] = useState(() => loadSavedWaypoints().length);

  const coordFormat: CoordFormatPref = feedbackPrefs.defaultCoordFormat ?? 'wgs84';
  const speedUnit: SpeedUnitPref = feedbackPrefs.speedUnit ?? 'kmh';

  const coordLabel =
    lang === 'en' ? 'GPS format' : lang === 'es' ? 'Formato GPS' : 'Formato GPS';
  const speedLabel =
    lang === 'en' ? 'Speed unit' : lang === 'es' ? 'Velocidad' : 'Velocidade';
  const resetGamesLabel =
    lang === 'en'
      ? `Reset game records (${gamesCount})`
      : lang === 'es'
        ? `Borrar récords (${gamesCount})`
        : `Limpar recordes (${gamesCount})`;
  const resetWpLabel =
    lang === 'en'
      ? `Clear GPS points (${wpCount})`
      : lang === 'es'
        ? `Borrar puntos GPS (${wpCount})`
        : `Limpar pontos GPS (${wpCount})`;

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((p) => (p === msg ? null : p)), 2200);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            <Compass className="w-3.5 h-3.5 text-[var(--md-primary)]" />
            {coordLabel}
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(['wgs84', 'dms', 'utm'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() =>
                  onChangeFeedbackPrefs({ ...feedbackPrefs, defaultCoordFormat: fmt })
                }
                className={`min-h-[30px] rounded-lg text-[10.5px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                  coordFormat === fmt
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            <Zap className="w-3.5 h-3.5 text-[var(--md-primary)]" />
            {speedLabel}
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'kmh', label: 'km/h' },
                { id: 'ms', label: 'm/s' },
                { id: 'knots', label: 'kn' },
              ] as const
            ).map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() =>
                  onChangeFeedbackPrefs({ ...feedbackPrefs, speedUnit: unit.id })
                }
                className={`min-h-[30px] rounded-lg text-[10.5px] font-mono font-bold cursor-pointer transition-colors ${
                  speedUnit === unit.id
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {unit.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {!confirmClearGames ? (
          <button
            type="button"
            disabled={gamesCount === 0}
            onClick={() => setConfirmClearGames(true)}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface-variant)] hover:text-rose-300 hover:border-rose-400/50 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {resetGamesLabel}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                clearAllMiniGameBests();
                setGamesCount(0);
                setConfirmClearGames(false);
                flash(
                  lang === 'en'
                    ? 'Game records cleared.'
                    : lang === 'es'
                      ? 'Récords borrados.'
                      : 'Recordes dos jogos limpos.'
                );
              }}
              className="min-h-[38px] rounded-xl bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearGames(false)}
              className="min-h-[38px] rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] cursor-pointer"
            >
              {lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar'}
            </button>
          </div>
        )}

        {!confirmClearWp ? (
          <button
            type="button"
            disabled={wpCount === 0}
            onClick={() => setConfirmClearWp(true)}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface-variant)] hover:text-rose-300 hover:border-rose-400/50 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {resetWpLabel}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                saveWaypoints([]);
                setWpCount(0);
                setConfirmClearWp(false);
                flash(
                  lang === 'en'
                    ? 'Saved GPS points cleared.'
                    : lang === 'es'
                      ? 'Puntos GPS borrados.'
                      : 'Pontos GPS guardados limpos.'
                );
              }}
              className="min-h-[38px] rounded-xl bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearWp(false)}
              className="min-h-[38px] rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] cursor-pointer"
            >
              {lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar'}
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <p className="text-[11px] font-semibold text-[var(--md-primary)]">{statusMsg}</p>
      )}
    </div>
  );
};

const GlassThemeCard: React.FC<{ lang: string }> = ({ lang }) => {
  const [mode, setMode] = useState<AppThemeMode>(loadThemeMode);

  useEffect(() => subscribeThemeMode(setMode), []);

  const selectMode = (next: AppThemeMode) => {
    setThemeMode(next);
    setMode(next);
  };

  const heading =
    lang === 'en' ? 'Visual theme' : lang === 'es' ? 'Tema visual' : 'Tema visual';
  const subtitle =
    lang === 'en'
      ? '11 tactical glass themes synced across the app.'
      : lang === 'es'
        ? '11 temas tácticos sincronizados en toda la app.'
        : '11 temas táticos sincronizados em toda a aplicação.';
  const sniperLabel = 'Última Razão';
  const classicLabel =
    lang === 'en' ? 'Classic' : lang === 'es' ? 'Clásico' : 'Clássico';
  const darkGlassLabel =
    lang === 'en' ? 'Dark Glass' : lang === 'es' ? 'Glass Oscuro' : 'Glass Escuro';
  const skullLabel =
    lang === 'en' ? 'Skull Ops' : lang === 'es' ? 'Calavera' : 'Caveira';
  const newYearLabel =
    lang === 'en' ? 'New Year' : lang === 'es' ? 'Año Nuevo' : 'Fim de Ano';
  const camoLabel =
    lang === 'en' ? 'Woodland' : lang === 'es' ? 'Bosque' : 'Camuflado';
  const desertLabel =
    lang === 'en' ? 'Desert' : lang === 'es' ? 'Desierto' : 'Deserto';
  const nightOpsLabel =
    lang === 'en' ? 'Night Ops' : lang === 'es' ? 'Nocturno GOE' : 'Noite GOE';
  const navalLabel =
    lang === 'en' ? 'Maritime' : lang === 'es' ? 'Naval' : 'Naval';
  const arcticLabel =
    lang === 'en' ? 'Arctic' : lang === 'es' ? 'Ártico' : 'Ártico';
  const badgeLabel =
    mode === 'sniper'
      ? `${sniperLabel} ★`
      : mode === 'newyear'
        ? newYearLabel
        : mode === 'skull'
          ? skullLabel
          : mode === 'camo'
            ? camoLabel
            : mode === 'desert'
              ? desertLabel
              : mode === 'nightops'
                ? nightOpsLabel
                : mode === 'naval'
                  ? navalLabel
                  : mode === 'arctic'
                    ? arcticLabel
                    : mode === 'dark-glass'
                      ? darkGlassLabel
                      : mode === 'glass'
                        ? 'Glass'
                        : classicLabel;

  const buttons: { id: AppThemeMode; label: string; icon?: React.ReactNode }[] = [
    { id: 'sniper', label: `${sniperLabel}`, icon: <Target className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'glass', label: 'Glass', icon: <Sparkles className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'dark-glass', label: darkGlassLabel, icon: <Moon className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'skull', label: skullLabel, icon: <Skull className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'newyear', label: newYearLabel, icon: <PartyPopper className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'camo', label: camoLabel, icon: <Trees className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'desert', label: desertLabel, icon: <Mountain className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'nightops', label: nightOpsLabel, icon: <Crosshair className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'naval', label: navalLabel, icon: <Anchor className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'arctic', label: arcticLabel, icon: <Snowflake className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'classic', label: classicLabel },
  ];

  return (
    <section
      aria-label={heading}
      className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] flex items-center justify-center shrink-0 mt-0.5">
          {mode === 'sniper' ? (
            <Target className="w-4 h-4 text-[#E8C66A]" />
          ) : mode === 'newyear' ? (
            <PartyPopper className="w-4 h-4 text-[#D89A1C]" />
          ) : mode === 'skull' ? (
            <Skull className="w-4 h-4 text-[#EF6444]" />
          ) : mode === 'camo' ? (
            <Trees className="w-4 h-4 text-[#6D9B52]" />
          ) : mode === 'desert' ? (
            <Mountain className="w-4 h-4 text-[#B5894A]" />
          ) : mode === 'nightops' ? (
            <Crosshair className="w-4 h-4 text-[#34A879]" />
          ) : mode === 'naval' ? (
            <Anchor className="w-4 h-4 text-[#499EB8]" />
          ) : mode === 'arctic' ? (
            <Snowflake className="w-4 h-4 text-[#69A4D4]" />
          ) : (
            <Sparkles className="w-4 h-4 text-[var(--md-primary)]" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-bold text-[var(--md-on-surface)] leading-snug">
              {heading}
            </h3>
            <span className="font-mono text-[10px] font-bold uppercase text-[var(--md-primary)]">
              · {badgeLabel}
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-snug">
            {subtitle}
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label={heading}
        className="grid grid-cols-2 sm:grid-cols-4 p-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] gap-1"
      >
        {buttons.map((btn) => {
          const active = mode === btn.id;
          const isFeatured = btn.id === 'sniper';
          return (
            <button
              key={btn.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectMode(btn.id)}
              className={`tap-snappy min-h-[38px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                isFeatured ? 'col-span-2' : ''
              } ${
                active
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-sm'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]/60'
              }`}
            >
              {btn.icon}
              <span>{btn.label}</span>
              {isFeatured && <span className="text-[10px] opacity-85">★</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
};

const CloudSyncCard: React.FC<{
  lang: string;
  user: User | null;
  progress: UserProgress;
  onImportProgress: (next: UserProgress) => void;
}> = ({ lang, user, progress, onImportProgress }) => {
  const [busy, setBusy] = useState<'signin' | 'save' | 'load' | 'signout' | null>(null);
  const [lastSyncMs, setLastSyncMs] = useState<number | null>(() => readLastCloudSyncMs());
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const copy = {
    title:
      lang === 'en'
        ? 'Cloud Sync (Optional)'
        : lang === 'es'
          ? 'Sincronización en la nube (Opcional)'
          : 'Sincronização na Nuvem (Opcional)',
    sub:
      lang === 'en'
        ? 'Save favorites, streak and records across devices with Google.'
        : lang === 'es'
          ? 'Guarda favoritos, racha y récords en varios dispositivos con Google.'
          : 'Guarda favoritos, sequência e recordes entre dispositivos (conta Google).',
    signInBtn:
      lang === 'en'
        ? 'Sign in with Google'
        : lang === 'es'
          ? 'Iniciar sesión con Google'
          : 'Entrar com Google',
    saveBtn:
      lang === 'en'
        ? 'Save to cloud'
        : lang === 'es'
          ? 'Guardar en la nube'
          : 'Guardar na nuvem',
    loadBtn:
      lang === 'en'
        ? 'Restore & merge'
        : lang === 'es'
          ? 'Cargar y combinar'
          : 'Carregar e fundir',
    signOutBtn:
      lang === 'en' ? 'Sign out' : lang === 'es' ? 'Cerrar sesión' : 'Terminar sessão',
    signedIn:
      lang === 'en'
        ? 'Private cloud backup ready (no email is shared publicly).'
        : lang === 'es'
          ? 'Copia privada lista (tu correo no se expone públicamente).'
          : 'Cópia privada pronta (sem expor email publicamente).',
    savedOk:
      lang === 'en'
        ? 'Progress saved to your private cloud account!'
        : lang === 'es'
          ? '¡Progreso guardado en tu cuenta privada!'
          : 'Progresso guardado na tua nuvem privada!',
    loadedOk: (n: number) =>
      lang === 'en'
        ? `Cloud progress merged (${n} mini-game records updated).`
        : lang === 'es'
          ? `Progreso combinado (${n} récords de minijuegos actualizados).`
          : `Progresso fundido com sucesso (${n} recordes arcade atualizados).`,
    emptyCloud:
      lang === 'en'
        ? 'No cloud backup found yet — tap Save first.'
        : lang === 'es'
          ? 'Aún no hay copia en la nube — guarda primero.'
          : 'Ainda não existe cópia na nuvem — toca em Guardar primeiro.',
    errGeneric:
      lang === 'en'
        ? 'Could not sync right now. Check connection and try again.'
        : lang === 'es'
          ? 'No se pudo sincronizar ahora.'
          : 'Não foi possível sincronizar agora. Verifica a ligação.',
    lastSyncLabel:
      lang === 'en' ? 'Last sync:' : lang === 'es' ? 'Última sinc.:' : 'Última sincronização:',
  };

  const handleSignIn = async () => {
    setBusy('signin');
    setMsg(null);
    try {
      await signInPollAdmin();
    } catch {
      setMsg({ tone: 'err', text: copy.errGeneric });
    } finally {
      setBusy(null);
    }
  };

  const handleSave = async () => {
    setBusy('save');
    setMsg(null);
    try {
      const ts = await saveProfileToCloud(progress);
      setLastSyncMs(ts);
      setMsg({ tone: 'ok', text: copy.savedOk });
    } catch {
      setMsg({ tone: 'err', text: copy.errGeneric });
    } finally {
      setBusy(null);
    }
  };

  const handleLoad = async () => {
    setBusy('load');
    setMsg(null);
    try {
      const cloud = await loadProfileFromCloud();
      if (!cloud) {
        setMsg({ tone: 'err', text: copy.emptyCloud });
        return;
      }
      const { merged, gamesUpdated } = mergeCloudProfile(progress, cloud);
      onImportProgress(merged);
      if (cloud.updatedAtMs) setLastSyncMs(cloud.updatedAtMs);
      setMsg({ tone: 'ok', text: copy.loadedOk(gamesUpdated) });
    } catch {
      setMsg({ tone: 'err', text: copy.errGeneric });
    } finally {
      setBusy(null);
    }
  };

  const handleSignOut = async () => {
    setBusy('signout');
    setMsg(null);
    try {
      await signOutPollAdmin();
    } finally {
      setBusy(null);
    }
  };

  const formattedLast =
    lastSyncMs !== null
      ? new Date(lastSyncMs).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'pt-PT', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : null;

  return (
    <CollapsibleCard
      icon={<Cloud className="w-4 h-4 text-[var(--md-primary)]" />}
      title={copy.title}
      subtitle={copy.sub}
      badge={
        user ? (
          <span className="text-[10px] font-mono font-bold text-emerald-300">OK</span>
        ) : undefined
      }
      bodyClassName="flex flex-col gap-3"
    >
      {!user ? (
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void handleSignIn()}
          className="tap-snappy min-h-[42px] px-4 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border border-[var(--md-primary)]/45 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {busy === 'signin' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Cloud className="w-3.5 h-3.5" />
          )}
          <span>{copy.signInBtn}</span>
        </button>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--md-on-surface-variant)]">
            <span>{copy.signedIn}</span>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 font-semibold cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3 h-3" />
              {copy.signOutBtn}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleSave()}
              className="tap-snappy min-h-[42px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {busy === 'save' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5" />
              )}
              <span>{copy.saveBtn}</span>
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleLoad()}
              className="tap-snappy min-h-[42px] px-4 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {busy === 'load' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudDownload className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              )}
              <span>{copy.loadBtn}</span>
            </button>
          </div>
          {formattedLast && (
            <p className="text-[10.5px] font-mono text-[var(--md-on-surface-variant)] tabular-nums">
              {copy.lastSyncLabel} {formattedLast}
            </p>
          )}
        </>
      )}

      {msg && (
        <p
          className={`text-xs font-medium ${
            msg.tone === 'ok' ? 'text-emerald-300' : 'text-[var(--md-error)]'
          }`}
        >
          {msg.text}
        </p>
      )}
    </CollapsibleCard>
  );
};


