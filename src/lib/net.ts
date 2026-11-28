// IPv4 subnet math — pure functions, fully offline.

export interface SubnetInfo {
  cidr: string; ip: string; prefix: number;
  netmask: string; wildcard: string; network: string; broadcast: string;
  firstHost: string; lastHost: string; hosts: number; total: number;
  ipClass: string; scope: string; binaryMask: string; nextNetwork: string;
}

const ipToInt = (ip: string): number => {
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some(n => isNaN(n) || n < 0 || n > 255 || !Number.isInteger(n))) throw new Error('Invalid IPv4 address');
  return ((p[0] << 24) | (p[1] << 16) | (p[2] << 8) | p[3]) >>> 0;
};
const intToIp = (n: number): string => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

export function parseCidr(input: string): SubnetInfo {
  const m = /^\s*(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})\s*$/.exec(input);
  let ip: string, prefix: number;
  if (m) { ip = m[1]; prefix = Number(m[2]); }
  else {
    const mm = /^\s*(\d{1,3}(?:\.\d{1,3}){3})\s+(\d{1,3}(?:\.\d{1,3}){3})\s*$/.exec(input);
    if (mm) {
      ip = mm[1];
      const maskInt = ipToInt(mm[2]);
      const bin = maskInt.toString(2).padStart(32, '0');
      if (!/^1*0*$/.test(bin)) throw new Error('Netmask is not contiguous');
      prefix = bin.indexOf('0') === -1 ? 32 : bin.indexOf('0');
    } else { ip = input.trim(); prefix = 24; if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) throw new Error('Use CIDR like 192.168.1.0/24 or "IP mask"'); }
  }
  if (prefix < 0 || prefix > 32) throw new Error('Prefix must be 0–32');
  const ipInt = ipToInt(ip);
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildInt = (~maskInt) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | wildInt) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const hosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : total - 2;
  const first = prefix >= 31 ? netInt : (netInt + 1) >>> 0;
  const last = prefix >= 31 ? bcastInt : (bcastInt - 1) >>> 0;
  const firstOctet = (ipInt >>> 24) & 255;
  const ipClass = firstOctet < 128 ? 'A' : firstOctet < 192 ? 'B' : firstOctet < 224 ? 'C' : firstOctet < 240 ? 'D (multicast)' : 'E (reserved)';
  let scope = 'Public';
  if (firstOctet === 10) scope = 'Private (RFC 1918)';
  else if (firstOctet === 172 && ((ipInt >>> 16) & 255) >= 16 && ((ipInt >>> 16) & 255) <= 31) scope = 'Private (RFC 1918)';
  else if (firstOctet === 192 && ((ipInt >>> 16) & 255) === 168) scope = 'Private (RFC 1918)';
  else if (firstOctet === 127) scope = 'Loopback';
  else if (firstOctet === 169 && ((ipInt >>> 16) & 255) === 254) scope = 'Link-local';
  else if (firstOctet === 100 && ((ipInt >>> 16) & 255) >= 64 && ((ipInt >>> 16) & 255) <= 127) scope = 'CGNAT';
  else if (firstOctet >= 224) scope = 'Multicast / reserved';
  const binaryMask = [24, 16, 8, 0].map(s => ((maskInt >>> s) & 255).toString(2).padStart(8, '0')).join('.');
  return {
    cidr: `${intToIp(netInt)}/${prefix}`, ip: intToIp(ipInt), prefix,
    netmask: intToIp(maskInt), wildcard: intToIp(wildInt), network: intToIp(netInt), broadcast: intToIp(bcastInt),
    firstHost: intToIp(first), lastHost: intToIp(last), hosts, total,
    ipClass, scope, binaryMask, nextNetwork: intToIp((bcastInt + 1) >>> 0),
  };
}

