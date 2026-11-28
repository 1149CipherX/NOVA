import { useEffect, useMemo, useState } from 'react';
import { Compass, Crosshair, MapPin, Navigation, Plus, Trash2, LocateFixed, Ruler, Share2 } from 'lucide-react';
import { getCurrentPositionNative, nativeShareText } from '@/lib/androidBridge';
import { copyText, toast } from '@/lib/utils';
import { ModuleShell, Section, Btn, Chip, Empty, useLocalState, type ModuleProps } from '@/components/ui';

type Point = { id: string; name: string; lat: number; lon: number; savedAt: string };
const rad = (n: number) => n * Math.PI / 180;
function distance(a: Point, b: Point) { const dLat = rad(b.lat-a.lat), dLon = rad(b.lon-a.lon); const x = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2; return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x)); }
const fmt = (n: number) => `${n.toFixed(6)}°`;

export function MapVault({ onBack }: ModuleProps) {
  const [position, setPosition] = useState<Point | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [pins, setPins] = useLocalState<Point[]>('nova_map_pins', []);
  const [name, setName] = useState('My location');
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
      setError(e instanceof Error ? e.message : 'Location could not be read in this WebView.');
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const handler = (e: DeviceOrientationEvent) => { const w = e as DeviceOrientationEvent & { webkitCompassHeading?: number }; const h = typeof w.webkitCompassHeading === 'number' ? w.webkitCompassHeading : (typeof e.alpha === 'number' ? (360-e.alpha)%360 : null); if (h !== null) setHeading(h); };
    if (compassEnabled) window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [compassEnabled]);
  const points = useMemo(() => [...(position ? [position] : []), ...pins], [position, pins]);
  const a = points.find(p => p.id === selectedA), b = points.find(p => p.id === selectedB);
  const save = () => { if (!position) return; const p = { ...position, id: `p-${Date.now()}`, name: name.trim() || 'Saved place' }; setPins(old => [p, ...old].slice(0,100)); setSelectedA(p.id); setName(''); };
  return <ModuleShell title="MapVault" sub="GPS · compass · saved places · distance" onBack={onBack} icon={<Compass size={19}/> }>
    <div className="bento bento-hero mb-3 p-4">
      <div className="flex items-center justify-between"><Chip tone="ok">Device tools</Chip><span className="text-[9px] text-[var(--muted)]">GPS permission required</span></div>
      <div className="mt-3 flex items-center gap-3"><div className="grad grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white"><Crosshair size={27}/></div><div className="min-w-0"><p className="text-[14px] font-bold">Your coordinates</p><p className="text-[10px] text-[var(--muted)]">{position ? 'Position acquired from your device' : 'Get your current GPS position'}</p></div></div>
      {position ? <div className="mt-3 grid grid-cols-2 gap-2"><div className="bento p-2.5"><p className="micro">Latitude</p><p className="tabular text-[13px] font-bold">{fmt(position.lat)}</p></div><div className="bento p-2.5"><p className="micro">Longitude</p><p className="tabular text-[13px] font-bold">{fmt(position.lon)}</p></div></div> : <p className="mt-3 text-[11px] text-[var(--muted)]">Your location stays on this device; NOVA does not upload it.</p>}
      <div className="mt-3 flex flex-wrap gap-2"><Btn variant="grad" onClick={() => void locate()} disabled={busy}><LocateFixed size={14}/>{busy ? 'Locating…' : 'Get location'}</Btn>{position && <><Btn onClick={async () => { if (await copyText(`${position.lat}, ${position.lon}`)) toast('Coordinates copied'); }}><span>Copy coordinates</span></Btn><Btn variant="soft" onClick={() => void nativeShareText({ title: 'GPS Coordinates', text: `${position.lat.toFixed(6)}, ${position.lon.toFixed(6)}` })}><Share2 size={13} /> Share</Btn></>}</div>
      {error && <p role="alert" className="mt-2 text-[10px] text-[var(--bad)]">{error}</p>}
    </div>
    <Section title="Compass">
      <div className="bento flex items-center gap-4 p-4"><div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.03]"><span className="absolute top-1 text-[9px] font-bold text-[var(--muted)]">N</span><Navigation size={34} className="text-[var(--accent-2)] transition-transform" style={{ transform: `rotate(${heading ?? 0}deg)` }}/><span className="absolute bottom-1 text-[9px] text-[var(--muted)]">S</span></div><div className="min-w-0 flex-1"><p className="text-[13px] font-bold">{heading === null ? 'Compass not active' : `${Math.round(heading)}° · ${heading < 22.5 || heading >= 337.5 ? 'North' : heading < 67.5 ? 'NE' : heading < 112.5 ? 'East' : heading < 157.5 ? 'SE' : heading < 202.5 ? 'South' : heading < 247.5 ? 'SW' : heading < 292.5 ? 'West' : 'NW'}`}</p><p className="mt-1 text-[10px] text-[var(--muted)]">Accuracy depends on your phone's sensors and calibration.</p><Btn small className="mt-2" onClick={async () => { const d = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> }; try { if (d.requestPermission && await d.requestPermission() !== 'granted') { setError('Motion sensor permission denied.'); return; } setCompassEnabled(true); } catch { setError('Compass permission could not be requested in this browser.'); } }}>Enable compass</Btn></div></div>
    </Section>
    <Section title="Save this place">
      <div className="bento p-3"><input className="field mb-2" value={name} onChange={e=>setName(e.target.value)} placeholder="Place name" aria-label="Place name"/><Btn variant="grad" className="w-full" onClick={save} disabled={!position}><Plus size={14}/>Save current coordinates</Btn>{!position && <p className="mt-2 text-[10px] text-[var(--muted)]">Get your location first to save it.</p>}</div>
    </Section>
    <Section title="Distance calculator">
      <div className="bento space-y-2 p-3"><label className="block"><span className="micro">From</span><select className="field mt-1" value={selectedA} onChange={e=>setSelectedA(e.target.value)}><option value="">Choose a saved point</option>{points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label className="block"><span className="micro">To</span><select className="field mt-1" value={selectedB} onChange={e=>setSelectedB(e.target.value)}><option value="">Choose another point</option>{points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>{a && b && a.id !== b.id ? <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] p-3"><p className="micro">Straight-line distance</p><p className="text-[22px] font-black tabular">{distance(a,b).toFixed(3)} km</p><p className="text-[10px] text-[var(--muted)]">{(distance(a,b)*1000).toFixed(0)} metres · Haversine estimate</p></div> : <p className="text-[10px] text-[var(--muted)]">Save at least two different points to calculate distance.</p>}</div>
    </Section>
    <Section title={`Saved places · ${pins.length}`}>
      {pins.length ? <div className="space-y-2">{pins.map(p=><div key={p.id} className="bento flex items-center gap-2 p-3"><MapPin size={16} className="text-[var(--accent-2)]"/><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold">{p.name}</p><p className="text-[9px] text-[var(--muted)] tabular">{p.lat.toFixed(5)}, {p.lon.toFixed(5)}</p></div><button aria-label={`Delete ${p.name}`} onClick={()=>setPins(old=>old.filter(x=>x.id!==p.id))} className="p-2 text-[var(--muted)]"><Trash2 size={14}/></button></div>)}</div> : <Empty icon={<MapPin/>} title="No saved places yet" body="Capture a GPS location and save it here. Your list is stored locally."/>}
    </Section>
    <p className="px-1 text-[9px] leading-relaxed text-[var(--muted)]"><Ruler size={10} className="mr-1 inline"/>MapVault currently provides GPS and compass utilities, not downloadable map tiles or turn-by-turn navigation. GPS and sensors may require a secure origin or native Android WebView permissions.</p>
  </ModuleShell>;
}
