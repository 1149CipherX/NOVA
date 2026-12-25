import { BatteryCharging, BellRing, BookOpen, Compass, Cpu, Eye, FlaskConical, Gamepad2, Globe2, Hand, HardDrive, Heart, Layers, Lock, Music2, Pencil, Pin, Plus, RotateCcw, ScrollText, ShieldCheck, Sigma, Sliders, Sparkles, Smartphone, Terminal, Timer, Volume2, VolumeX, Zap, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { applySettings, capturePreRestoreSnapshot, DEFAULT_EXPERIMENTAL, getSettings, restoreExactSnapshot, type ExperimentalPrefs, type NovaSettings, type PreRestoreSnapshot } from '@/lib/storage';
import { detectAndroidCapabilities } from '@/lib/androidBridge';
import { getStoragePersistenceInfo, loadManualCheckpointFromIdb, requestPersistentStorage, saveManualCheckpointToIdb, type StoragePersistenceInfo } from '@/lib/idbDatasets';
import { getBatterySaverStatus, getReminders, simulateBatteryEvent, type Reminder } from '@/lib/reminders';
import { getAdaptiveActiveHours } from '@/lib/usageTracker';
import { isBrownNoisePlaying, playChime, stopBrownNoise, toast, toggleBrownNoise } from '@/lib/utils';
import { Accordion, Btn, Chip, Toggle } from '@/components/ui';
import { useBrand } from '@/lib/brand';

export interface SettingsExperimentsSectionProps {
  defaultOpen: boolean;
  exp: ExperimentalPrefs;
  updateExp: (patch: Partial<ExperimentalPrefs>) => void;
  persistInfo: StoragePersistenceInfo;
  setPersistInfo: (v: StoragePersistenceInfo) => void;
  checkpoint: PreRestoreSnapshot | null;
  setCheckpoint: (v: PreRestoreSnapshot | null) => void;
  setSettingsState: (v: NovaSettings) => void;
  setReminders: (v: Reminder[]) => void;
}

export function SettingsExperimentsSection({
  defaultOpen,
  exp,
  updateExp,
  persistInfo,
  setPersistInfo,
  checkpoint,
  setCheckpoint,
  setSettingsState,
  setReminders,
}: SettingsExperimentsSectionProps) {
  const b = useBrand();
  const [saverStatus, setSaverStatus] = useState(getBatterySaverStatus);
  const [brownPlaying, setBrownPlaying] = useState(isBrownNoisePlaying);
  const caps = detectAndroidCapabilities();
  useEffect(() => {
    const sync = () => setSaverStatus(getBatterySaverStatus());
    const syncNoise = () => setBrownPlaying(isBrownNoisePlaying());
    window.addEventListener('nova:battery-saver', sync);
    window.addEventListener('nova:settings', sync);
    window.addEventListener('nova:brown-noise', syncNoise);
    return () => {
      window.removeEventListener('nova:battery-saver', sync);
      window.removeEventListener('nova:settings', sync);
      window.removeEventListener('nova:brown-noise', syncNoise);
    };
  }, []);
  return (
    <Accordion
      title={
        <span className="flex items-center gap-1.5">
          <FlaskConical size={13} className="text-[var(--accent-2)]" /> Experimental Lab <Chip tone="accent">v11.50</Chip>
        </span>
      }
      defaultOpen={defaultOpen}
    >
      <p className="mb-2.5 text-[10px] leading-relaxed text-[var(--muted)]">
        Opt-in experimental workflow upgrades &amp; Android app integrations. All 47 toggles run locally with zero network overhead.
      </p>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block text-[11.5px] font-semibold">Swipe left ↔ right navigation</span>
            <span className="text-[9.5px] text-[var(--muted)]">Swipe tabs horizontally or swipe right to go back cleanly</span>
          </div>
          <Toggle checked={exp.swipeNav} onChange={v => updateExp({ swipeNav: v })} label="Swipe left or right navigation" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="block text-[11.5px] font-semibold">Directional slide transitions</span>
            <span className="text-[9.5px] text-[var(--muted)]">Slide left-to-right / right-to-left between screens</span>
          </div>
          <Toggle checked={exp.slideTransitions} onChange={v => updateExp({ slideTransitions: v })} label="Directional slide transitions" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="block text-[11.5px] font-semibold">Screen Wake Lock in Study &amp; Exam</span>
            <span className="text-[9.5px] text-[var(--muted)]">
              {caps.hasKeepAwake
                ? 'APK KeepAwake ready — keeps screen awake during active revision'
                : caps.supportsWakeLock
                  ? 'Supported — keeps screen awake during active revision'
                  : 'Unsupported on this device'}
            </span>
          </div>
          <Toggle checked={exp.studyWakeLock} onChange={v => updateExp({ studyWakeLock: v })} label="Screen Wake Lock during study" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="block text-[11.5px] font-semibold">Weak-Topic Smart Radar (Home)</span>
            <span className="text-[9.5px] text-[var(--muted)]">Highlights weak subjects/mistakes locally from exam results</span>
          </div>
          <Toggle checked={exp.smartWeakRadar} onChange={v => updateExp({ smartWeakRadar: v })} label="Weak-Topic Smart Radar" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="block text-[11.5px] font-semibold">Auto Persistent Storage Lock</span>
            <span className="text-[9.5px] text-[var(--muted)]">Requests OS eviction protection for IndexedDB datasets on boot</span>
          </div>
          <Toggle checked={exp.autoPersistStorage} onChange={v => updateExp({ autoPersistStorage: v })} label="Auto Persistent Storage Lock" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Cpu size={12} className="text-[var(--accent-2)]" /> Android Low-Power Lite Rendering</span>
            <span className="text-[9.5px] text-[var(--muted)]">Disables decorative blur glows &amp; heavy shadows for budget Android devices</span>
          </div>
          <Toggle checked={!!exp.lowPowerMode} onChange={v => updateExp({ lowPowerMode: v })} label="Android Low-Power Lite Mode" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sparkles size={12} className="text-[var(--accent-2)]" /> Adaptive Time-History Suggestions</span>
            <span className="text-[9.5px] text-[var(--muted)]">Tracks where you spend the most time and prioritizes related modules on Home</span>
          </div>
          <Toggle checked={!!exp.adaptiveHomeFeed} onChange={v => updateExp({ adaptiveHomeFeed: v })} label="Adaptive Time-History Suggestions" />
        </div>
        <div className="space-y-1.5 border-t border-white/[.06] pt-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                <BatteryCharging size={12} className="text-[var(--accent-2)]" /> Battery-Aware Auto Saver (≤26%)
                <Chip tone={saverStatus.active ? 'ok' : 'muted'}>{saverStatus.active ? 'Saver ON' : 'Standby'}</Chip>
              </span>
              <span className="text-[9.5px] text-[var(--muted)]">Automatically reduces animations, disables visual blurs &amp; slows background timers when phone battery drops low</span>
            </div>
            <Toggle checked={exp.batteryAwareLite !== false} onChange={v => updateExp({ batteryAwareLite: v })} label="Battery-Aware Auto Saver" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn small variant="soft" onClick={() => { simulateBatteryEvent(22, false); setSaverStatus(getBatterySaverStatus()); }}>Test 22% Saver</Btn>
            {saverStatus.auto && <Btn small onClick={() => { simulateBatteryEvent(85, true); setSaverStatus(getBatterySaverStatus()); }}>Plug Charger</Btn>}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><BookOpen size={12} className="text-[var(--accent-2)]" /> Focus Reading Ruler</span>
            <span className="text-[9.5px] text-[var(--muted)]">Displays a translucent pointer-following reading guide line over dense notes</span>
          </div>
          <Toggle checked={!!exp.readingRuler} onChange={v => updateExp({ readingRuler: v })} label="Focus Reading Ruler" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Eye size={12} className="text-[var(--accent-2)]" /> Zen Study Chrome</span>
            <span className="text-[9.5px] text-[var(--muted)]">Hides header XP badge &amp; chrome clutter for distraction-free revision</span>
          </div>
          <Toggle checked={!!exp.zenStudyChrome} onChange={v => updateExp({ zenStudyChrome: v })} label="Zen Study Chrome" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><BookOpen size={12} className="text-[var(--accent-2)]" /> Dyslexia / Clarity Reading Spacing</span>
            <span className="text-[9.5px] text-[var(--muted)]">Adds extra letter, word &amp; line spacing across notes and questions</span>
          </div>
          <Toggle checked={!!exp.dyslexiaFont} onChange={v => updateExp({ dyslexiaFont: v })} label="Dyslexia Clarity Spacing" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sliders size={12} className="text-[var(--accent-2)]" /> Ultra-Compact Card Density</span>
            <span className="text-[9.5px] text-[var(--muted)]">Tightens card padding &amp; gaps so more lists fit on compact phone screens</span>
          </div>
          <Toggle checked={!!exp.compactCards} onChange={v => updateExp({ compactCards: v })} label="Ultra-Compact Card Density" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><FlaskConical size={12} className="text-[var(--accent-2)]" /> Header Exam Countdown Pill</span>
            <span className="text-[9.5px] text-[var(--muted)]">Shows days-to-boards pill in top header bar for 1-tap Exam Prep jump</span>
          </div>
          <Toggle checked={exp.showExamCountdownPill !== false} onChange={v => updateExp({ showExamCountdownPill: v })} label="Header Exam Countdown Pill" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Plus size={12} className="text-[var(--accent-2)]" /> Floating Quick-Action Dock</span>
            <span className="text-[9.5px] text-[var(--muted)]">Corner shortcut buttons for 1-tap Quick Note &amp; smooth Back-to-Top scroll</span>
          </div>
          <Toggle checked={!!exp.showFloatingFab} onChange={v => updateExp({ showFloatingFab: v })} label="Floating Quick-Action Dock" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><VolumeX size={12} className="text-[var(--accent-2)]" /> Quiet Study Alerts (DND)</span>
            <span className="text-[9.5px] text-[var(--muted)]">Silences soft XP/celebration popups during Exam Hall, Subjects &amp; Review</span>
          </div>
          <Toggle checked={!!exp.quietStudyAlerts} onChange={v => updateExp({ quietStudyAlerts: v })} label="Quiet Study Alerts" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><ShieldCheck size={12} className="text-[var(--ok)]" /> Auto Streak Shield Protection</span>
            <span className="text-[9.5px] text-[var(--muted)]">Automatically freezes 1 missed day per week so healthy streaks survive busy days</span>
          </div>
          <Toggle checked={exp.streakShield !== false} onChange={v => updateExp({ streakShield: v })} label="Auto Streak Shield Protection" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><BellRing size={12} className="text-[var(--accent-2)]" /> Adaptive Notification Send-Time Learning</span>
            <span className="text-[9.5px] text-[var(--muted)]">
              Learns your peak active hours ({getAdaptiveActiveHours(2).map(x => x.label).join(', ') || 'collecting study rhythm'})
            </span>
          </div>
          <Toggle checked={exp.adaptiveTiming !== false} onChange={v => updateExp({ adaptiveTiming: v })} label="Adaptive Notification Timing" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Zap size={12} className="text-[var(--warn)]" /> Live {b('NOVA Engine')} &ldquo;Beat Me&rdquo; Challenges</span>
            <span className="text-[9.5px] text-[var(--muted)]">Personal-best Speed Math, Python, Chess &amp; Quick Quiz duels on Home</span>
          </div>
          <Toggle checked={exp.novaChallenges !== false} onChange={v => updateExp({ novaChallenges: v })} label={b('Live NOVA Engine Challenges')} />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sparkles size={12} className="text-[var(--accent)]" /> Vibrant Category Color Badges</span>
            <span className="text-[9.5px] text-[var(--muted)]">Adds color-coded subject &amp; group icon chips for faster visual scanning</span>
          </div>
          <Toggle checked={exp.vibrantCategoryColors !== false} onChange={v => updateExp({ vibrantCategoryColors: v })} label="Vibrant Category Color Badges" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Hand size={12} className="text-[var(--accent-2)]" /> Comfort Touch Targets</span>
            <span className="text-[9.5px] text-[var(--muted)]">Enlarges minimum button &amp; input heights for crisp thumb tapping</span>
          </div>
          <Toggle checked={!!exp.largeTouchTargets} onChange={v => updateExp({ largeTouchTargets: v })} label="Comfort Touch Targets" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Eye size={12} className="text-[var(--accent)]" /> Auto-Dim Navigation Chrome</span>
            <span className="text-[9.5px] text-[var(--muted)]">Fades bottom navigation bar gently until hovered or focused while studying</span>
          </div>
          <Toggle checked={!!exp.focusDimInactive} onChange={v => updateExp({ focusDimInactive: v })} label="Auto-Dim Navigation Chrome" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
          <div>
            <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Compass size={12} className="text-[var(--accent-2)]" /> Daily Course Spotlight Loop</span>
            <span className="text-[9.5px] text-[var(--muted)]">Surfaces an interactive Continue-Learning course sprint &amp; explorer card on Home</span>
          </div>
          <Toggle checked={exp.smartDailyCourseNudge !== false} onChange={v => updateExp({ smartDailyCourseNudge: v })} label="Daily Course Spotlight Loop" />
        </div>
        <div className="space-y-1.5 border-t border-white/[.06] pt-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Volume2 size={12} className="text-[var(--accent-2)]" /> Offline WebAudio Victory Chimes</span>
              <span className="text-[9.5px] text-[var(--muted)]">Plays gentle synthesized audio chimes on puzzle solves &amp; checkpoint clears</span>
            </div>
            <Toggle checked={!!exp.soundFx} onChange={v => { updateExp({ soundFx: v }); if (v) playChime('win', true); }} label="Offline WebAudio Victory Chimes" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Lock size={12} className="text-[var(--accent-2)]" /> Privacy Screen Guard (APK Screenshot Block)</span>
              <span className="text-[9.5px] text-[var(--muted)]">
                {caps.hasPrivacyScreen ? 'APK FLAG_SECURE active — blocks screenshots & Recents thumbnail' : 'Engages native Android PrivacyScreen automatically when wrapped as APK'}
              </span>
            </div>
            <Toggle checked={!!exp.privacyScreenGuard} onChange={v => updateExp({ privacyScreenGuard: v })} label="Privacy Screen Guard" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Layers size={12} className="text-[var(--accent-2)]" /> Auto Mistake → Flashcard SRS Sync</span>
              <span className="text-[9.5px] text-[var(--muted)]">Automatically saves every wrong MCQ question + explanation directly to Revision Cards</span>
            </div>
            <Toggle checked={!!exp.autoQueueWrongMcqs} onChange={v => updateExp({ autoQueueWrongMcqs: v })} label="Auto Mistake Flashcard Sync" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Pencil size={12} className="text-[var(--accent-2)]" /> Floating Rough-Work Sketchpad</span>
              <span className="text-[9.5px] text-[var(--muted)]">Adds a 1-tap touch canvas &amp; formula scratchpad over Subjects, Formula Vault, Labs &amp; Exams</span>
            </div>
            <Toggle checked={!!exp.studyScratchpad} onChange={v => updateExp({ studyScratchpad: v })} label="Floating Rough-Work Sketchpad" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Volume2 size={12} className="text-[var(--accent-2)]" /> Offline Brown Focus Noise <Chip tone={brownPlaying ? 'ok' : 'muted'}>{brownPlaying ? 'Playing' : 'Off'}</Chip></span>
              <span className="text-[9.5px] text-[var(--muted)]">Synthesizes calming WebAudio brown noise locally with zero audio files or network use</span>
            </div>
            <Toggle checked={!!exp.focusAmbientNoise} onChange={v => { updateExp({ focusAmbientNoise: v }); if (!v) stopBrownNoise(); }} label="Offline Brown Focus Noise" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Timer size={12} className="text-[var(--accent-2)]" /> 20-20-20 Eye &amp; Posture Micro-Break</span>
              <span className="text-[9.5px] text-[var(--muted)]">Gentle 25-minute eye-rest reminder while revising in Study, Formula Vault, Labs &amp; Exam Hall</span>
            </div>
            <Toggle checked={!!exp.pomodoroMicroBreak} onChange={v => updateExp({ pomodoroMicroBreak: v })} label="20-20-20 Eye and Posture Break Reminder" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Music2 size={12} className="text-[var(--accent-2)]" /> {b('NOVA Music')} Home &amp; Full Now Playing</span>
              <span className="text-[9.5px] text-[var(--muted)]">Shows YouTube Music-style quick shelves (Songs, Movies, Liked) and the full-screen Now Playing sheet</span>
            </div>
            <Toggle checked={exp.musicImmersivePlayer !== false} onChange={v => updateExp({ musicImmersivePlayer: v })} label={b('NOVA Music Home and Full Now Playing')} />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Layers size={12} className="text-[var(--accent-2)]" /> Up Next Queue Shelf</span>
              <span className="text-[9.5px] text-[var(--muted)]">Lists the upcoming tracks inside the full Now Playing player for one-tap jumping</span>
            </div>
            <Toggle checked={exp.musicQueueShelf !== false} onChange={v => updateExp({ musicQueueShelf: v })} label="Up Next Queue Shelf" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Heart size={12} className="text-[#f43f5e]" /> Artwork Ambient Glow &amp; Equaliser</span>
              <span className="text-[9.5px] text-[var(--muted)]">Animated equaliser bars and slowly rotating album glow while music plays</span>
            </div>
            <Toggle checked={exp.musicArtworkGlow !== false} onChange={v => updateExp({ musicArtworkGlow: v })} label="Artwork Ambient Glow and Equaliser" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sigma size={12} className="text-[var(--accent-2)]" /> Trig Derivative Sign Colours</span>
              <span className="text-[9.5px] text-[var(--muted)]">Green = positive derivative, rose = negative (cos, cot, csc) on the Formula Vault infographic</span>
            </div>
            <Toggle checked={exp.formulaSignColors !== false} onChange={v => updateExp({ formulaSignColors: v })} label="Trig Derivative Sign Colours" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><ZoomIn size={12} className="text-[var(--accent-2)]" /> Zoom Visual Formula Infographics</span>
              <span className="text-[9.5px] text-[var(--muted)]">Adds a 1-tap Enlarge / Fit toggle on the trig derivative graph for small phone screens</span>
            </div>
            <Toggle checked={exp.studyVisualZoom !== false} onChange={v => updateExp({ studyVisualZoom: v })} label="Zoom Visual Formula Infographics" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Pin size={12} className="text-[var(--accent-2)]" /> Pinned Transport Deck</span>
              <span className="text-[9.5px] text-[var(--muted)]">Keeps play/pause, seek and skip controls pinned below the header while you scroll the playlist</span>
            </div>
            <Toggle checked={exp.stickyPlayerDeck !== false} onChange={v => updateExp({ stickyPlayerDeck: v })} label="Pinned Transport Deck" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Gamepad2 size={12} className="text-[var(--accent-2)]" /> Arcade Neon Glow</span>
              <span className="text-[9.5px] text-[var(--muted)]">Animated neon sheen, spotlight sweep and glow edges across Arcade tiles and arenas</span>
            </div>
            <Toggle checked={exp.arcadeNeonGlow !== false} onChange={v => updateExp({ arcadeNeonGlow: v })} label="Arcade Neon Glow" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Globe2 size={12} className="text-[var(--accent-2)]" /> Prefetch World Desk on Launch</span>
              <span className="text-[9.5px] text-[var(--muted)]">Warms live news, weather and Wikipedia cards quietly in the background as {b('NOVA')} opens</span>
            </div>
            <Toggle checked={exp.worldDeskAutoload !== false} onChange={v => updateExp({ worldDeskAutoload: v })} label="Prefetch World Desk on Launch" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Globe2 size={12} className="text-[var(--accent-2)]" /> Prefetch Live Earth Telemetry</span>
              <span className="text-[9.5px] text-[var(--muted)]">Preloads live USGS seismic feed &amp; ISS orbit position right as {b('NOVA')} starts</span>
            </div>
            <Toggle checked={exp.liveEarthAutoload !== false} onChange={v => updateExp({ liveEarthAutoload: v })} label="Prefetch Live Earth Telemetry" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sparkles size={12} className="text-[var(--accent-2)]" /> Tarjuma Memory Trick Graphs</span>
              <span className="text-[9.5px] text-[var(--muted)]">Interactive Surah anchor-chain maps &amp; Makki/Madani memory visuals inside Tarjuma-tul-Quran</span>
            </div>
            <Toggle checked={exp.tarjumaMemoryGraphs !== false} onChange={v => updateExp({ tarjumaMemoryGraphs: v })} label="Tarjuma Memory Trick Graphs" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Terminal size={12} className="text-[var(--accent-2)]" /> Python Exercise Inbox</span>
              <span className="text-[9.5px] text-[var(--muted)]">Lets you paste or upload your own Python exercises and run them beside the built-in 40</span>
            </div>
            <Toggle checked={exp.pythonInbox !== false} onChange={v => updateExp({ pythonInbox: v })} label="Python Exercise Inbox" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sliders size={12} className="text-[var(--accent-2)]" /> Chess Position Lab</span>
              <span className="text-[9.5px] text-[var(--muted)]">Load any FEN or PGN position from text or a file and play it against the engine</span>
            </div>
            <Toggle checked={exp.chessPositionLab !== false} onChange={v => updateExp({ chessPositionLab: v })} label="Chess Position Lab" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><HardDrive size={12} className="text-[var(--accent-2)]" /> Big Storage Mode</span>
              <span className="text-[9.5px] text-[var(--muted)]">Offloads media, stats and history into IndexedDB so the 5 MB localStorage cap never fills</span>
            </div>
            <Toggle checked={exp.bigStorageMode !== false} onChange={v => updateExp({ bigStorageMode: v })} label="Big Storage Mode" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><ScrollText size={12} className="text-[var(--accent-2)]" /> Book Summary Bullets</span>
              <span className="text-[9.5px] text-[var(--muted)]">Shows every book summary as scannable bullet points instead of a wall of text</span>
            </div>
            <Toggle checked={exp.booksSummaryPoints !== false} onChange={v => updateExp({ booksSummaryPoints: v })} label="Book Summary Bullets" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Compass size={12} className="text-[var(--accent-2)]" /> Full Country Atlas</span>
              <span className="text-[9.5px] text-[var(--muted)]">Adds the complete 195-country atlas tab with capitals, continents and flags</span>
            </div>
            <Toggle checked={exp.countryAtlasFull !== false} onChange={v => updateExp({ countryAtlasFull: v })} label="Full Country Atlas" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sparkles size={12} className="text-[var(--accent-2)]" /> {b('NOVA Mascot Companion')}</span>
              <span className="text-[9.5px] text-[var(--muted)]">Living mascot face that reacts to your streak, time of day, battery, rewards &amp; learned rhythm</span>
            </div>
            <Toggle checked={exp.novaMascot !== false} onChange={v => updateExp({ novaMascot: v })} label={b('NOVA Mascot Companion')} />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><ShieldCheck size={12} className="text-[var(--accent-2)]" /> Proactive Streak Rescue (Repair Tokens)</span>
              <span className="text-[9.5px] text-[var(--muted)]">Earns a banked Repair Token every 7 streak days and auto-saves a missed day when the weekly shield is cooling down</span>
            </div>
            <Toggle checked={exp.streakRescue !== false} onChange={v => updateExp({ streakRescue: v })} label="Proactive Streak Rescue" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Compass size={12} className="text-[var(--accent-2)]" /> Daily Discovery Missions</span>
              <span className="text-[9.5px] text-[var(--muted)]">Suggests one unexplored section daily (+15 XP) so you use every part of {b('NOVA')}</span>
            </div>
            <Toggle checked={exp.discoveryMissions !== false} onChange={v => updateExp({ discoveryMissions: v })} label="Daily Discovery Missions" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Volume2 size={12} className="text-[var(--accent-2)]" /> Sound Effects &amp; Micro-Chimes</span>
              <span className="text-[9.5px] text-[var(--muted)]">Synthesized tactile sounds across navigation, quizzes, Ludo dice/captures &amp; unlocks</span>
            </div>
            <Toggle checked={exp.soundAcrossApp !== false} onChange={v => updateExp({ soundAcrossApp: v })} label="Sound effects across app" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Music2 size={12} className="text-[var(--accent-2)]" /> Auto-Resume Media Where You Left Off</span>
              <span className="text-[9.5px] text-[var(--muted)]">Resumes active tracks on launch &amp; keeps playback alive when opening links</span>
            </div>
            <Toggle checked={exp.autoResumeMedia !== false} onChange={v => updateExp({ autoResumeMedia: v })} label="Auto resume media on launch" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Sparkles size={12} className="text-[var(--accent-2)]" /> Seasonal &amp; Day Celebrations</span>
              <span className="text-[9.5px] text-[var(--muted)]">Celebratory Home banner &amp; confetti on Christmas, Independence Day, Iqbal Day &amp; more</span>
            </div>
            <Toggle checked={exp.celebrationBanner !== false} onChange={v => updateExp({ celebrationBanner: v })} label="Seasonal celebration banners" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Layers size={12} className="text-[var(--accent-2)]" /> Enhanced Morphism Depth</span>
              <span className="text-[9.5px] text-[var(--muted)]">Enables liquid glass blur, neumorphic shadows &amp; claymorphism surfaces</span>
            </div>
            <Toggle checked={exp.morphismDepth !== false} onChange={v => updateExp({ morphismDepth: v })} label="Enhanced morphism depth" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Terminal size={12} className="text-[var(--accent-2)]" /> Power Developer &amp; Permission Tools</span>
              <span className="text-[9.5px] text-[var(--muted)]">Enables cmd app-travel terminal, device sensor lab &amp; power studio helpers</span>
            </div>
            <Toggle checked={exp.powerDeveloperTools !== false} onChange={v => updateExp({ powerDeveloperTools: v })} label="Power developer tools" />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/[.06] pt-2">
            <div>
              <span className="flex items-center gap-1 text-[11.5px] font-semibold"><Smartphone size={12} className="text-[var(--accent-2)]" /> Sync Android Status Bar with Theme</span>
              <span className="text-[9.5px] text-[var(--muted)]">Matches APK system status bar color &amp; light/dark icon contrast to your palette</span>
            </div>
            <Toggle checked={exp.nativeStatusBarSync !== false} onChange={v => updateExp({ nativeStatusBarSync: v })} label="Sync Android Status Bar with Theme" />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Btn small variant="soft" onClick={() => playChime('win', true)}>Test Chime</Btn>
            <Btn small variant={brownPlaying ? 'grad' : 'soft'} onClick={() => setBrownPlaying(toggleBrownNoise())}>{brownPlaying ? 'Stop Noise' : 'Test Brown Noise'}</Btn>
            <Btn small onClick={() => { stopBrownNoise(); updateExp(DEFAULT_EXPERIMENTAL); toast('Experimental Lab reset to recommended defaults'); }}>
              <RotateCcw size={11} /> Reset Defaults
            </Btn>
          </div>
        </div>
      </div>
      <div className="bento mt-3 p-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-[10.5px] font-bold text-[var(--accent-2)]"><HardDrive size={12} /> Local Device Checkpoint (IndexedDB)</span>
          <Chip tone={persistInfo.persisted ? 'ok' : 'warn'}>{persistInfo.persisted ? 'Storage Locked' : persistInfo.supported ? 'Standard' : 'Limited'}</Chip>
        </div>
        <p className="text-[9.5px] text-[var(--muted)]">
          {checkpoint
            ? `Saved: ${new Date(checkpoint.meta.createdAt).toLocaleString()} · ${checkpoint.meta.keyCount} keys`
            : 'Save an instant offline checkpoint inside IndexedDB before testing changes.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Btn small variant="grad" onClick={async () => {
            try {
              const snap = await capturePreRestoreSnapshot('Manual device checkpoint', false);
              const ok = await saveManualCheckpointToIdb(snap);
              setCheckpoint(ok ? await loadManualCheckpointFromIdb() : null);
              toast(ok ? 'Checkpoint saved in IndexedDB' : 'Checkpoint could not be stored in IndexedDB');
            } catch (e) {
              toast('Checkpoint failed', { body: e instanceof Error ? e.message : 'Storage read failed', urgency: 'hard' });
            }
          }}>Save checkpoint</Btn>
          {checkpoint && (
            <Btn small variant="soft" onClick={async () => {
              const res = await restoreExactSnapshot(checkpoint);
              if (res.ok) {
                applySettings(getSettings());
                setSettingsState(getSettings());
                setReminders(getReminders());
                toast(`Checkpoint restored (${res.restored} keys)`);
              } else {
                toast('Checkpoint restore failed', { body: res.error, urgency: 'hard' });
              }
            }}>Restore checkpoint</Btn>
          )}
          {persistInfo.supported && !persistInfo.persisted && (
            <Btn small onClick={async () => {
              const granted = await requestPersistentStorage();
              setPersistInfo(await getStoragePersistenceInfo());
              toast(granted ? 'Persistent storage granted' : b('Persistence declined (keep NOVA installed for priority)'));
            }}>Lock storage</Btn>
          )}
        </div>
      </div>
    </Accordion>
  );
}