export const PORTS: { port: number; name: string; note: string }[] = [
  { port: 20, name: 'FTP (data)', note: 'File transfer data channel' },
  { port: 21, name: 'FTP (control)', note: 'File transfer commands' },
  { port: 22, name: 'SSH', note: 'Secure shell, SFTP, git over SSH' },
  { port: 23, name: 'Telnet', note: 'Unencrypted remote shell — avoid' },
  { port: 25, name: 'SMTP', note: 'Mail sending between servers' },
  { port: 53, name: 'DNS', note: 'Name resolution (UDP + TCP)' },
  { port: 67, name: 'DHCP (server)', note: 'IP address assignment' },
  { port: 80, name: 'HTTP', note: 'Unencrypted web' },
  { port: 110, name: 'POP3', note: 'Mail download' },
  { port: 123, name: 'NTP', note: 'Time synchronisation' },
  { port: 143, name: 'IMAP', note: 'Mail sync' },
  { port: 161, name: 'SNMP', note: 'Network management' },
  { port: 443, name: 'HTTPS', note: 'TLS-encrypted web' },
  { port: 465, name: 'SMTPS', note: 'Mail submission over TLS' },
  { port: 587, name: 'SMTP (submission)', note: 'Mail submission with STARTTLS' },
  { port: 993, name: 'IMAPS', note: 'IMAP over TLS' },
  { port: 1433, name: 'MS SQL', note: 'Microsoft SQL Server' },
  { port: 3306, name: 'MySQL', note: 'MySQL / MariaDB' },
  { port: 3389, name: 'RDP', note: 'Windows remote desktop' },
  { port: 5432, name: 'PostgreSQL', note: 'Postgres database' },
  { port: 5900, name: 'VNC', note: 'Remote framebuffer' },
  { port: 8080, name: 'HTTP alt', note: 'Dev servers, proxies' },
  { port: 445, name: 'SMB / CIFS', note: 'Windows/LAN file sharing' },
  { port: 554, name: 'RTSP', note: 'IP camera & media streaming' },
  { port: 853, name: 'DoT / DNS-over-TLS', note: 'Encrypted DNS transport' },
  { port: 1883, name: 'MQTT', note: 'IoT sensor messaging broker' },
  { port: 3000, name: 'Node / React Dev', note: 'Local web development servers' },
  { port: 5173, name: 'Vite Dev', note: 'Frontend dev server default port' },
  { port: 5353, name: 'mDNS', note: 'Local .local device discovery' },
  { port: 6379, name: 'Redis', note: 'In-memory key-value store' },
  { port: 27017, name: 'MongoDB', note: 'Document database default port' },
  { port: 51820, name: 'WireGuard', note: 'Modern UDP VPN tunnel' },
];

export interface LanDevice {
  ip: string;
  mac?: string;
  vendor?: string;
  status: string;
  source: string;
  latencyMs?: number;
}

const OUI_VENDORS: Record<string, string> = {
  '00:1a:11': 'Google', '3c:5a:b4': 'Google', 'f4:f5:d8': 'Google',
  '28:cf:e9': 'Apple', '3c:15:c2': 'Apple', 'a4:5e:60': 'Apple', 'dc:a6:32': 'Raspberry Pi', 'b8:27:eb': 'Raspberry Pi',
  '00:16:3e': 'Xen VM', '00:50:56': 'VMware', '08:00:27': 'VirtualBox',
  'c0:25:e9': 'TP-Link', '50:c7:bf': 'TP-Link', '14:cc:20': 'TP-Link',
  '24:0a:c4': 'Espressif (IoT)', '30:ae:a4': 'Espressif (IoT)', 'ac:67:b2': 'Espressif (IoT)',
  '18:fe:34': 'Espressif (ESP)', '64:b4:73': 'Xiaomi', '28:6c:07': 'Xiaomi',
  '48:2c:a0': 'Xiaomi', 'bc:f8:11': 'Samsung', '5c:49:7d': 'Samsung', '00:15:5d': 'Microsoft Hyper-V',
};

