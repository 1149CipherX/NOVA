import { Bookmark, BookOpen, ChevronLeft, ChevronRight, ExternalLink, Globe, Languages, MapPin, MoonStar, Plus, RefreshCw, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VERSES, HADITH, DUAS, HALAL_GUIDE, ISLAMIC_TOPICS } from '@/data/knowledge/faith';
import { DUA_URDU_BY_AR, FAITH_UI, HADITH_URDU, HALAL_URDU, TOPIC_URDU, VERSE_URDU, type FaithLang } from '@/data/knowledge/faithUrdu';
import { openExternalUrl } from '@/lib/androidBridge';
import { useOnlineStatus } from '@/lib/netClient';
import { estimatePrayerTimes, PK_CITIES } from '@/lib/prayer';
import {
  buildSurahAudioUrl, DEFAULT_QURAN_ONLINE_STATE, fetchAllSurahs, fetchSurahWithTranslations,
  QURAN_EN_EDITIONS, QURAN_RECITERS, QURAN_UR_EDITIONS, QURAN_WEB_SOURCES, QUICK_SURAH_INDEX,
  type OnlineSurahData, type QuranOnlineState, type SurahSummary,
} from '@/lib/quranOnline';
import { lsSet } from '@/lib/storage';
import { addXp } from '@/lib/xp';
import { dayKey, toast } from '@/lib/utils';
import { Accordion, Btn, Chip, ModuleShell, Progress, Section, Slider, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';

const URDU_FONT = { fontFamily: "'Noto Nastaliq Urdu','Jameel Noori Nastaleeq','Urdu Typesetting','Segoe UI',Tahoma,sans-serif" } as const;

export default function Faith({ onBack, onNavigate, target }: ModuleProps) {
  const [tab, setTab] = useState<'reader' | 'verses' | 'hadith' | 'duas' | 'halal' | 'prayer' | 'goal' | 'study'>(
    target === 'goal' ? 'goal' : target === 'prayer' ? 'prayer' : target === 'reader' ? 'reader' : 'verses');
  const [lang, setLang] = useLocalState<FaithLang>('nova_faith_lang', 'en');
  const ui = lang === 'ur' ? FAITH_UI.ur : FAITH_UI.en;
  const showEn = lang !== 'ur';
  const showUr = lang !== 'en';

  return (
    <ModuleShell
      title={lang === 'ur' ? FAITH_UI.ur.title : 'Quran & Islamic Studies'}
      sub={lang === 'ur' ? FAITH_UI.ur.sub : lang === 'both' ? 'English & اردو · Read · reflect · track gently' : 'Read · reflect · track gently'}
      onBack={onBack}
      icon={<MoonStar size={17} />}
    >
      <div className="bento mb-2.5 flex flex-wrap items-center justify-between gap-2 px-3 py-2" role="group" aria-label="Quran and Islamic Studies language">
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--muted)]">
          <Languages size={13} className="text-[var(--accent-2)]" />
          {lang === 'ur' ? 'زبان (Language)' : 'Language / زبان'}
        </span>
        <div className="flex gap-1">
          {([
            ['en', 'English'],
            ['ur', 'اردو'],
            ['both', 'Both'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLang(id)}
              aria-pressed={lang === id}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-[10px] font-bold transition-colors',
                lang === id ? 'grad border-transparent text-white shadow' : 'border-white/10 text-[var(--muted)]',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Tabs
        tabs={[
          { id: 'verses', label: ui.tabs.verses },
          { id: 'reader', label: lang === 'ur' ? 'مکمل قرآن (آن لائن)' : 'Read Quran (114)' },
          { id: 'hadith', label: ui.tabs.hadith },
          { id: 'duas', label: ui.tabs.duas },
          { id: 'halal', label: ui.tabs.halal },
          { id: 'prayer', label: ui.tabs.prayer },
          { id: 'goal', label: ui.tabs.goal },
          { id: 'study', label: ui.tabs.study },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'reader' && <OnlineQuranReader lang={lang} onNavigate={onNavigate} />}

      {tab === 'verses' && (
        <>
          <p dir={lang === 'ur' ? 'rtl' : 'ltr'} lang={lang === 'ur' ? 'ur' : 'en'} className="mb-3 text-[10.5px] leading-relaxed text-[var(--muted)]" style={lang === 'ur' ? URDU_FONT : undefined}>
            {ui.versesIntro}
          </p>
          {VERSES.map(v => {
            const vu = VERSE_URDU[v.ref];
            return (
              <div key={v.ref} className="bento mb-2 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="micro">{lang === 'ur' && vu?.ref ? vu.ref : v.ref}</p>
                  {lang === 'both' && vu?.ref && <p dir="rtl" lang="ur" className="text-[10.5px] text-[var(--muted)]" style={URDU_FONT}>{vu.ref}</p>}
                </div>
                <p dir="rtl" lang="ar" className="mb-2 text-right text-[19px] leading-[1.9]" style={{ fontFamily: "'Traditional Arabic','Amiri','Scheherazade New',serif" }}>{v.ar}</p>
                <p className="text-[10.5px] italic text-[var(--accent-2)]">{v.tr}</p>
                {showEn && <p className="mt-1 text-[11.5px] leading-relaxed">{v.en}</p>}
                {showUr && vu?.ur && (
                  <p dir="rtl" lang="ur" className={cn('text-right text-[13px] leading-[1.95]', showEn ? 'mt-2 border-t border-white/10 pt-1.5 text-[var(--ink)]/95' : 'mt-1.5 text-[var(--ink)]')} style={URDU_FONT}>
                    {vu.ur}
                  </p>
                )}
              </div>
            );
          })}
        </>
      )}

      {tab === 'hadith' && HADITH.map((h, i) => {
        const hu = h.src === 'Sahih Muslim 55' && h.en.includes('toward Allah')
          ? HADITH_URDU['Sahih Muslim 55::alt']
          : HADITH_URDU[h.src];
        return (
          <div key={i} className="bento mb-2 p-3.5">
            {h.ar && <p dir="rtl" lang="ar" className="mb-1.5 text-right text-[16px] leading-loose">{h.ar}</p>}
            {showEn && <p className="text-[12px] leading-relaxed">“{h.en}”</p>}
            {showUr && hu && (
              <p dir="rtl" lang="ur" className={cn('text-right text-[13px] leading-[1.95]', showEn && 'mt-2 border-t border-white/10 pt-1.5')} style={URDU_FONT}>
                ”{hu}“
              </p>
            )}
            <p className="mt-1.5 text-[9.5px] font-semibold text-[var(--accent-2)]">{h.src}</p>
          </div>
        );
      })}

      {tab === 'duas' && DUAS.map(d => {
        const du = DUA_URDU_BY_AR[d.ar];
        const titleTxt = lang === 'ur' && du?.name ? du.name : lang === 'both' && du?.name ? `${d.name} · ${du.name}` : d.name;
        return (
          <div key={d.name} className="bento mb-2 p-3.5">
            <Chip tone="accent" className="mb-2">{titleTxt}</Chip>
            <p dir="rtl" lang="ar" className="mb-1.5 text-right text-[17px] leading-loose">{d.ar}</p>
            <p className="text-[10.5px] italic text-[var(--accent-2)]">{d.tr}</p>
            {showEn && <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{d.en}</p>}
            {showUr && du?.ur && (
              <p dir="rtl" lang="ur" className={cn('text-right text-[12.5px] leading-[1.95]', showEn ? 'mt-2 border-t border-white/10 pt-1.5 text-[var(--ink)]/95' : 'mt-1.5 text-[var(--ink)]')} style={URDU_FONT}>
                {du.ur}
              </p>
            )}
          </div>
        );
      })}

      {tab === 'halal' && (
        <>
          <p dir={lang === 'ur' ? 'rtl' : 'ltr'} lang={lang === 'ur' ? 'ur' : 'en'} className="mb-3 text-[10.5px] leading-relaxed text-[var(--muted)]" style={lang === 'ur' ? URDU_FONT : undefined}>
            {ui.halalIntro}
          </p>
          {HALAL_GUIDE.map(h => {
            const hu = HALAL_URDU[h.t];
            return (
              <div key={h.t} className="bento bento-row mb-1.5 items-start">
                <Chip tone={h.status === 'halal' ? 'ok' : h.status === 'haram' ? 'bad' : 'warn'} className="mt-0.5 w-[74px] shrink-0 justify-center">
                  {lang === 'ur' ? FAITH_UI.ur.status[h.status] : h.status}
                </Chip>
                <div className="min-w-0 flex-1">
                  {showEn && (
                    <>
                      <p className="text-[11.5px] font-semibold">{h.t}</p>
                      <p className="text-[9.5px] leading-snug text-[var(--muted)]">{h.note}</p>
                    </>
                  )}
                  {showUr && hu && (
                    <div dir="rtl" lang="ur" className={cn('text-right', showEn && 'mt-1.5 border-t border-white/10 pt-1')} style={URDU_FONT}>
                      <p className="text-[12.5px] font-semibold leading-relaxed">{hu.t}</p>
                      <p className="text-[11px] leading-relaxed text-[var(--muted)]">{hu.note}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </>
      )}

      {tab === 'prayer' && <PrayerTab lang={lang} />}
      {tab === 'goal' && <GoalTab lang={lang} />}
      {tab === 'study' && ISLAMIC_TOPICS.map((t, i) => {
        const tu = TOPIC_URDU[t.t];
        const heading = lang === 'ur' && tu ? tu.t : lang === 'both' && tu ? `${t.t} — ${tu.t}` : t.t;
        return (
          <Accordion key={t.t} title={<span className="flex items-center gap-1.5"><BookOpen size={13} className="shrink-0 text-[var(--accent-2)]" />{heading}</span>} defaultOpen={i === 0}>
            {showEn && (
              <ul className="space-y-1.5">
                {t.points.map((p, j) => <li key={j} className="text-[11.5px] leading-relaxed">• {p}</li>)}
              </ul>
            )}
            {showUr && tu && (
              <ul dir="rtl" lang="ur" className={cn('space-y-1.5 text-right', showEn && 'mt-2.5 border-t border-white/10 pt-2')} style={URDU_FONT}>
                {tu.points.map((p, j) => <li key={j} className="text-[12.5px] leading-[1.95]">• {p}</li>)}
              </ul>
            )}
          </Accordion>
        );
      })}
    </ModuleShell>
  );
}

function PrayerTab({ lang }: { lang: FaithLang }) {
  const ui = lang === 'ur' ? FAITH_UI.ur : FAITH_UI.en;
  const [coords, setCoords] = useLocalState('nova_prayer_coords', { lat: 33.6844, lon: 73.0479, city: 'Islamabad' });
  const [lat, setLat] = useState(String(coords.lat));
  const [lon, setLon] = useState(String(coords.lon));
  const times = useMemo(() => estimatePrayerTimes(coords.lat, coords.lon), [coords]);
  const rows: [string, string][] = [
    [ui.prayerRows[0], times.fajr],
    [ui.prayerRows[1], times.sunrise],
    [ui.prayerRows[2], times.dhuhr],
    [ui.prayerRows[3], times.asr],
    [ui.prayerRows[4], times.maghrib],
    [ui.prayerRows[5], times.isha],
  ];
  return (
    <>
      <div className="bento-hero mb-3 p-3">
        <p className="micro mb-1 flex items-center gap-1"><MapPin size={10} /> {coords.city} · {coords.lat.toFixed(2)}, {coords.lon.toFixed(2)}</p>
        <div className="grid grid-cols-3 gap-2">
          {rows.map(([n, t]) => (
            <div key={n} className="bento p-2 text-center">
              <p className="micro" style={lang === 'ur' ? URDU_FONT : undefined}>{n}</p>
              <p className="text-[13px] font-bold tabular">{t}</p>
            </div>
          ))}
        </div>
      </div>
      <Section title={ui.locationTitle}>
        <select className="field mb-2" value={coords.city} aria-label="Choose city"
          onChange={e => {
            const c = PK_CITIES.find(x => x.name === e.target.value);
            if (c) { setCoords({ lat: c.lat, lon: c.lon, city: c.name }); setLat(String(c.lat)); setLon(String(c.lon)); }
            else if (e.target.value === 'Custom') setCoords(current => ({ ...current, city: 'Custom' }));
          }}>
          {PK_CITIES.map(c => <option key={c.name}>{c.name}</option>)}
          <option value="Custom">{ui.customCoords}</option>
        </select>
        <div className="flex gap-2">
          <input value={lat} onChange={e => setLat(e.target.value)} className="field" placeholder="Latitude" aria-label="Latitude" inputMode="decimal" />
          <input value={lon} onChange={e => setLon(e.target.value)} className="field" placeholder="Longitude" aria-label="Longitude" inputMode="decimal" />
          <Btn variant="grad" onClick={() => {
            const la = parseFloat(lat), lo = parseFloat(lon);
            if (isNaN(la) || isNaN(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) {
              toast(lang === 'ur' ? 'غلط عرض و طولِ بلد' : 'Invalid coordinates', { body: lang === 'ur' ? 'عرض بلد -90 سے 90 اور طول بلد -180 سے 180 کے درمیان درج کریں۔' : 'Latitude −90…90, longitude −180…180.' });
              return;
            }
            setCoords({ lat: la, lon: lo, city: 'Custom' });
            lsSet('nova_prayer_coords', { lat: la, lon: lo, city: 'Custom' });
            toast(lang === 'ur' ? 'مقام محفوظ ہو گیا' : 'Location saved', { body: lang === 'ur' ? 'اوقاتِ نماز دوبارہ حساب کر دیے گئے۔' : 'Prayer estimates recalculated.' });
          }}>{ui.setBtn}</Btn>
        </div>
      </Section>
      <div dir={lang === 'ur' ? 'rtl' : 'ltr'} lang={lang === 'ur' ? 'ur' : 'en'} className="bento p-3 text-[10.5px] leading-relaxed text-[var(--warn)]" style={lang === 'ur' ? URDU_FONT : undefined}>
        {ui.prayerDisclaimer}
      </div>
    </>
  );
}

function GoalTab({ lang }: { lang: FaithLang }) {
  const ui = lang === 'ur' ? FAITH_UI.ur : FAITH_UI.en;
  const [goal, setGoal] = useLocalState('nova_quran_goal', { pagesPerDay: 2 });
  const [log, setLog] = useLocalState<Record<string, number>>('nova_quran_log', {});
  const today = dayKey();
  const todayPages = log[today] ?? 0;
  const addPages = (n: number) => {
    setLog({ ...log, [today]: Math.max(0, todayPages + n) });
    if (n > 0) {
      addXp(n * 2, 'Quran reading');
      if (todayPages < goal.pagesPerDay && todayPages + n >= goal.pagesPerDay) {
        toast(lang === 'ur' ? 'آج کا ہدف مکمل!' : 'Daily goal reached', {
          body: lang === 'ur' ? 'اللہ قبول فرمائے۔ تھوڑا مگر مستقل عمل بہترین ہے۔' : 'May it be accepted. Small and steady wins.',
        });
      }
    }
  };
  const safePagesPerDay = Math.max(1, Number(goal.pagesPerDay) || 1);
  const streak = useMemo(() => {
    let count = 0;
    const d = new Date();
    if ((log[dayKey(d)] ?? 0) < safePagesPerDay) d.setDate(d.getDate() - 1);
    for (let i = 0; i < 3650; i++) {
      const k = dayKey(d);
      if ((log[k] ?? 0) >= safePagesPerDay) { count++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return count;
  }, [log, safePagesPerDay]);
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), label: 'SMTWTFS'[d.getDay()], pages: log[dayKey(d)] ?? 0 }; });
  return (
    <>
      <div className="bento-hero mb-3 p-4 text-center">
        <p className="micro mb-1" style={lang === 'ur' ? URDU_FONT : undefined}>{ui.todayReading}</p>
        <p className="text-[34px] font-bold tabular">{todayPages}<span className="text-[15px] text-[var(--muted)]"> / {safePagesPerDay} {ui.pagesUnit}</span></p>
        <Progress value={todayPages / safePagesPerDay} className="mx-auto mt-2 max-w-[220px]" />
        <p dir={lang === 'ur' ? 'rtl' : 'ltr'} className="mt-2 text-[10.5px] text-[var(--muted)]" style={lang === 'ur' ? URDU_FONT : undefined}>
          {lang === 'ur'
            ? (streak > 0 ? `${streak} دن کا تسلسل — ماشاء اللہ، جاری رکھیں۔` : 'نیا آغاز ہمیشہ ممکن ہے۔')
            : (streak > 0 ? `${streak}-day goal streak — gentle and growing.` : 'A fresh start is always available.')}
        </p>
      </div>
      <div className="mb-3 flex justify-center gap-2">
        <Btn onClick={() => addPages(-1)} ariaLabel="Remove one page">−1</Btn>
        <Btn variant="grad" onClick={() => addPages(1)}><Plus size={13} /> {ui.onePage}</Btn>
        <Btn variant="soft" onClick={() => addPages(2)}><Plus size={13} /> {ui.twoPages}</Btn>
      </div>
      <Section title={ui.last7Days}>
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
        <Slider label={ui.dailyTarget} value={goal.pagesPerDay} min={1} max={20} onChange={v => setGoal({ pagesPerDay: v })} />
      </div>
      <p dir={lang === 'ur' ? 'rtl' : 'ltr'} className="mt-3 whitespace-pre-line text-center text-[10px] leading-relaxed text-[var(--muted)]" style={lang === 'ur' ? URDU_FONT : undefined}>
        {ui.goalFooter}
      </p>
    </>
  );
}

function OnlineQuranReader({ lang, onNavigate }: { lang: FaithLang; onNavigate: ModuleProps['onNavigate'] }) {
  const online = useOnlineStatus();
  const [state, setState] = useLocalState<QuranOnlineState>('nova_quran_online_state', DEFAULT_QURAN_ONLINE_STATE);
  const [surahs, setSurahs] = useState<SurahSummary[]>(QUICK_SURAH_INDEX);
  const [surahData, setSurahData] = useState<OnlineSurahData | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [surahFilter, setSurahFilter] = useState('');
  const [log, setLog] = useLocalState<Record<string, number>>('nova_quran_log', {});

  const showEn = lang !== 'ur';
  const showUr = lang !== 'en';
  const activeSurahNum = Math.min(114, Math.max(1, state.lastSurah || 1));

  useEffect(() => {
    let alive = true;
    void fetchAllSurahs().then(res => {
      if (alive && res.list.length > 0) setSurahs(res.list);
    });
    return () => { alive = false; };
  }, []);

  const loadSurah = async (num: number, enEd = state.enEdition, urEd = state.urEdition) => {
    setBusy(true);
    setErr(null);
    const res = await fetchSurahWithTranslations(num, enEd, urEd);
    setBusy(false);
    if (res.ok && res.data) {
      setSurahData(res.data);
      setState(s => ({ ...s, lastSurah: num, enEdition: enEd, urEdition: urEd }));
    } else {
      setErr(res.error || 'Could not load Surah online right now.');
    }
  };

  useEffect(() => {
    void loadSurah(activeSurahNum, state.enEdition, state.urEdition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSurahNum, state.enEdition, state.urEdition]);

  const filteredSurahs = useMemo(() => {
    const q = surahFilter.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(s =>
      String(s.number) === q ||
      s.englishName.toLowerCase().includes(q) ||
      s.englishNameTranslation.toLowerCase().includes(q) ||
      s.name.includes(surahFilter.trim()),
    );
  }, [surahs, surahFilter]);

  const logReadingPage = () => {
    const today = dayKey();
    setLog({ ...log, [today]: (log[today] ?? 0) + 1 });
    addXp(4, 'Online Quran reading');
    toast(lang === 'ur' ? '1 صفحہ تلاوت ریکارڈ ہو گئی' : 'Logged +1 Quran page today');
  };

  return (
    <div className="space-y-3">
      <div className="bento p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--accent-2)]">
              <Globe size={13} /> {lang === 'ur' ? 'آن لائن قرآن ریڈر (تمام 114 سورتیں)' : 'Online Full Quran Reader (114 Surahs)'}
            </p>
            <p className="text-[9.5px] text-[var(--muted)]">
              {online ? 'Connected to AlQuran Cloud & Islamic Network audio' : 'Offline — showing quick list / cached Surahs'}
            </p>
          </div>
          <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <input
            value={surahFilter}
            onChange={e => setSurahFilter(e.target.value)}
            placeholder={lang === 'ur' ? 'سورت تلاش کریں (مثلاً 36 یا Yasin)...' : 'Filter Surah by # or name (e.g. 18, Kahf)...'}
            aria-label="Filter Quran Surah"
            className="field h-9 py-0 text-[10.5px]"
          />
          <select
            value={activeSurahNum}
            aria-label="Choose Surah"
            onChange={e => setState(s => ({ ...s, lastSurah: Number(e.target.value), lastAyah: 1 }))}
            className="field h-9 py-0 text-[10.5px]"
          >
            {(filteredSurahs.length ? filteredSurahs : surahs).map(s => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.englishName} ({s.numberOfAyahs}v) · {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          <select
            value={state.enEdition}
            aria-label="English translation edition"
            onChange={e => setState(s => ({ ...s, enEdition: e.target.value }))}
            className="field h-8 py-0 text-[10px]"
          >
            {QURAN_EN_EDITIONS.map(e => <option key={e.id} value={e.id}>EN: {e.label}</option>)}
          </select>
          <select
            value={state.urEdition}
            aria-label="Urdu translation edition"
            onChange={e => setState(s => ({ ...s, urEdition: e.target.value }))}
            className="field h-8 py-0 text-[10px]"
          >
            {QURAN_UR_EDITIONS.map(e => <option key={e.id} value={e.id}>UR: {e.label}</option>)}
          </select>
          <select
            value={state.reciter}
            aria-label="Quran reciter"
            onChange={e => setState(s => ({ ...s, reciter: e.target.value }))}
            className="field h-8 py-0 text-[10px]"
          >
            {QURAN_RECITERS.map(r => <option key={r.id} value={r.id}>Audio: {r.label}</option>)}
          </select>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
          <div className="flex items-center gap-1">
            <Btn small disabled={activeSurahNum <= 1} onClick={() => setState(s => ({ ...s, lastSurah: Math.max(1, activeSurahNum - 1), lastAyah: 1 }))}>
              <ChevronLeft size={13} /> Prev
            </Btn>
            <Btn small disabled={activeSurahNum >= 114} onClick={() => setState(s => ({ ...s, lastSurah: Math.min(114, activeSurahNum + 1), lastAyah: 1 }))}>
              Next <ChevronRight size={13} />
            </Btn>
            <Btn small variant="soft" onClick={() => void loadSurah(activeSurahNum, state.enEdition, state.urEdition)}>
              <RefreshCw size={11} className={busy ? 'animate-spin' : ''} /> Reload
            </Btn>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setState(s => ({ ...s, showTr: !s.showTr }))}
              className={cn('rounded-lg border px-2 py-1 text-[9px] font-bold', state.showTr ? 'border-[var(--accent-2)]/50 text-[var(--accent-2)]' : 'border-white/10 text-[var(--muted)]')}
            >
              Translit {state.showTr ? 'ON' : 'OFF'}
            </button>
            <Btn small variant="grad" onClick={logReadingPage}>
              <Plus size={11} /> Log Page
            </Btn>
          </div>
        </div>
      </div>

      {/* Online Tilawat Recitation Audio Player */}
      <div className="bento p-3">
        <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--accent-2)]">
          <Volume2 size={13} /> Full Surah Tilawat Audio ({QURAN_RECITERS.find(r => r.id === state.reciter)?.label ?? 'Alafasy'})
        </p>
        <audio
          key={`${activeSurahNum}-${state.reciter}`}
          controls
          preload="none"
          src={buildSurahAudioUrl(activeSurahNum, state.reciter)}
          className="h-9 w-full"
        />
      </div>

      {err && (
        <div role="alert" className="bento border-[var(--warn)]/40 p-3 text-[10.5px] text-[var(--warn)]">
          {err}
        </div>
      )}

      {surahData && (
        <Section title={`${surahData.surah.number}. ${surahData.surah.englishName} · ${surahData.surah.name} (${surahData.surah.numberOfAyahs} Ayahs)`}>
          <div className="mb-2 flex items-center justify-between text-[9.5px] text-[var(--muted)]">
            <span>{surahData.surah.englishNameTranslation} · {surahData.surah.revelationType}</span>
            <span>Bookmarked Ayah #{state.lastAyah || 1}</span>
          </div>
          <div className="space-y-2">
            {surahData.ayahs.map(a => {
              const isBookmarked = state.lastSurah === surahData.surah.number && state.lastAyah === a.numberInSurah;
              return (
                <div key={a.numberInSurah} className={cn('bento p-3', isBookmarked && 'border-[var(--accent-2)]/60')}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/[.06] px-2 py-0.5 text-[9px] font-bold text-[var(--accent-2)]">
                      {surahData.surah.number}:{a.numberInSurah} · Juz {a.juz}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setState(s => ({ ...s, lastSurah: surahData.surah.number, lastAyah: a.numberInSurah }));
                        toast(`Bookmarked ${surahData.surah.englishName} ${surahData.surah.number}:${a.numberInSurah}`);
                      }}
                      className={cn('inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold', isBookmarked ? 'text-[var(--accent-2)]' : 'text-[var(--muted)]')}
                    >
                      <Bookmark size={10} /> {isBookmarked ? 'Saved' : 'Bookmark'}
                    </button>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="mb-2 text-right leading-[2.05]"
                    style={{ fontSize: `${state.arabicSize}px`, fontFamily: "'Traditional Arabic','Amiri','Scheherazade New',serif" }}
                  >
                    {a.ar}
                  </p>
                  {state.showTr && a.tr && <p className="text-[10px] italic text-[var(--accent-2)]">{a.tr}</p>}
                  {showEn && a.en && <p className="mt-1 text-[11.5px] leading-relaxed">{a.en}</p>}
                  {showUr && a.ur && (
                    <p dir="rtl" lang="ur" className={cn('text-right text-[13px] leading-[1.95]', showEn && 'mt-2 border-t border-white/10 pt-1.5')} style={URDU_FONT}>
                      {a.ur}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="Verified Online Quran Sources">
        <div className="space-y-1.5">
          {QURAN_WEB_SOURCES.map(src => {
            const targetUrl = src.url(activeSurahNum);
            return (
              <div key={src.name} className="bento flex items-center justify-between gap-2 p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold">{src.name}</p>
                  <p className="truncate text-[9px] text-[var(--muted)]">{src.desc}</p>
                </div>
                <div className="flex gap-1">
                  <Btn small variant="soft" onClick={() => onNavigate('browser', targetUrl)}>In-App</Btn>
                  <Btn small onClick={() => void openExternalUrl(targetUrl)}><ExternalLink size={11} /></Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
