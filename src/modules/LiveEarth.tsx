import { Globe2, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Chip, Btn, Modal, ModuleShell, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { EARTH_EXTRA, EARTH_NOTES } from '@/data/expansions/earthExtra';
import { NET_PROVIDERS, useOnlineStatus } from '@/lib/netClient';
import { fetchLiveEarth, type LiveEarthCache } from '@/lib/online';
import { getBatterySaverStatus } from '@/lib/reminders';
import { fmtNum, toast } from '@/lib/utils';

const EPOCH = Date.UTC(2026, 0, 1);
type Counter = [string, number, number, string]; // label, base at epoch, per-second rate, unit

const EARTH: { domain: string; counters: Counter[] }[] = [
  { domain: 'People', counters: [['World population', 8160000000, 2.2, 'people'], ['Births this year', 0, 4.2, 'births'], ['Deaths this year', 0, 2.0, 'deaths'], ['Urban residents', 4700000000, 1.6, 'people'], ['Pakistan population (est.)', 255000000, 0.16, 'people'], ['Students worldwide', 1600000000, 0.5, 'learners'], ['Internet users', 5800000000, 2.5, 'people'], ['Smartphones active', 7200000000, 2.1, 'devices'], ['Books published (year)', 0, 0.07, 'titles'], ['Languages spoken', 7164, 0, 'living languages'], ['Daily flights boarded', 0, 145, 'passengers']] },
  { domain: 'Environment', counters: [['CO₂ emitted (year)', 0, 1268, 'tonnes'], ['Forest lost (year)', 0, 0.317, 'hectares'], ['Trees planted (year, est.)', 0, 60, 'trees'], ['Solar capacity', 2100000, 0.012, 'MW'], ['Wind capacity', 1150000, 0.004, 'MW'], ['EVs on roads', 58000000, 0.45, 'vehicles'], ['Ocean plastic (year)', 0, 0.35, 'tonnes'], ['Protected land', 17.2, 0.000000001, '% of land'], ['Species described', 2100000, 0.0006, 'species'], ['Ice lost (year, est.)', 0, 8500, 'tonnes']] },
  { domain: 'Energy', counters: [['Electricity used (year)', 0, 920000, 'MWh'], ['Oil consumed (year)', 0, 1850, 'barrels'], ['Gas consumed (year)', 0, 130000, 'm³'], ['Renewable share', 31.5, 0.00000001, '%'], ['Nuclear reactors', 440, 0, 'units'], ['Solar panels made (year)', 0, 32, 'panels'], ['Grid batteries', 120000, 0.004, 'MWh'], ['Homes electrified (year)', 0, 2.4, 'homes'], ['Energy research papers (year)', 0, 0.02, 'papers'], ['Fusion experiments run (year)', 0, 0.001, 'shots']] },
  { domain: 'Digital', counters: [['Emails sent (year)', 0, 11000000, 'emails'], ['Google searches (year)', 0, 99000, 'searches'], ['Videos streamed (year)', 0, 30000, 'hours'], ['Web pages', 62000000000, 12, 'pages'], ['GitHub pushes (year)', 0, 30, 'pushes'], ['Data created (year)', 0, 12000000, 'GB'], ['Podcasts published', 6000000, 0.02, 'episodes'], ['Apps available', 5800000, 0.006, 'apps'], ['Passwords leaked (cumulative, est.)', 16000000000, 8, 'records'], ['Open-source repos', 420000000, 1.2, 'repos'], ['Messages encrypted E2E (year)', 0, 1450000, 'messages']] },
  { domain: 'Space', counters: [['Satellites active', 11500, 0.0003, 'satellites'], ['Starlink units', 7200, 0.0002, 'satellites'], ['ISS orbits (year)', 0, 0.00018, 'orbits'], ['Mars rovers driving', 2, 0, 'rovers'], ['Exoplanets confirmed', 6100, 0.00002, 'planets'], ['Astronauts in orbit now', 11, 0, 'humans'], ['Launches (year)', 0, 0.0000085, 'launches'], ['Space debris tracked', 36000, 0.00005, 'objects'], ['Voyager 1 distance', 24800000000, 17, 'km'], ['Moon landings attempted (year)', 0, 0.0000004, 'missions']] },
  { domain: 'Health', counters: [['Heartbeats (all humans, year)', 0, 3000000000, 'beats'], ['Steps walked (all humans, year)', 0, 18000000, 'steps'], ['Vaccines given (year)', 0, 130, 'doses'], ['Surgeries (year, est.)', 0, 10, 'procedures'], ['Blood donations (year)', 0, 3.7, 'donations'], ['Medical papers (year)', 0, 0.05, 'papers'], ['Hospital beds', 19000000, 0.01, 'beds'], ['Health workers', 67000000, 0.05, 'people'], ['Antibiotic courses (year)', 0, 1400, 'courses'], ['Sleep hours (all humans, year)', 0, 20000000, 'hours'], ['Neurons firing per brain (ref)', 86000000000, 0, 'neurons']] },
  { domain: 'Food', counters: [['Meals eaten (year)', 0, 280000, 'meals'], ['Rice harvested (year)', 0, 16500, 'tonnes'], ['Wheat harvested (year)', 0, 25000, 'tonnes'], ['Tea cups (year)', 0, 220000, 'cups'], ['Coffee cups (year)', 0, 82000, 'cups'], ['Bananas grown (year)', 0, 4300, 'tonnes'], ['Milk produced (year)', 0, 28000, 'litres'], ['Eggs laid (year)', 0, 46000, 'eggs'], ['Food wasted (year)', 0, 41000, 'tonnes'], ['Rotis made in Pakistan (year, est.)', 0, 28000, 'rotis']] },
  { domain: 'Water', counters: [['Freshwater used (year)', 0, 130000, 'm³'], ['Showers taken (year)', 0, 20000, 'showers'], ['Desalinated water (year)', 0, 3200, 'm³'], ['Rain falling now (global)', 0, 16000000, 'tonnes'], ['Rivers monitored', 30000, 0, 'gauges'], ['Oceans', 5, 0, 'oceans'], ['Coral reefs at risk', 75, 0.0000000001, '%'], ['Bottled water sold (year)', 0, 19000, 'litres'], ['Dams operating', 60000, 0.00002, 'dams'], ['Glaciers tracked', 220000, 0, 'glaciers']] },
  { domain: 'Transport', counters: [['Flights in the air now', 13000, 0, 'planes'], ['Flights (year)', 0, 0.0012, 'flights'], ['Cars produced (year)', 0, 0.0029, 'cars'], ['Bicycles made (year)', 0, 0.0045, 'bikes'], ['Metro rides (year)', 0, 1900, 'rides'], ['Shipping containers moved (year)', 0, 0.008, 'TEU'], ['Elevators running', 20000000, 0.01, 'lifts'], ['Trains running now', 90000, 0, 'trains'], ['Rickshaws in Pakistan (est.)', 800000, 0.003, 'rickshaws'], ['KMs of road built (year)', 0, 0.35, 'km']] },
  { domain: 'Pakistan', counters: [['FBISE candidates (2027 est.)', 230000, 0, 'students'], ['Universities (HEC recognised)', 260, 0.000001, 'institutions'], ['Metrobus rides (year, est.)', 0, 12, 'rides'], ['Freelancers (est.)', 2500000, 0.01, 'people'], ['IT exports (year)', 0, 110, 'USD'], ['Mangoes harvested (year)', 0, 57, 'tonnes'], ['Cricket matches (year)', 0, 0.0001, 'matches'], ['Truck art painted (year, est.)', 0, 0.05, 'trucks'], ['Chai cups (year, est.)', 0, 12000, 'cups'], ['K2 height', 8611, 0, 'metres'], ['Indus basin length', 3180, 0, 'km']] },
];
const EARTH_ALL = [...EARTH, ...EARTH_EXTRA];
const fmtRate = (r: number) =>
  r === 0 ? 'constant'
    : r >= 1 ? `${fmtNum(r)} / second`
      : r * 60 >= 1 ? `${fmtNum(r * 60)} / minute`
        : r * 3600 >= 1 ? `${fmtNum(r * 3600)} / hour`
          : `${fmtNum(r * 86400)} / day`;
const quakeAgo = (ms: number): string => {
  if (!ms) return '';
  const diff = Math.max(0, Date.now() - ms);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h ? `${h}h ${m}m ago` : `${m}m ago`;
};

export function LiveEarth({ onBack }: ModuleProps) {
  const [domain, setDomain] = useState(0);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<{ d: string; c: Counter } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 60 | 3600 | 86400>(1);
  const [simOffsetSec, setSimOffsetSec] = useState(0);
  const [customCounters, setCustomCounters] = useLocalState<Counter[]>('nova_earth_custom', []);
  const [addingCustom, setAddingCustom] = useState(false);
  const [cLabel, setCLabel] = useState('');
  const [cBase, setCBase] = useState('0');
  const [cRate, setCRate] = useState('1');
  const [cUnit, setCUnit] = useState('items');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [saverActive, setSaverActive] = useState(() => getBatterySaverStatus().active);
  const online = useOnlineStatus();
  const earthAbortRef = useRef<AbortController | null>(null);
  const [liveData, setLiveData] = useState<LiveEarthCache | null>(() => {
    try {
      const raw = localStorage.getItem('nova_live_earth_cache');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const sync = () => setSaverActive(getBatterySaverStatus().active);
    window.addEventListener('nova:battery-saver', sync);
    window.addEventListener('nova:settings', sync);
    return () => {
      window.removeEventListener('nova:battery-saver', sync);
      window.removeEventListener('nova:settings', sync);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const stepMs = saverActive ? 3000 : 1000;
    const stepSec = saverActive ? 3 : 1;
    const t = setInterval(() => {
      setNow(Date.now());
      if (speed !== 1) setSimOffsetSec(o => o + (speed - 1) * stepSec);
    }, stepMs);
    return () => clearInterval(t);
  }, [paused, speed, saverActive]);

  useEffect(() => () => { earthAbortRef.current?.abort(); }, []);

  useEffect(() => {
    const onBootFeed = (ev: Event) => {
      const d = (ev as CustomEvent<typeof liveData>).detail;
      if (d) setLiveData(d);
    };
    window.addEventListener('nova:live-earth', onBootFeed);
    const age = liveData?.fetchedIso ? Date.now() - Date.parse(liveData.fetchedIso) : Infinity;
    if (online && (!liveData || age > 30 * 60_000)) {
      void fetchLiveFeeds();
    }
    return () => window.removeEventListener('nova:live-earth', onBootFeed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const fetchLiveFeeds = async () => {
    earthAbortRef.current?.abort();
    const ctrl = new AbortController();
    earthAbortRef.current = ctrl;
    setLiveLoading(true);
    setLiveError('');
    try {
      const next = await fetchLiveEarth(ctrl.signal);
      if (ctrl.signal.aborted) return;
      try { localStorage.setItem('nova_live_earth_cache', JSON.stringify(next)); } catch { /* storage full */ }
      setLiveData(next);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setLiveError(e instanceof Error ? e.message : 'Unable to fetch live telemetry.');
    } finally {
      if (!ctrl.signal.aborted) setLiveLoading(false);
    }
  };

  const domainsAll = useMemo(
    () => (customCounters.length ? [...EARTH_ALL, { domain: 'Custom', counters: customCounters }] : EARTH_ALL),
    [customCounters],
  );
  const safeDomainIdx = domain >= domainsAll.length ? 0 : domain;
  const elapsed = (now - EPOCH) / 1000 + simOffsetSec;
  const total = domainsAll.reduce((a, d) => a + d.counters.length, 0);
  const query = q.trim().toLowerCase();
  const rows = query
    ? domainsAll.flatMap(d => d.counters.filter(c => (c[0] + ' ' + c[3] + ' ' + d.domain).toLowerCase().includes(query)).map(c => ({ d: d.domain, c })))
    : domainsAll[safeDomainIdx].counters.map(c => ({ d: domainsAll[safeDomainIdx].domain, c }));
  const dayStart = new Date(now); dayStart.setHours(0, 0, 0, 0);
  const sinceMidnight = (now - dayStart.getTime()) / 1000 + simOffsetSec;
  const note = sel ? EARTH_NOTES[sel.d] : EARTH_NOTES[domainsAll[safeDomainIdx].domain];

  return (
    <ModuleShell
      title="Live Earth"
      sub={`${total} counters · ${domainsAll.length} domains · ${saverActive ? 'eco 3s saver tick' : 'live feeds + model'}`}
      onBack={onBack}
      icon={<Globe2 size={17} />}
    >
      <div className="bento mb-2.5 space-y-2 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="micro text-[var(--accent-2)]">Live public telemetry (USGS · ISS · NOAA)</p>
              <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
            </div>
            <p className="text-[10px] text-[var(--muted)]">{liveData ? `Updated at ${liveData.fetchedAt}` : 'Tap Fetch Live when online, or add custom counters below'}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Btn small variant="soft" onClick={() => setAddingCustom(true)}><Plus size={12} /> Counter</Btn>
            {liveLoading ? (
              <Btn small variant="danger" onClick={() => earthAbortRef.current?.abort()}>Cancel</Btn>
            ) : (
              <Btn small variant="grad" disabled={!online} onClick={() => void fetchLiveFeeds()}>Fetch Live</Btn>
            )}
          </div>
        </div>
        {liveLoading && (
          <p className="text-[10px] text-[var(--accent-2)]">Fetching ISS orbit, NOAA Kp index &amp; USGS seismic feed…</p>
        )}
        <p className="text-[9px] text-[var(--muted)]">
          <b>External requests:</b> Queries <code>{NET_PROVIDERS['usgs-quakes'].host}</code>, <code>{NET_PROVIDERS.wheretheiss.host}</code> &amp; <code>{NET_PROVIDERS['noaa-swpc'].host}</code> when online (auto-refreshes if older than 30 min, no personal data sent).
        </p>
        {liveError && <p className="text-[10px] text-[var(--warn)]">{liveError}</p>}
        {liveData && (
          <>
            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
              {liveData.iss && (
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">ISS Live Orbit</p>
                  <p className="mt-0.5 font-mono font-bold text-[var(--accent-2)]">{liveData.iss.lat}°, {liveData.iss.lon}°</p>
                  <p className="text-[9px] text-[var(--muted)]">{liveData.iss.altKm} km alt · {liveData.iss.velKmh.toLocaleString()} km/h · {liveData.iss.visibility}</p>
                </div>
              )}
              {liveData.quakeCount24h !== undefined && (
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">M2.5+ Quakes (24h)</p>
                  <p className="mt-0.5 font-mono font-bold text-[var(--warn)]">{liveData.quakeCount24h} events</p>
                  {liveData.topQuake && <p className="truncate text-[9px] text-[var(--muted)]">Max M{liveData.topQuake.mag.toFixed(1)} · {liveData.topQuake.place}</p>}
                </div>
              )}
              {liveData.space && (
                <div className="rounded-lg border border-white/10 bg-white/[.03] p-2">
                  <p className="micro">Geomagnetic Kp</p>
                  <p className="mt-0.5 font-mono font-bold text-[var(--accent-2)]">Kp {liveData.space.kp.toFixed(1)} · <span className="text-[var(--ink)]">{liveData.space.label}</span></p>
                  {liveData.space.timeTag && <p className="truncate text-[9px] text-[var(--muted)]">NOAA SWPC · {liveData.space.timeTag.replace('T', ' ')} UTC</p>}
                </div>
              )}
            </div>
            {liveData.quakes && liveData.quakes.length > 0 && (
              <div className="pt-1">
                <p className="micro mb-1">Strongest quakes · last 24h</p>
                <div className="space-y-1">
                  {liveData.quakes.slice(0, 5).map((q, i) => (
                    <div key={`${q.time}-${i}`} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[.02] px-2 py-1 text-[9.5px]">
                      <span className="w-9 shrink-0 font-mono font-bold text-[var(--warn)]">M{q.mag.toFixed(1)}</span>
                      <span className="min-w-0 flex-1 truncate">{q.place}</span>
                      <span className="shrink-0 text-[8px] text-[var(--muted)]">{q.depthKm !== undefined ? `${q.depthKm} km · ` : ''}{quakeAgo(q.time)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mb-2 flex items-center gap-1.5">
        <Btn small onClick={() => setPaused(p => !p)}>{paused ? <Play size={12} /> : <Pause size={12} />} {paused ? 'Resume' : 'Pause'}</Btn>
        {([1, 60, 3600, 86400] as const).map(sp => (
          <button key={sp} type="button" onClick={() => setSpeed(sp)} className={cn('min-h-8 flex-1 rounded-lg border text-[9.5px] font-bold', speed === sp ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>
            {sp === 1 ? '1×' : sp === 60 ? '60×' : sp === 3600 ? '1h/s' : '1d/s'}
          </button>
        ))}
        {simOffsetSec !== 0 && <Btn small onClick={() => setSimOffsetSec(0)} ariaLabel="Reset speed offset"><RotateCcw size={12} /></Btn>}
      </div>

      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search all counters…" className="field mb-2" aria-label="Search counters" />
      <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {domainsAll.map((d, i) => (
          <button key={d.domain} onClick={() => { setDomain(i); setQ(''); }} className={cn('min-h-9 shrink-0 rounded-lg border px-3 text-[10.5px] font-bold', !query && safeDomainIdx === i ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}>{d.domain}</button>
        ))}
      </div>
      {!query && <p className="mb-2 text-[10px] leading-snug text-[var(--muted)]">{note?.about ?? 'Offline deterministic projection counters & user-defined trackers.'}</p>}
      {rows.length === 0 && <p className="bento p-4 text-center text-[11px] text-[var(--muted)]">No counters match “{q}”.</p>}
      <div className="grid grid-cols-2 gap-1.5">
        {rows.map(({ d, c }) => (
          <button key={d + c[0]} onClick={() => setSel({ d, c })} className="bento bento-stat min-w-0 overflow-hidden text-left" aria-label={`Details for ${c[0]}`}>
            <p className="grad-text break-words text-[14.5px] font-bold leading-tight tabular sm:text-[15.5px]">{fmtNum(c[1] + c[2] * elapsed)}</p>
            <p className="mt-0.5 truncate text-[8.5px] uppercase tracking-wider text-[var(--muted)]">{c[3]}</p>
            <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-tight">{c[0]}</p>
          </button>
        ))}
      </div>
      <Modal open={addingCustom} onClose={() => setAddingCustom(false)} title="Add custom counter">
        <div className="space-y-2.5">
          <input value={cLabel} onChange={e => setCLabel(e.target.value)} placeholder="Counter name (e.g. Pages revised)" className="field" aria-label="Custom counter name" />
          <div className="grid grid-cols-3 gap-2">
            <input type="number" value={cBase} onChange={e => setCBase(e.target.value)} placeholder="Base" className="field" aria-label="Base value" />
            <input type="number" step="any" value={cRate} onChange={e => setCRate(e.target.value)} placeholder="Per sec" className="field" aria-label="Rate per second" />
            <input value={cUnit} onChange={e => setCUnit(e.target.value)} placeholder="Unit" className="field" aria-label="Unit" />
          </div>
          <Btn variant="grad" className="w-full" onClick={() => {
            if (!cLabel.trim()) return;
            setCustomCounters([...customCounters, [cLabel.trim(), Number(cBase) || 0, Number(cRate) || 0, cUnit.trim() || 'units']]);
            setCLabel(''); setAddingCustom(false); toast('Custom counter added');
          }}>Save counter</Btn>
        </div>
      </Modal>
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.c[0] ?? ''}>
        {sel && (
          <div>
            <p className="grad-text break-words text-[22px] font-bold leading-tight tabular sm:text-[24px]">{fmtNum(sel.c[1] + sel.c[2] * elapsed)}</p>
            <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{sel.c[3]} · model value</p>
            <div className="bento mt-3 divide-y divide-white/[.05]">
              {[
                ['Domain', sel.d],
                ['Model rate', fmtRate(sel.c[2])],
                ['Baseline (1 Jan 2026)', fmtNum(sel.c[1])],
                ['Since midnight (model)', sel.c[2] === 0 ? '—' : fmtNum(sel.c[2] * sinceMidnight)],
                ['Per hour', sel.c[2] === 0 ? '—' : fmtNum(sel.c[2] * 3600)],
                ['Per day', sel.c[2] === 0 ? '—' : fmtNum(sel.c[2] * 86400)],
                ['Per year', sel.c[2] === 0 ? '—' : fmtNum(sel.c[2] * 31536000)],
              ].map(([l, v]) => <div key={l} className="flex items-start justify-between gap-3 px-3 py-2"><span className="shrink-0 text-[10.5px] text-[var(--muted)]">{l}</span><span className="min-w-0 break-words text-right text-[10.5px] font-semibold tabular">{v}</span></div>)}
            </div>
            {sel.d === 'Custom' && (
              <Btn variant="danger" className="mt-3 w-full" onClick={() => {
                setCustomCounters(customCounters.filter(x => x[0] !== sel.c[0]));
                setSel(null);
              }}>Delete custom counter</Btn>
            )}
            <p className="mt-3 text-[10.5px] leading-relaxed text-[var(--muted)]">{EARTH_NOTES[sel.d]?.about}</p>
            {EARTH_NOTES[sel.d]?.real.length ? (
              <div className="mt-3">
                <p className="micro mb-1.5">Real data (needs network)</p>
                <div className="space-y-1.5">
                  {EARTH_NOTES[sel.d].real.map(r => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="bento bento-tile block p-2.5 text-[11.5px] font-semibold text-[var(--accent-2)]">{r.t}</a>)}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </Modal>
    </ModuleShell>
  );
}

export default LiveEarth;
