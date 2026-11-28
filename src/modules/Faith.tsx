import { MoonStar, Plus, MapPin, BookOpen } from 'lucide-react';
import { useMemo, useState } from 'react';
import { VERSES, HADITH, DUAS, HALAL_GUIDE, ISLAMIC_TOPICS } from '@/data/knowledge/faith';
import { estimatePrayerTimes, PK_CITIES } from '@/lib/prayer';
import { lsSet } from '@/lib/storage';
import { addXp } from '@/lib/xp';
import { dayKey, toast } from '@/lib/utils';
import { Accordion, Btn, Chip, ModuleShell, Progress, Section, Slider, Tabs, useLocalState, type ModuleProps } from '@/components/ui';

export default function Faith({ onBack, target }: ModuleProps) {
  const [tab, setTab] = useState<'verses' | 'hadith' | 'duas' | 'halal' | 'prayer' | 'goal' | 'study'>(
    target === 'goal' ? 'goal' : target === 'prayer' ? 'prayer' : 'verses');
  return (
    <ModuleShell title="Quran & Islamic Studies" sub="Read · reflect · track gently" onBack={onBack} icon={<MoonStar size={17} />}>
      <Tabs tabs={[{ id: 'verses', label: 'Verses' }, { id: 'hadith', label: 'Hadith' }, { id: 'duas', label: 'Duas' }, { id: 'halal', label: 'Halal guide' }, { id: 'prayer', label: 'Prayer times' }, { id: 'goal', label: 'Reading goal' }, { id: 'study', label: 'Studies' }]} active={tab} onChange={setTab} />
      {tab === 'verses' && (
        <>
          <p className="mb-3 text-[10px] leading-relaxed text-[var(--muted)]">Al-Fatiha, Al-Ikhlas, Al-Asr, Al-Kauthar and key ayat with transliteration and plain-English meaning. For full mushaf and audio, Quran.com is bookmarked in Useful Links.</p>
          {VERSES.map(v => (
            <div key={v.ref} className="bento mb-2 p-3.5">
              <p className="micro mb-2">{v.ref}</p>
              <p dir="rtl" lang="ar" className="mb-2 text-right text-[19px] leading-[1.9]" style={{ fontFamily: "'Traditional Arabic','Amiri','Scheherazade New',serif" }}>{v.ar}</p>
              <p className="text-[10.5px] italic text-[var(--accent-2)]">{v.tr}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed">{v.en}</p>
            </div>
          ))}
        </>
      )}
      {tab === 'hadith' && HADITH.map((h, i) => (
        <div key={i} className="bento mb-2 p-3.5">
          {h.ar && <p dir="rtl" lang="ar" className="mb-1.5 text-right text-[16px] leading-loose">{h.ar}</p>}
          <p className="text-[12px] leading-relaxed">“{h.en}”</p>
          <p className="mt-1.5 text-[9.5px] font-semibold text-[var(--accent-2)]">{h.src}</p>
        </div>
      ))}
      {tab === 'duas' && DUAS.map(d => (
        <div key={d.name} className="bento mb-2 p-3.5">
          <Chip tone="accent" className="mb-2">{d.name}</Chip>
          <p dir="rtl" lang="ar" className="mb-1.5 text-right text-[17px] leading-loose">{d.ar}</p>
          <p className="text-[10.5px] italic text-[var(--accent-2)]">{d.tr}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{d.en}</p>
        </div>
      ))}
      {tab === 'halal' && (
        <>
          <p className="mb-3 text-[10px] leading-relaxed text-[var(--muted)]">General guidance with mainstream positions. Where scholars differ, this says so — consult someone you trust for rulings.</p>
          {HALAL_GUIDE.map(h => (
            <div key={h.t} className="bento bento-row mb-1.5">
              <Chip tone={h.status === 'halal' ? 'ok' : h.status === 'haram' ? 'bad' : 'warn'} className="w-[74px] shrink-0 justify-center">{h.status}</Chip>
              <div className="min-w-0"><p className="text-[11.5px] font-semibold">{h.t}</p><p className="text-[9.5px] leading-snug text-[var(--muted)]">{h.note}</p></div>
            </div>
          ))}
        </>
      )}
      {tab === 'prayer' && <PrayerTab />}
      {tab === 'goal' && <GoalTab />}
      {tab === 'study' && ISLAMIC_TOPICS.map((t, i) => (
        <Accordion key={t.t} title={<span className="flex items-center gap-1.5"><BookOpen size={13} className="text-[var(--accent-2)]" />{t.t}</span>} defaultOpen={i === 0}>
          <ul className="space-y-1.5">{t.points.map((p, j) => <li key={j} className="text-[11.5px] leading-relaxed">• {p}</li>)}</ul>
        </Accordion>
      ))}
    </ModuleShell>
  );
}