export function guessOuiVendor(mac?: string): string | undefined {
  if (!mac) return undefined;
  const clean = mac.toLowerCase().replace(/-/g, ':').trim();
  const prefix = clean.split(':').slice(0, 3).map(x => x.padStart(2, '0')).join(':');
  return OUI_VENDORS[prefix];
}

export function isPrivateLanIp(ip: string): boolean {
  let n: number;
  try { n = ipToInt(ip); } catch { return false; }
  const a = (n >>> 24) & 255;
  const b = (n >>> 16) & 255;
  return (
    a === 10
    || a === 127
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168)
    || (a === 169 && b === 254)
  );
}

export function isPrivateHostUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h.endsWith('.local')) return true;
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)) return isPrivateLanIp(h);
    const bare = h.replace(/^\[|\]$/g, '');
    return bare === '::1' || /^fe[89ab][0-9a-f]:/i.test(bare) || /^f[cd][0-9a-f]{2}:/i.test(bare);
  } catch {
    return false;
  }
}

export function hostRangeFromSubnet(cidr: string, maxHosts = 254, privateOnly = false): string[] {
  const info = parseCidr(cidr);
  const start = ipToInt(info.network);
  const end = ipToInt(info.broadcast);
  const first = end - start >= 2 ? start + 1 : start;
  const last = end - start >= 2 ? end - 1 : end;
  const count = Math.min(maxHosts, Math.max(0, last - first + 1));
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(intToIp((first + i) >>> 0));
  if (privateOnly && (!out.length || out.some(ip => !isPrivateLanIp(ip)))) {
    throw new Error('LAN HTTP Probe only allows local private/link-local subnets (192.168.x.x, 10.x.x.x, 172.16–31.x.x, 169.254.x.x, 127.x.x.x).');
  }
  return out;
}

/** Parses pasted output from Termux `ip neigh`, Linux/Windows `arp -a`, or `nmap -sn`. */
export function parseLanScanText(raw: string): LanDevice[] {
  const found = new Map<string, LanDevice>();
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    const ipM = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/.exec(line);
    if (!ipM) continue;
    const ip = ipM[1];
    if (ip.endsWith('.255') || ip.startsWith('224.') || ip.startsWith('239.') || ip === '255.255.255.255') continue;
    const macM = /\b([0-9a-f]{2}(?:[:-][0-9a-f]{2}){5})\b/i.exec(line);
    const mac = macM ? macM[1].toLowerCase().replace(/-/g, ':') : undefined;
    if (/incomplete|failed/i.test(line) && !mac) continue;
    const vendorMatch = /\(([^)]+)\)\s*$/.exec(line);
    const vendor = guessOuiVendor(mac) || (vendorMatch && !/^[a-z]+$/i.test(vendorMatch[1]) ? undefined : vendorMatch?.[1]);
    const statusMatch = /\b(REACHABLE|STALE|DELAY|PERMANENT|dynamic|static)\b/i.exec(line);
    const status = statusMatch ? statusMatch[1].toUpperCase() : mac ? 'ARP' : 'HOST';
    const existing = found.get(ip);
    if (!existing || (!existing.mac && mac)) {
      found.set(ip, { ip, mac, vendor, status, source: 'ARP / Nmap import' });
    }
  }
  return [...found.values()].sort((a, b) => ipToInt(a.ip) - ipToInt(b.ip));
}

export interface UrlParts { protocol: string; host: string; port: string; path: string; query: [string, string][]; fragment: string }
export function parseUrl(input: string): UrlParts | null {
  try {
    const u = new URL(input.includes('://') ? input : 'https://' + input);
    return {
      protocol: u.protocol.replace(':', ''), host: u.hostname, port: u.port || '(default)',
      path: u.pathname, query: [...u.searchParams.entries()], fragment: u.hash.replace('#', ''),
    };
  } catch { return null; }
}