// Prayer time ESTIMATES from solar geometry (University of Karachi angles: 18°/18°).
// These are calculations, not a fatwa — always prefer your local mosque timetable.

export interface PrayerTimes { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string }

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function solar(date: Date, lon: number) {
  const start = new Date(date.getFullYear(), 0, 0);
  const doy = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const g = rad((360 / 365.25) * (doy - 81));
  const decl = rad(23.45) * Math.sin(g);
  const eqt = 9.87 * Math.sin(2 * g) - 7.53 * Math.cos(g) - 1.5 * Math.sin(g); // minutes
  void lon;
  return { decl, eqt };
}

function hourAngle(lat: number, decl: number, angle: number): number | null {
  const cosH = (Math.sin(rad(-angle)) - Math.sin(rad(lat)) * Math.sin(decl)) / (Math.cos(rad(lat)) * Math.cos(decl));
  if (cosH > 1 || cosH < -1) return null;
  return deg(Math.acos(cosH)) / 15;
}

export function estimatePrayerTimes(lat: number, lon: number, date = new Date()): PrayerTimes {
  const { decl, eqt } = solar(date, lon);
  const tz = -date.getTimezoneOffset() / 60;
  const dhuhr = 12 + tz - lon / 15 - eqt / 60;
  const fmt = (h: number | null) => {
    if (h == null || isNaN(h)) return '—';
    let hh = ((h % 24) + 24) % 24;
    const m = Math.round((hh % 1) * 60);
    let H = Math.floor(hh), M = m;
    if (M === 60) { H = (H + 1) % 24; M = 0; }
    const ampm = H >= 12 ? 'PM' : 'AM';
    const h12 = H % 12 === 0 ? 12 : H % 12;
    return `${h12}:${String(M).padStart(2, '0')} ${ampm}`;
  };
  const sunHA = hourAngle(lat, decl, 0.833);
  const fajrHA = hourAngle(lat, decl, 18);
  const ishaHA = hourAngle(lat, decl, 18);
  const asrAlt = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(lat) - decl)))));
  const asrHA = hourAngle(lat, decl, 90 - asrAlt);
  return {
    fajr: fmt(fajrHA == null ? null : dhuhr - fajrHA),
    sunrise: fmt(sunHA == null ? null : dhuhr - sunHA),
    dhuhr: fmt(dhuhr + 2 / 60),
    asr: fmt(asrHA == null ? null : dhuhr + asrHA),
    maghrib: fmt(sunHA == null ? null : dhuhr + sunHA + 2 / 60),
    isha: fmt(ishaHA == null ? null : dhuhr + ishaHA),
  };
}

export const PK_CITIES: { name: string; lat: number; lon: number }[] = [
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011 },
  { name: 'Lahore', lat: 31.5204, lon: 74.3587 },
  { name: 'Rawalpindi', lat: 33.5651, lon: 73.0169 },
  { name: 'Faisalabad', lat: 31.4504, lon: 73.135 },
  { name: 'Multan', lat: 30.1575, lon: 71.5249 },
  { name: 'Peshawar', lat: 34.0151, lon: 71.5249 },
  { name: 'Quetta', lat: 30.1798, lon: 66.975 },
  { name: 'Hyderabad', lat: 25.396, lon: 68.3578 },
  { name: 'Sialkot', lat: 32.4945, lon: 74.5229 },
];