function PrayerTab() {
  const [coords, setCoords] = useLocalState('nova_prayer_coords', { lat: 33.6844, lon: 73.0479, city: 'Islamabad' });
  const [lat, setLat] = useState(String(coords.lat));
  const [lon, setLon] = useState(String(coords.lon));
  const times = useMemo(() => estimatePrayerTimes(coords.lat, coords.lon), [coords]);
  const rows: [string, string][] = [['Fajr', times.fajr], ['Sunrise', times.sunrise], ['Dhuhr', times.dhuhr], ['Asr', times.asr], ['Maghrib', times.maghrib], ['Isha', times.isha]];
  return (
    <>
      <div className="bento-hero mb-3 p-3">
        <p className="micro mb-1 flex items-center gap-1"><MapPin size={10} /> {coords.city} · {coords.lat.toFixed(2)}, {coords.lon.toFixed(2)}</p>
        <div className="grid grid-cols-3 gap-2">
          {rows.map(([n, t]) => (
            <div key={n} className="bento p-2 text-center"><p className="micro">{n}</p><p className="text-[13px] font-bold tabular">{t}</p></div>
          ))}
        </div>
      </div>
      <Section title="Location">
        <select className="field mb-2" value={coords.city} aria-label="Choose city"
          onChange={e => {
            const c = PK_CITIES.find(x => x.name === e.target.value);
            if (c) { setCoords({ lat: c.lat, lon: c.lon, city: c.name }); setLat(String(c.lat)); setLon(String(c.lon)); }
            else if (e.target.value === 'Custom') setCoords(current => ({ ...current, city: 'Custom' }));
          }}>
          {PK_CITIES.map(c => <option key={c.name}>{c.name}</option>)}
          <option value="Custom">Custom coordinates</option>
        </select>
        <div className="flex gap-2">
          <input value={lat} onChange={e => setLat(e.target.value)} className="field" placeholder="Latitude" aria-label="Latitude" inputMode="decimal" />
          <input value={lon} onChange={e => setLon(e.target.value)} className="field" placeholder="Longitude" aria-label="Longitude" inputMode="decimal" />
          <Btn variant="grad" onClick={() => {
            const la = parseFloat(lat), lo = parseFloat(lon);
            if (isNaN(la) || isNaN(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) { toast('Invalid coordinates', { body: 'Latitude −90…90, longitude −180…180.' }); return; }
            setCoords({ lat: la, lon: lo, city: 'Custom' });
            lsSet('nova_prayer_coords', { lat: la, lon: lo, city: 'Custom' });
            toast('Location saved', { body: 'Prayer estimates recalculated.' });
          }}>Set</Btn>
        </div>
      </Section>
      <div className="bento p-3 text-[10px] leading-relaxed text-[var(--warn)]">
        These are solar-geometry <b>estimates</b> (18° Karachi convention, Shafi Asr), computed on-device — not a fatwa and not a substitute for your mosque’s timetable. High latitudes may show “—”.
      </div>
    </>
  );
}

function GoalTab() {
  const [goal, setGoal] = useLocalState('nova_quran_goal', { pagesPerDay: 2 });
  const [log, setLog] = useLocalState<Record<string, number>>('nova_quran_log', {});
  const today = dayKey();
  const todayPages = log[today] ?? 0;
  const addPages = (n: number) => {
    setLog({ ...log, [today]: Math.max(0, todayPages + n) });
    if (n > 0) {
      addXp(n * 2, 'Quran reading');
      if (todayPages < goal.pagesPerDay && todayPages + n >= goal.pagesPerDay) toast('Daily goal reached', { body: 'May it be accepted. Small and steady wins.' });
    }
  };
  const streak = useMemo(() => {
    let count = 0;
    const d = new Date();
    if ((log[dayKey(d)] ?? 0) < goal.pagesPerDay) d.setDate(d.getDate() - 1);
    for (;;) {
      const k = dayKey(d);
      if ((log[k] ?? 0) >= goal.pagesPerDay) { count++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return count;
  }, [log, goal]);
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), label: 'SMTWTFS'[d.getDay()], pages: log[dayKey(d)] ?? 0 }; });
  return (
    <>
      <div className="bento-hero mb-3 p-4 text-center">
        <p className="micro mb-1">Today’s reading</p>
        <p className="text-[34px] font-bold tabular">{todayPages}<span className="text-[15px] text-[var(--muted)]"> / {goal.pagesPerDay} pages</span></p>
        <Progress value={todayPages / goal.pagesPerDay} className="mx-auto mt-2 max-w-[220px]" />
        <p className="mt-2 text-[10.5px] text-[var(--muted)]">{streak > 0 ? `${streak}-day goal streak — gentle and growing.` : 'A fresh start is always available.'}</p>
      </div>
      <div className="mb-3 flex justify-center gap-2">
        <Btn onClick={() => addPages(-1)} ariaLabel="Remove one page">−1</Btn>
        <Btn variant="grad" onClick={() => addPages(1)}><Plus size={13} /> 1 page</Btn>
        <Btn variant="soft" onClick={() => addPages(2)}><Plus size={13} /> 2 pages</Btn>
      </div>
      <Section title="Last 7 days">
        <div className="bento flex items-end justify-between gap-1.5 p-3">
          {week.map(d => (
            <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[9px] tabular text-[var(--muted)]">{d.pages || ''}</span>
              <div className="grad w-full rounded-sm" style={{ height: `${Math.max(3, Math.min(40, (d.pages / Math.max(1, goal.pagesPerDay)) * 40))}px`, opacity: d.pages >= goal.pagesPerDay ? 1 : 0.35 }} />
              <span className="text-[8px] text-[var(--muted)]">{d.label}</span>
            </div>
          ))}
        </div>
      </Section>
      <div className="bento p-3">
        <Slider label="Daily page target" value={goal.pagesPerDay} min={1} max={20} onChange={v => setGoal({ pagesPerDay: v })} />
      </div>
      <p className="mt-3 text-center text-[9.5px] leading-relaxed text-[var(--muted)]">“The most beloved deeds to Allah are the most consistent, even if small.” — Bukhari 6464.<br />Missed a day? Nothing is lost. Begin again with one page.</p>
    </>
  );
}
