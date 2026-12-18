import { useEffect, useMemo, useState } from 'react';
import { Compass, Crosshair, Download, MapPin, Plus, Trash2, LocateFixed, Ruler, Share2 } from 'lucide-react';
import { getCurrentPositionNative, nativeShareText } from '@/lib/androidBridge';
import { copyText, download, toast } from '@/lib/utils';
import { ModuleShell, Section, Btn, Chip, Empty, useLocalState, type ModuleProps } from '@/components/ui';
import { useBrand } from '@/lib/brand';

type Point = { id: string; name: string; lat: number; lon: number; savedAt: string };
const rad = (n: number) => n * Math.PI / 180;
function distance(a: Point, b: Point) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
function bearingDeg(a: Point, b: Point): number {
  const f1 = rad(a.lat), f2 = rad(b.lat), dl = rad(b.lon - a.lon);
  const y = Math.sin(dl) * Math.cos(f2);
  const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
function cardinal(deg: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
}
const fmt = (n: number) => `${n.toFixed(6)}°`;

const PRESET_CITIES: { name: string; lat: number; lon: number }[] = [
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011 },
  { name: 'Lahore', lat: 31.5204, lon: 74.3587 },
  { name: 'Makkah', lat: 21.4225, lon: 39.8262 },
];

export function MapVault({ onBack }: ModuleProps) {
  const brand = useBrand();
  const [position, setPosition] = useState<Point | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [sensorKind, setSensorKind] = useState<string>('');
  const [pins, setPins] = useLocalState<Point[]>('nova_map_pins', []);
  const [name, setName] = useState('My location');
  const [manualName, setManualName] = useState('');
  const [manualLat, setManualLat] = useState('');
  const [manualLon, setManualLon] = useState('');
  const [selectedA, setSelectedA] = useState('');
  const [selectedB, setSelectedB] = useState('');
  const [compassEnabled, setCompassEnabled] = useState(false);

  const locate = async () => {
    setBusy(true); setError('');
    try {
      const coords = await getCurrentPositionNative({ enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
      const point = { id: `p-${Date.now()}`, name: 'Current location', lat: coords.latitude, lon: coords.longitude, savedAt: new Date().toISOString() };
      setPosition(point);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Location could not be read on this device.');
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (!compassEnabled) return;
    let sawAbsolute = false;
    const handleAbs = (e: DeviceOrientationEvent) => {
      if (typeof e.alpha === 'number') {
        sawAbsolute = true;
        setHeading((360 - e.alpha) % 360);
        setSensorKind('Absolute magnetometer');
      }
    };
    const handleRel = (e: DeviceOrientationEvent) => {
      if (sawAbsolute) return;
      const w = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      const h = typeof w.webkitCompassHeading === 'number' ? w.webkitCompassHeading : (typeof e.alpha === 'number' ? (360 - e.alpha) % 360 : null);
      if (h !== null) {
        setHeading(h);
        setSensorKind(typeof w.webkitCompassHeading === 'number' ? 'WebKit Compass' : 'Gyro azimuth');
      }
    };
    window.addEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleAbs as EventListener, true);
    window.addEventListener('deviceorientation', handleRel, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleAbs as EventListener, true);
      window.removeEventListener('deviceorientation', handleRel, true);
    };
  }, [compassEnabled]);

  const points = useMemo(() => [...(position ? [position] : []), ...pins], [position, pins]);
  const a = points.find(p => p.id === selectedA), b = points.find(p => p.id === selectedB);

  const save = () => {
    if (!position) return;
    const p = { ...position, id: `p-${Date.now()}`, name: name.trim() || 'Saved place' };
    setPins(old => [p, ...old].slice(0, 100));
    setSelectedA(p.id);
    setName('');
    toast('GPS pin saved');
  };

  const addManualPin = (label: string, latStr: string, lonStr: string) => {
    const lat = Number(latStr);
    const lon = Number(lonStr);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      toast('Invalid coordinates', { body: 'Latitude must be -90..90 and Longitude -180..180.' });
      return;
    }
    const p: Point = { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, name: label.trim() || 'Custom pin', lat, lon, savedAt: new Date().toISOString() };
    setPins(old => [p, ...old].slice(0, 100));
    setSelectedB(prev => prev || p.id);
    setManualName(''); setManualLat(''); setManualLon('');
    toast(`Pinned ${p.name}`);
  };

  return <ModuleShell title="MapVault" sub="GPS · true North compass · pins · bearing & distance" onBack={onBack} icon={<Compass size={19}/> }>
    <div className="bento bento-hero mb-3 p-4">
      <div className="flex items-center justify-between"><Chip tone="ok">Device tools</Chip><span className="text-[9px] text-[var(--muted)]">GPS permission required</span></div>
      <div className="mt-3 flex items-center gap-3"><div className="grad grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white"><Crosshair size={27}/></div><div className="min-w-0"><p className="text-[14px] font-bold">Your coordinates</p><p className="text-[10px] text-[var(--muted)]">{position ? 'Position acquired from your device' : 'Get your current GPS position'}</p></div></div>
      {position ? <div className="mt-3 grid grid-cols-2 gap-2"><div className="bento p-2.5"><p className="micro">Latitude</p><p className="tabular text-[13px] font-bold">{fmt(position.lat)}</p></div><div className="bento p-2.5"><p className="micro">Longitude</p><p className="tabular text-[13px] font-bold">{fmt(position.lon)}</p></div></div> : <p className="mt-3 text-[11px] text-[var(--muted)]">Your location stays on this device; {brand('NOVA does not upload it.')}</p>}
      <div className="mt-3 flex flex-wrap gap-2"><Btn variant="grad" onClick={() => void locate()} disabled={busy}><LocateFixed size={14}/>{busy ? 'Locating…' : 'Get location'}</Btn>{position && <><Btn onClick={async () => { if (await copyText(`${position.lat}, ${position.lon}`)) toast('Coordinates copied'); }}><span>Copy coordinates</span></Btn><Btn variant="soft" onClick={() => void nativeShareText({ title: 'GPS Coordinates', text: `${position.lat.toFixed(6)}, ${position.lon.toFixed(6)}` })}><Share2 size={13} /> Share</Btn></>}</div>
      {error && <p role="alert" className="mt-2 text-[10px] text-[var(--bad)]">{error}</p>}
    </div>
    <Section title="Compass">
      <div className="bento flex items-center gap-4 p-4">
        <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.03]">
          <span className="absolute top-1 text-[9px] font-bold text-[var(--accent-2)]">N</span>
          <span className="absolute right-1.5 text-[8px] font-semibold text-[var(--muted)]">E</span>
          <span className="absolute bottom-1 text-[8px] text-[var(--muted)]">S</span>
          <span className="absolute left-1.5 text-[8px] font-semibold text-[var(--muted)]">W</span>
          <svg viewBox="0 0 40 40" className="h-14 w-14 transition-transform duration-150" style={{ transform: `rotate(${heading ?? 0}deg)` }} aria-hidden>
            <polygon points="20,4 25,20 20,17 15,20" fill="#22d3ee" />
            <polygon points="20,36 25,20 20,23 15,20" fill="rgba(255,255,255,0.28)" />
            <circle cx="20" cy="20" r="2.2" fill="#ffffff" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold">{heading === null ? 'Compass not active' : `${Math.round(heading)}° · ${cardinal(heading)}`}</p>
          <p className="mt-1 text-[10px] text-[var(--muted)]">{sensorKind || 'Accuracy depends on magnetometer calibration (move phone in a figure-8).'}</p>
          <Btn small className="mt-2" onClick={async () => { const d = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> }; try { if (d.requestPermission && await d.requestPermission() !== 'granted') { setError('Motion sensor permission denied.'); return; } setCompassEnabled(e => !e); } catch { setError('Compass sensor unavailable on this device.'); } }}>
            {compassEnabled ? 'Pause compass' : 'Enable compass'}
          </Btn>
        </div>
      </div>
    </Section>
    <Section title="Save GPS or Manual Coordinates">
      <div className="bento space-y-2.5 p-3">
        <div>
          <input className="field mb-2" value={name} onChange={e=>setName(e.target.value)} placeholder="GPS pin label" aria-label="Place name"/>
          <Btn variant="grad" className="w-full" onClick={save} disabled={!position}><Plus size={14}/>Save current GPS coordinates</Btn>
        </div>
        <div className="border-t border-white/10 pt-2.5 space-y-2">
          <p className="micro">Add manual coordinates</p>
          <div className="grid grid-cols-3 gap-1.5">
            <input className="field text-[11px]" value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Label" aria-label="Manual pin name" />
            <input className="field font-mono text-[11px]" value={manualLat} onChange={e => setManualLat(e.target.value)} placeholder="Lat (33.68)" aria-label="Latitude" />
            <input className="field font-mono text-[11px]" value={manualLon} onChange={e => setManualLon(e.target.value)} placeholder="Lon (73.05)" aria-label="Longitude" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn small variant="soft" onClick={() => addManualPin(manualName, manualLat, manualLon)}><Plus size={12} /> Add Manual Pin</Btn>
            {PRESET_CITIES.map(c => (
              <button key={c.name} type="button" onClick={() => addManualPin(c.name, String(c.lat), String(c.lon))} className="rounded-lg border border-white/10 px-2 py-1 text-[9.5px] text-[var(--accent-2)]">+ {c.name}</button>
            ))}
          </div>
        </div>
      </div>
    </Section>
    <Section title="Distance &amp; Bearing Calculator">
      <div className="bento space-y-2 p-3">
        <label className="block"><span className="micro">From</span><select className="field mt-1" value={selectedA} onChange={e=>setSelectedA(e.target.value)}><option value="">Choose a saved point</option>{points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="block"><span className="micro">To</span><select className="field mt-1" value={selectedB} onChange={e=>setSelectedB(e.target.value)}><option value="">Choose another point</option>{points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        {a && b && a.id !== b.id ? (
          <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] p-3">
            <p className="micro">Straight-line distance &amp; heading</p>
            <p className="text-[22px] font-black tabular">{distance(a, b).toFixed(3)} km</p>
            <p className="text-[10px] text-[var(--muted)]">
              {(distance(a, b) * 1000).toFixed(0)} m · Bearing: <b className="text-[var(--accent-2)]">{Math.round(bearingDeg(a, b))}° ({cardinal(bearingDeg(a, b))})</b>
            </p>
          </div>
        ) : <p className="text-[10px] text-[var(--muted)]">Save or add at least two points to measure distance &amp; compass bearing.</p>}
      </div>
    </Section>
    <Section title={`Saved places · ${pins.length}`} right={pins.length > 0 && <Btn small onClick={() => download('nova-mapvault-pins.json', JSON.stringify(pins, null, 2), 'application/json')}><Download size={11} /> Export</Btn>}>
      {pins.length ? <div className="space-y-2">{pins.map(p=><div key={p.id} className="bento flex items-center gap-2 p-3"><MapPin size={16} className="text-[var(--accent-2)]"/><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold">{p.name}</p><p className="text-[9px] text-[var(--muted)] tabular">{p.lat.toFixed(5)}, {p.lon.toFixed(5)}</p></div><button aria-label={`Delete ${p.name}`} onClick={()=>setPins(old=>old.filter(x=>x.id!==p.id))} className="p-2 text-[var(--muted)]"><Trash2 size={14}/></button></div>)}</div> : <Empty icon={<MapPin/>} title="No saved places yet" body="Capture GPS or add manual coordinates above. Stored locally."/>}
    </Section>
    <p className="px-1 text-[9px] leading-relaxed text-[var(--muted)]"><Ruler size={10} className="mr-1 inline"/>MapVault provides GPS coordinates, true North compass heading, bearing, and Haversine distances offline on Android.</p>
  </ModuleShell>;
}
