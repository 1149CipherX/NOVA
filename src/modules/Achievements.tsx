import { useEffect, useMemo, useState } from 'react';
import { Award, Bookmark, BookOpen, Brain, Code2, Compass, Crown, Flame, Globe, Languages, Layers, MapPin, Sparkles, Star, Target, Terminal, Trophy, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { LEARNING_PATHS } from '@/data/knowledge/learningPaths';
import { RIDDLES, RIDDLES_SOLVED_KEY } from '@/data/knowledge/riddles';
import { SAVED_KEY } from '@/data/knowledge/dailyInspire';
import { ModuleShell, Progress, Section, useLocalState, type ModuleProps } from '@/components/ui';
import { DotMatrixReveal, RecordWallCard } from '@/components/SkillsUI';
import { levelOf, getStreak } from '@/lib/xp';
import { timeAgo } from '@/lib/utils';
import type { SrsCard } from '@/lib/srs';
import { useBrand } from '@/lib/brand';

interface Badge { id: string; name: string; desc: string; icon: LucideIcon; now: number; goal: number; group: 'Progress' | 'Habits' | 'Knowledge' | 'Explorer' }
interface QuestRec { score: number; bestScore?: number; total: number }
interface PathRec { passed: boolean }

/** First time each badge was seen as unlocked, so we can show "earned 3d ago". */
const EARNED_KEY = 'nova_badges_earned';

export default function Achievements({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [xp] = useLocalState<number>('nova_xp_total', 0);
  const [quests] = useLocalState<Record<string, QuestRec>>('nova_daily_quest_history', {});
  const [paths] = useLocalState<Record<string, PathRec>>('nova_learning_paths', {});
  const [cards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
  const [saved] = useLocalState<string[]>(SAVED_KEY, []);
  const [riddles] = useLocalState<string[]>(RIDDLES_SOLVED_KEY, []);
  const [guessBest] = useLocalState<number>('nova_inspire_guess_best', 0);
  const [pyDone] = useLocalState<number[]>('nova_python_done', []);
  const [pyBasics] = useLocalState<string[]>('nova_python_basics_done', []);
  const [pyInbox] = useLocalState<unknown[]>('nova_python_inbox', []);
  const [linguaDone] = useLocalState<string[]>('nova_lingua_progress', []);
  const [skillsProg] = useLocalState<{ completedSteps?: string[]; solvedScenarios?: string[] }>('nova_skills_progress', {});
  const [booksMap] = useLocalState<Record<string, { status?: string }>>('nova_books', {});
  const [mapPins] = useLocalState<unknown[]>('nova_map_pins', []);
  const [worldStats] = useLocalState<{ explored?: string[]; bestQuiz?: number }>('nova_worldmap_stats', {});
  const [earned, setEarned] = useLocalState<Record<string, string>>(EARNED_KEY, {});
  const [expandedBadgeId, setExpandedBadgeId] = useState<string | null>(null);
  const streak = getStreak().count;

  const questList = Object.values(quests);
  const perfect = questList.some(q => q.total > 0 && Math.max(q.score, q.bestScore ?? 0) >= q.total) ? 1 : 0;
  const pathsPassed = LEARNING_PATHS.filter(p => paths[p.id]?.passed).length;
  const booksFinished = Object.values(booksMap).filter(b => b?.status === 'done').length;
  const skillSteps = (skillsProg.completedSteps?.length ?? 0) + (skillsProg.solvedScenarios?.length ?? 0);
  const placesExplored = worldStats.explored?.length ?? 0;
  const level = levelOf(xp);

  const badges: Badge[] = useMemo(() => [
    // Progress
    { id: 'xp-50', name: 'First Spark', desc: 'Earn 50 XP', icon: Zap, now: xp, goal: 50, group: 'Progress' },
    { id: 'xp-500', name: 'On a Roll', desc: 'Earn 500 XP', icon: Star, now: xp, goal: 500, group: 'Progress' },
    { id: 'xp-2000', name: 'Powerhouse', desc: 'Earn 2,000 XP', icon: Trophy, now: xp, goal: 2000, group: 'Progress' },
    { id: 'xp-5000', name: 'Apex Scholar', desc: 'Earn 5,000 XP', icon: Crown, now: xp, goal: 5000, group: 'Progress' },
    { id: 'xp-10000', name: 'NOVA Legend', desc: 'Earn 10,000 XP', icon: Sparkles, now: xp, goal: 10000, group: 'Progress' },
    { id: 'lvl-5', name: 'Level 5', desc: 'Reach level 5', icon: Award, now: level, goal: 5, group: 'Progress' },
    { id: 'lvl-10', name: 'Level 10 Elite', desc: 'Reach level 10', icon: Crown, now: level, goal: 10, group: 'Progress' },
    { id: 'xp-25000', name: 'Cosmic Scholar', desc: 'Earn 25,000 XP', icon: Sparkles, now: xp, goal: 25000, group: 'Progress' },
    // Habits
    { id: 'streak-3', name: 'Warming Up', desc: '3-day streak', icon: Flame, now: streak, goal: 3, group: 'Habits' },
    { id: 'streak-7', name: 'Week Warrior', desc: '7-day streak', icon: Flame, now: streak, goal: 7, group: 'Habits' },
    { id: 'streak-14', name: 'Unstoppable', desc: '14-day streak', icon: Flame, now: streak, goal: 14, group: 'Habits' },
    { id: 'streak-30', name: 'Iron Discipline', desc: '30-day streak', icon: Flame, now: streak, goal: 30, group: 'Habits' },
    { id: 'streak-100', name: 'Centurion Streak', desc: '100-day streak', icon: Flame, now: streak, goal: 100, group: 'Habits' },
    { id: 'quest-1', name: 'Questor', desc: 'Finish a Daily Quest', icon: Target, now: questList.length, goal: 1, group: 'Habits' },
    { id: 'quest-7', name: 'Quest Regular', desc: 'Finish 7 Daily Quests', icon: Target, now: questList.length, goal: 7, group: 'Habits' },
    { id: 'quest-25', name: 'Daily Centurion', desc: 'Finish 25 Daily Quests', icon: Trophy, now: questList.length, goal: 25, group: 'Habits' },
    { id: 'quest-50', name: 'Quest Champion', desc: 'Finish 50 Daily Quests', icon: Trophy, now: questList.length, goal: 50, group: 'Habits' },
    // Knowledge
    { id: 'quest-perfect', name: 'Flawless', desc: 'Score a perfect Daily Quest', icon: Star, now: perfect, goal: 1, group: 'Knowledge' },
    { id: 'review-10', name: 'Card Collector', desc: 'Have 10 review cards', icon: Layers, now: cards.length, goal: 10, group: 'Knowledge' },
    { id: 'review-50', name: 'Memory Vault', desc: 'Build 50 review flashcards', icon: Layers, now: cards.length, goal: 50, group: 'Knowledge' },
    { id: 'review-100', name: 'Memory Palace', desc: 'Build 100 review flashcards', icon: Layers, now: cards.length, goal: 100, group: 'Knowledge' },
    { id: 'riddle-10', name: 'Puzzler', desc: 'Solve 10 brain teasers', icon: Brain, now: riddles.length, goal: 10, group: 'Knowledge' },
    { id: 'riddle-25', name: 'Lateral Thinker', desc: 'Solve 25 brain teasers', icon: Brain, now: riddles.length, goal: 25, group: 'Knowledge' },
    { id: 'riddle-all', name: 'Riddle Master', desc: `Solve all ${RIDDLES.length} brain teasers`, icon: Brain, now: riddles.length, goal: RIDDLES.length, group: 'Knowledge' },
    { id: 'guess-5', name: 'Quote Sleuth', desc: 'Get 5/5 in Guess the author', icon: Target, now: guessBest, goal: 5, group: 'Knowledge' },
    { id: 'py-basics', name: 'Python Novice', desc: 'Complete 5 Python basics lessons', icon: Terminal, now: pyBasics.length, goal: 5, group: 'Knowledge' },
    { id: 'py-10', name: 'Python Builder', desc: 'Solve 10 Python drills', icon: Code2, now: pyDone.length, goal: 10, group: 'Knowledge' },
    { id: 'py-inbox-1', name: 'Custom Coder', desc: 'Create a custom Python Inbox drill', icon: Code2, now: pyInbox.length, goal: 1, group: 'Knowledge' },
    { id: 'py-25', name: 'Python Pro', desc: 'Solve 25 Python drills', icon: Code2, now: pyDone.length, goal: 25, group: 'Knowledge' },
    { id: 'py-inbox-3', name: 'Inbox Architect', desc: 'Create 3 custom Python Inbox drills', icon: Code2, now: pyInbox.length, goal: 3, group: 'Knowledge' },
    // Explorer
    { id: 'saved-5', name: 'Curator', desc: 'Save 5 facts or quotes', icon: Bookmark, now: saved.length, goal: 5, group: 'Explorer' },
    { id: 'saved-15', name: 'Archivist', desc: 'Save 15 facts or quotes', icon: Bookmark, now: saved.length, goal: 15, group: 'Explorer' },
    { id: 'saved-30', name: 'Knowledge Keeper', desc: 'Save 30 facts or quotes', icon: Bookmark, now: saved.length, goal: 30, group: 'Explorer' },
    { id: 'book-3', name: 'Bookworm', desc: 'Finish 3 Book Summaries', icon: BookOpen, now: booksFinished, goal: 3, group: 'Explorer' },
    { id: 'book-10', name: 'Scholar Reader', desc: 'Finish 10 Book Summaries', icon: BookOpen, now: booksFinished, goal: 10, group: 'Explorer' },
    { id: 'lingua-10', name: 'Polyglot Spark', desc: 'Master 10 Lingua phrases', icon: Languages, now: linguaDone.length, goal: 10, group: 'Explorer' },
    { id: 'lingua-25', name: 'Polyglot', desc: 'Master 25 Lingua phrases', icon: Languages, now: linguaDone.length, goal: 25, group: 'Explorer' },
    { id: 'skills-10', name: 'Craftsman', desc: 'Finish 10 Skills Lab steps/cases', icon: Wrench, now: skillSteps, goal: 10, group: 'Explorer' },
    { id: 'skills-25', name: 'Master Craft', desc: 'Finish 25 Skills Lab steps/cases', icon: Wrench, now: skillSteps, goal: 25, group: 'Explorer' },
    { id: 'map-pin-3', name: 'Navigator', desc: 'Save 3 GPS MapVault pins', icon: MapPin, now: mapPins.length, goal: 3, group: 'Explorer' },
    { id: 'map-pin-10', name: 'Cartographer', desc: 'Save 10 GPS MapVault pins', icon: MapPin, now: mapPins.length, goal: 10, group: 'Explorer' },
    { id: 'world-25', name: 'World Voyager', desc: 'Explore 25 Atlas places', icon: Globe, now: placesExplored, goal: 25, group: 'Explorer' },
    { id: 'world-100', name: 'Atlas Ace', desc: 'Explore 100 Atlas places', icon: Globe, now: placesExplored, goal: 100, group: 'Explorer' },
    { id: 'world-all', name: 'Cartographer Supreme', desc: 'Explore all 195 countries', icon: Globe, now: placesExplored, goal: 195, group: 'Explorer' },
    { id: 'path-1', name: 'Pathfinder', desc: 'Pass a Learning Path checkpoint', icon: Compass, now: pathsPassed, goal: 1, group: 'Explorer' },
    { id: 'path-all', name: 'Trailblazer', desc: `Pass all ${LEARNING_PATHS.length} Learning Paths`, icon: Compass, now: pathsPassed, goal: LEARNING_PATHS.length, group: 'Explorer' },
  ], [xp, level, streak, questList.length, perfect, cards.length, riddles.length, guessBest, saved.length, pathsPassed, pyBasics.length, pyDone.length, pyInbox.length, booksFinished, linguaDone.length, skillSteps, mapPins.length, placesExplored]);

  // Remember when each badge was first seen unlocked (only writes when something new unlocks).
  const freshIds = badges.filter(b => b.now >= b.goal && !earned[b.id]).map(b => b.id).join(',');
  useEffect(() => {
    if (!freshIds) return;
    const stamp = new Date().toISOString();
    setEarned(prev => {
      const next = { ...prev };
      for (const id of freshIds.split(',')) if (!next[id]) next[id] = stamp;
      return next;
    });
  }, [freshIds, setEarned]);

  const unlocked = badges.filter(b => b.now >= b.goal).length;
  const groups: Badge['group'][] = ['Progress', 'Habits', 'Knowledge', 'Explorer'];

  return (
    <ModuleShell title="Achievements" sub={`${unlocked}/${badges.length} badges · level ${level}`} onBack={onBack} icon={<Trophy size={18} />}>
      <div className="bento-hero nova-mask-reveal mb-4 p-4 text-center">
        <p className="grad-text text-[34px] font-bold leading-none tabular">{unlocked}<span className="text-[16px] text-[var(--muted)]">/{badges.length}</span></p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.12em] text-[var(--muted)]">Record Wall · badges unlocked</p>
        <div className="mt-2.5 flex justify-center">
          <DotMatrixReveal value={unlocked} max={badges.length} cols={12} rows={4} label={`${unlocked} of ${badges.length} badges unlocked`} />
        </div>
        <div className="mx-auto mt-3 max-w-[240px]"><Progress value={unlocked / badges.length} /></div>
        <p className="mt-2 text-[10px] text-[var(--muted)]">{xp.toLocaleString()} XP · {streak}-day streak · tap any sleeve to expand</p>
      </div>

      {groups.map(g => (
        <Section key={g} title={g}>
          <div className="grid grid-cols-2 gap-2">
            {badges.filter(b => b.group === g).map(b => {
              const done = b.now >= b.goal;
              const label = `${Math.min(b.now, b.goal).toLocaleString()} / ${b.goal.toLocaleString()}`;
              return (
                <RecordWallCard
                  key={b.id}
                  name={brand(b.name)}
                  desc={brand(b.desc)}
                  icon={b.icon}
                  done={done}
                  earnedLabel={earned[b.id] ? timeAgo(earned[b.id]) : 'just now'}
                  progressLabel={label}
                  ratio={b.now / b.goal}
                  expanded={expandedBadgeId === b.id}
                  onToggle={() => setExpandedBadgeId(cur => cur === b.id ? null : b.id)}
                />
              );
            })}
          </div>
        </Section>
      ))}
    </ModuleShell>
  );
}
