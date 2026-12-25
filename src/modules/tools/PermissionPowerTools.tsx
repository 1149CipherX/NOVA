// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · PERMISSION POWER TOOLS (Torch/Lamp, Mic dB Meter, GPS Radar & Level)
// Uses declared Android/WebView permissions: CAMERA, RECORD_AUDIO,
// ACCESS_FINE_LOCATION, WAKE_LOCK, and VIBRATE cleanly offline.
// ═════════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from 'react';
import { getNovaNativeBridge } from '@/lib/androidBridge';
import { sfx } from '@/lib/sfx';
import { toast } from '@/lib/utils';
import { Btn, Chip, Toggle } from '@/components/ui';

export function ToolTorchAndLamp() {
  const [torchOn, setTorchOn] = useState(false);
  const [torchErr, setTorchErr] = useState('');
  const [lampOn, setLampOn] = useState(false);
  const [lampColor, setLampColor] = useState('#fef3c7');
  const [wakeOn, setWakeOn] = useState(false);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);

  const toggleHardwareTorch = async () => {
    setTorchErr('');
    const next = !torchOn;
    const bridge = getNovaNativeBridge();
    if (bridge?.searchYouTubeNative) {
      try {
        const res = JSON.parse(bridge.searchYouTubeNative(next ? 'on' : 'off', 'device_torch') || '{}') as { ok?: boolean; torchOn?: boolean; error?: string };
        if (res.ok) {
          setTorchOn(Boolean(res.torchOn));
          sfx('toggle', true);
          return;
        }
        setTorchErr(res.error || 'Torch unavailable');
      } catch { /* fall through */ }
    }
    try {
      const stream = await navigator.mediaDevices?.getUserMedia?.({ video: { facingMode: 'environment' } });
      const track = stream?.getVideoTracks?.()[0] as MediaStreamTrack & { applyConstraints?: (c: unknown) => Promise<void> };
      if (track?.applyConstraints) {
        await track.applyConstraints({ advanced: [{ torch: next }] });
        setTorchOn(next);
        sfx('toggle', true);
        if (!next) track.stop();
        return;
      }
      stream?.getTracks().forEach(t => t.stop());
      setTorchErr('Camera torch is supported inside the Android APK or use Screen Softbox Lamp below.');
    } catch {
      setTorchErr('Camera torch unavailable in this browser — use Screen Softbox Lamp below.');
    }
  };

  useEffect(() => {
    let active = true;
    if (wakeOn) {
      const w = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
      void w.wakeLock?.request?.('screen').then(s => {
        if (active) wakeRef.current = s;
        else void s.release().catch(() => undefined);
      }).catch(() => undefined);
    } else {
      void wakeRef.current?.release().catch(() => undefined);
      wakeRef.current = null;
    }
    return () => { active = false; };
  }, [wakeOn]);

  return (
    <div className="space-y-2.5">
      <div className="bento flex items-center justify-between gap-2 p-3">
        <div>
          <p className="text-[12px] font-bold">Hardware LED Flashlight</p>
          <p className="text-[9.5px] text-[var(--muted)]">Uses Android CAMERA torch permission directly inside APK</p>
        </div>
        <Btn small variant={torchOn ? 'grad' : 'soft'} onClick={() => void toggleHardwareTorch()}>
          {torchOn ? 'Torch ON' : 'Turn Torch ON'}
        </Btn>
      </div>
      {torchErr && <p className="text-[9.5px] text-[var(--warn)]">{torchErr}</p>}

      <div className="bento space-y-2 p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] font-bold">Screen Softbox Reading Lamp</p>
            <p className="text-[9.5px] text-[var(--muted)]">Full-screen eye-friendly desk lamp overlay</p>
          </div>
          <Btn small variant="grad" onClick={() => { sfx('tap', true); setLampOn(true); }}>Open Lamp</Btn>
        </div>
        <div className="flex gap-1.5">
          {[['Warm Paper', '#fef3c7'], ['Pure White', '#ffffff'], ['Mint Calm', '#d1fae5'], ['Sunset Red', '#fecdd3']].map(([lbl, hex]) => (
            <button key={hex} type="button" onClick={() => setLampColor(hex)} className="flex-1 rounded-lg border border-white/15 py-1.5 text-[9px] font-bold" style={{ background: hex, color: '#0f172a' }}>
              {lbl}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-2">
          <span className="text-[11px]">Keep screen awake (WAKE_LOCK)</span>
          <Toggle checked={wakeOn} onChange={v => { setWakeOn(v); sfx('toggle', true); }} label="Keep screen awake" />
        </div>
      </div>

      {lampOn && (
        <div
          className="fixed inset-0 z-[130] flex flex-col items-center justify-end p-8"
          style={{ background: lampColor }}
          onClick={() => setLampOn(false)}
        >
          <div className="rounded-full bg-black/75 px-4 py-2 text-[11px] font-bold text-white shadow-lg">
            Tap anywhere to close Reading Lamp
          </div>
        </div>
      )}
    </div>
  );
}

export function ToolMicMeter() {
  const [active, setActive] = useState(false);
  const [db, setDb] = useState(-60);
  const [peak, setPeak] = useState(-60);
  const [hz, setHz] = useState(0);
  const [err, setErr] = useState('');
  const cleanRef = useRef<(() => void) | null>(null);

  useEffect(() => () => { cleanRef.current?.(); }, []);

  const toggle = async () => {
    if (active) {
      cleanRef.current?.();
      cleanRef.current = null;
      setActive(false);
      sfx('toggle', true);
      return;
    }
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      const timeData = new Float32Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      let alive = true;
      let raf = 0;

      const loop = () => {
        if (!alive) return;
        analyser.getFloatTimeDomainData(timeData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) sum += timeData[i] * timeData[i];
        const rms = Math.sqrt(sum / timeData.length);
        const curDb = Math.max(-60, Math.min(0, Math.round(20 * Math.log10(Math.max(1e-5, rms)))));
        setDb(curDb);
        setPeak(p => Math.max(p, curDb));

        analyser.getByteFrequencyData(freqData);
        let maxIdx = 0;
        let maxVal = 0;
        for (let i = 1; i < freqData.length; i++) {
          if (freqData[i] > maxVal) { maxVal = freqData[i]; maxIdx = i; }
        }
        if (maxVal > 30) {
          setHz(Math.round((maxIdx * ctx.sampleRate) / analyser.fftSize));
        }
        raf = window.requestAnimationFrame(loop);
      };
      raf = window.requestAnimationFrame(loop);
      cleanRef.current = () => {
        alive = false;
        window.cancelAnimationFrame(raf);
        stream.getTracks().forEach(t => t.stop());
        void ctx.close().catch(() => undefined);
      };
      setActive(true);
      setPeak(-60);
      sfx('tap', true);
    } catch {
      setErr('Microphone permission denied or unavailable.');
    }
  };

  const pct = Math.max(0, Math.min(100, Math.round(((db + 60) / 60) * 100)));

  return (
    <div className="space-y-3">
      <div className="bento p-3.5 text-center">
        <p className="micro text-[var(--accent-2)]">RECORD_AUDIO Live Analyzer</p>
        <p className="mt-2 font-mono text-[28px] font-black">{db} dBFS</p>
        <p className="text-[10px] text-[var(--muted)]">Peak {peak} dBFS · Dominant {hz > 0 ? `${hz} Hz` : '—'}</p>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10">
          <div className="grad h-full transition-all duration-75" style={{ width: `${pct}%` }} />
        </div>
        <Btn variant={active ? 'danger' : 'grad'} className="mt-3 w-full" onClick={() => void toggle()}>
          {active ? 'Stop Microphone' : 'Start Live dB Meter'}
        </Btn>
        {err && <p className="mt-2 text-[10px] text-[var(--bad)]">{err}</p>}
      </div>
    </div>
  );
}

export function ToolGpsAndLevel() {
  const [coords, setCoords] = useState<{ lat: number; lon: number; acc: number; speed: number | null; alt: number | null } | null>(null);
  const [gpsErr, setGpsErr] = useState('');
  const [tracking, setTracking] = useState(false);
  const [tilt, setTilt] = useState<{ beta: number; gamma: number; alpha: number | null }>({ beta: 0, gamma: 0, alpha: null });
  const watchRef = useRef<number | null>(null);

  useEffect(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      setTilt({
        beta: Math.round(e.beta ?? 0),
        gamma: Math.round(e.gamma ?? 0),
        alpha: e.alpha != null ? Math.round(e.alpha) : null,
      });
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      window.removeEventListener('deviceorientation', onOrient);
      if (watchRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchRef.current);
      }
    };
  }, []);

  const toggleGps = () => {
    if (tracking) {
      if (watchRef.current !== null) navigator.geolocation?.clearWatch(watchRef.current);
      watchRef.current = null;
      setTracking(false);
      return;
    }
    if (!navigator.geolocation) { setGpsErr('Geolocation unavailable.'); return; }
    setGpsErr('');
    setTracking(true);
    sfx('tap', true);
    watchRef.current = navigator.geolocation.watchPosition(
      pos => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lon: Number(pos.coords.longitude.toFixed(6)),
          acc: Math.round(pos.coords.accuracy),
          speed: pos.coords.speed != null ? Math.round(pos.coords.speed * 3.6) : null,
          alt: pos.coords.altitude != null ? Math.round(pos.coords.altitude) : null,
        });
      },
      err => { setGpsErr(err.message || 'Location permission denied'); setTracking(false); },
      { enableHighAccuracy: true, maximumAge: 3000 },
    );
  };

  return (
    <div className="space-y-3">
      <div className="bento p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] font-bold">GPS Radar &amp; Speedometer</p>
            <p className="text-[9.5px] text-[var(--muted)]">Uses ACCESS_FINE_LOCATION directly offline</p>
          </div>
          <Btn small variant={tracking ? 'danger' : 'grad'} onClick={toggleGps}>{tracking ? 'Stop' : 'Start GPS'}</Btn>
        </div>
        {coords && (
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[10.5px]">
            <Chip tone="accent">Lat {coords.lat}</Chip>
            <Chip tone="accent">Lon {coords.lon}</Chip>
            <Chip tone="ok">Speed {coords.speed ?? 0} km/h</Chip>
            <Chip>±{coords.acc}m{coords.alt != null ? ` · ${coords.alt}m alt` : ''}</Chip>
          </div>
        )}
        {gpsErr && <p className="mt-2 text-[10px] text-[var(--bad)]">{gpsErr}</p>}
      </div>

      <div className="bento p-3 text-center">
        <p className="micro text-[var(--accent-2)]">Spirit Level &amp; Compass Orientation</p>
        <div className="relative mx-auto mt-2.5 grid h-28 w-28 place-items-center rounded-full border-2 border-white/20 bg-white/[.04]">
          <div
            className="grad h-5 w-5 rounded-full shadow transition-transform duration-75"
            style={{
              transform: `translate(${Math.max(-36, Math.min(36, tilt.gamma * 1.2))}px, ${Math.max(-36, Math.min(36, tilt.beta * 1.2))}px)`,
            }}
          />
        </div>
        <p className="mt-2 text-[10px] text-[var(--muted)]">
          Pitch {tilt.beta}° · Roll {tilt.gamma}°{tilt.alpha != null ? ` · Heading ${tilt.alpha}°` : ''}
        </p>
        <Btn small className="mt-2" onClick={() => { toast('Tilt & GPS state refreshed'); sfx('tick', true); }}>Calibrate / Ping</Btn>
      </div>
    </div>
  );
}
