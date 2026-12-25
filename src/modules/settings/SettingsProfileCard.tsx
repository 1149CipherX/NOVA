import { Camera, Check, Edit3, Lock, Palette, ShieldCheck, Trash2, CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import { saveSettings, THEMES, type NovaSettings, type StorageQuotaStatus } from '@/lib/storage';
import { removeAvatar, saveAvatarFromFile } from '@/lib/profile';
import { daysUntil, fmtBytes, toast } from '@/lib/utils';
import { Btn, Chip } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SettingsProfileCardProps {
  settings: NovaSettings;
  setSettingsState: (v: NovaSettings) => void;
  avatarUrl: string | null;
  lockEnabled: boolean;
  lockKind: string;
  qs: StorageQuotaStatus;
  onJumpCategory: (cat: 'theme' | 'security' | 'backup') => void;
}

export function SettingsProfileCard({
  settings,
  setSettingsState,
  avatarUrl,
  lockEnabled,
  lockKind,
  qs,
  onJumpCategory,
}: SettingsProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.name);
  const [bioDraft, setBioDraft] = useState(settings.bio);
  const [examDraft, setExamDraft] = useState(settings.examDate);
  const [bdayDraft, setBdayDraft] = useState(settings.birthday ?? '');

  useEffect(() => {
    setNameDraft(settings.name);
    setBioDraft(settings.bio);
    setExamDraft(settings.examDate);
    setBdayDraft(settings.birthday ?? '');
  }, [settings.name, settings.bio, settings.examDate, settings.birthday]);

  const activeTheme = THEMES.find(t => t.id === settings.theme);
  const examDays = daysUntil(settings.examDate);

  const saveProfile = () => {
    const cleanName = nameDraft.trim() || 'Student';
    const cleanBio = bioDraft.trim() || 'HSSC-II · FBISE ICS';
    const cleanExam = /^\d{4}-\d{2}-\d{2}$/.test(examDraft) ? examDraft : settings.examDate;
    const cleanBday = /^\d{4}-\d{2}-\d{2}$/.test(bdayDraft) ? bdayDraft : '';
    const next: NovaSettings = { ...settings, name: cleanName, bio: cleanBio, examDate: cleanExam, birthday: cleanBday };
    saveSettings(next);
    setSettingsState(next);
    setEditing(false);
    toast('Profile updated', { body: `${cleanName} · saved locally and included in backups.` });
  };

  return (
    <div className="bento-hero mb-3 overflow-hidden p-3.5">
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <div className="grad grid h-14 w-14 place-items-center overflow-hidden rounded-2xl text-[20px] font-bold text-white shadow-lg ring-2 ring-white/15">
            {avatarUrl ? <img src={avatarUrl} alt={settings.name} className="h-full w-full object-cover" /> : settings.name.slice(0, 1).toUpperCase()}
          </div>
          <label
            title="Change profile photo"
            className="bento absolute -bottom-1 -right-1 grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-white/20 bg-[var(--surface)] text-[var(--accent-2)] shadow"
          >
            <Camera size={11} />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Upload settings profile picture"
              onChange={async e => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                const ok = await saveAvatarFromFile(f);
                toast(ok ? 'Profile photo saved' : 'Could not load image');
              }}
            />
          </label>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-[16px] font-bold tracking-tight">{settings.name}</h2>
            <Chip tone="accent" className="shrink-0">v11.50</Chip>
          </div>
          <p className="truncate text-[10.5px] text-[var(--muted)]">{settings.bio}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[var(--accent-2)]">
            <CalendarDays size={10} /> Board target: {settings.examDate} ({examDays >= 0 ? `${examDays}d left` : 'Completed'})
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => setEditing(v => !v)}
            aria-label={editing ? 'Close profile editor' : 'Edit profile'}
            className="bento flex h-8 items-center gap-1 rounded-xl px-2.5 text-[10px] font-semibold"
          >
            <Edit3 size={11} /> {editing ? 'Close' : 'Edit'}
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={() => void removeAvatar()}
              aria-label="Remove profile photo"
              className="flex h-7 items-center justify-center gap-1 rounded-lg border border-white/10 px-2 text-[9px] text-[var(--muted)]"
            >
              <Trash2 size={10} /> Photo
            </button>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-3 space-y-2 rounded-xl border border-white/10 bg-black/20 p-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="block">
              <span className="micro mb-1 block">User Name</span>
              <input
                value={nameDraft}
                onChange={e => setNameDraft(e.target.value)}
                maxLength={40}
                placeholder="Your name"
                aria-label="Settings user name"
                className="field text-[11.5px]"
              />
            </label>
            <label className="block">
              <span className="micro mb-1 block">Exam Target Date</span>
              <input
                type="date"
                value={examDraft}
                onChange={e => setExamDraft(e.target.value)}
                aria-label="Settings exam date"
                className="field text-[11.5px]"
              />
            </label>
          </div>
          <label className="block">
            <span className="micro mb-1 block">Birthday (Triggers Birthday Celebration)</span>
            <input
              type="date"
              value={bdayDraft}
              onChange={e => setBdayDraft(e.target.value)}
              aria-label="Settings user birthday"
              className="field text-[11.5px]"
            />
          </label>
          <label className="block">
            <span className="micro mb-1 block">Stream / Bio</span>
            <input
              value={bioDraft}
              onChange={e => setBioDraft(e.target.value)}
              maxLength={80}
              placeholder="HSSC-II · FBISE ICS"
              aria-label="Settings user bio"
              className="field text-[11.5px]"
            />
          </label>
          <div className="flex justify-end gap-1.5">
            <Btn small onClick={() => setEditing(false)}>Cancel</Btn>
            <Btn small variant="grad" onClick={saveProfile}><Check size={12} /> Save profile</Btn>
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onJumpCategory('theme')}
          className="bento flex flex-col items-start rounded-xl px-2.5 py-2 text-left transition-colors hover:border-[var(--accent)]/40"
        >
          <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Palette size={10} className="text-[var(--accent-2)]" /> Theme
          </span>
          <span className="mt-0.5 w-full truncate text-[11px] font-bold">{activeTheme?.name ?? settings.theme}</span>
        </button>

        <button
          type="button"
          onClick={() => onJumpCategory('security')}
          className="bento flex flex-col items-start rounded-xl px-2.5 py-2 text-left transition-colors hover:border-[var(--accent)]/40"
        >
          <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Lock size={10} className="text-[var(--accent-2)]" /> App Lock
          </span>
          <span className={cn('mt-0.5 w-full truncate text-[11px] font-bold', lockEnabled ? 'text-[var(--ok)]' : 'text-[var(--warn)]')}>
            {lockEnabled ? `On · ${lockKind}` : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onJumpCategory('backup')}
          className="bento flex flex-col items-start rounded-xl px-2.5 py-2 text-left transition-colors hover:border-[var(--accent)]/40"
        >
          <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <ShieldCheck size={10} className="text-[var(--accent-2)]" /> Backup
          </span>
          <span className="mt-0.5 w-full truncate text-[11px] font-bold tabular">
            {qs.lastBackupAt ? `${qs.lastBackupAt.slice(5, 10)} · ${qs.pctUsed}%` : `None · ${fmtBytes(qs.usedBytes)}`}
          </span>
        </button>
      </div>
    </div>
  );
}
