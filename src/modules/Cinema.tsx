import { Bookmark, Copy, Download, ExternalLink, Film, Link2, Magnet, Music, Play, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { getNovaNativeBridge, openExternalUrl } from '@/lib/androidBridge';
import {
  CURATED_PUBLIC_DOMAIN_FILMS, parseMagnetOrTorrentInput, resolveArchiveFilmMedia, searchArchiveCinema,
  type CinemaCollectionId, type CinemaResolvedFiles, type OpenCinemaFilm, type ParsedMagnetInfo,
} from '@/lib/cinemaArchive';
import { useOnlineStatus } from '@/lib/netClient';
import { lsSet } from '@/lib/storage';
import { copyText, fmtBytes, toast } from '@/lib/utils';
import { Btn, Chip, Empty, ModuleShell, Section, Tabs, useLocalState, type ModuleProps } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

const COLLECTIONS: { id: CinemaCollectionId; label: string }[] = [
  { id: 'all', label: 'All Classics' },
  { id: 'feature_films', label: 'Feature Films' },
  { id: 'SciFi_Horror', label: 'Sci-Fi & Horror' },
  { id: 'animationandcartoons', label: 'Animation' },
  { id: 'prelinger', label: 'Retro / Docs' },
];

export default function Cinema({ onBack, onNavigate }: ModuleProps) {
  const b = useBrand();
  const online = useOnlineStatus();
  const [tab, setTab] = useState<'browse' | 'saved' | 'magnet'>('browse');
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<CinemaCollectionId>('all');
  const [films, setFilms] = useState<OpenCinemaFilm[]>(CURATED_PUBLIC_DOMAIN_FILMS);
  const [savedFilms, setSavedFilms] = useLocalState<OpenCinemaFilm[]>('nova_cinema_saved', []);
  const [busySearch, setBusySearch] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [selected, setSelected] = useState<CinemaResolvedFiles | null>(null);
  const [busyResolveId, setBusyResolveId] = useState<string | null>(null);
  const [watchingUrl, setWatchingUrl] = useState<{ title: string; url: string } | null>(null);

  const [magnetInput, setMagnetInput] = useState('');
  const [parsedMagnet, setParsedMagnet] = useState<ParsedMagnetInfo | null>(null);

  const runSearch = async (overrideCol?: CinemaCollectionId) => {
    const col = overrideCol ?? collection;
    setBusySearch(true);
    try {
      const res = await searchArchiveCinema(query, col);
      setFilms(res.films);
      setNote(res.note);
    } finally {
      setBusySearch(false);
    }
  };

  const openFilm = async (film: OpenCinemaFilm) => {
    setBusyResolveId(film.id);
    try {
      const resolved = await resolveArchiveFilmMedia(film.id, film.title);
      setSelected(resolved);
    } finally {
      setBusyResolveId(null);
    }
  };

  const toggleSaved = (film: OpenCinemaFilm) => {
    const exists = savedFilms.some(x => x.id === film.id);
    setSavedFilms(exists ? savedFilms.filter(x => x.id !== film.id) : [film, ...savedFilms].slice(0, 60));
    toast(exists ? 'Removed from Cinema Bookmarks' : 'Saved to Cinema Bookmarks', { body: film.title });
  };

  const downloadMp4Direct = (streamUrl: string, title: string) => {
    const safeName = `${title.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'open-cinema'}.mp4`;
    const bridge = getNovaNativeBridge();
    if (bridge?.downloadMediaToDeviceNative) {
      try {
        const res = JSON.parse(bridge.downloadMediaToDeviceNative(streamUrl, safeName, 'video') || '{}') as { ok?: boolean; message?: string };
        if (res.ok) {
          toast('Downloading MP4 in background', { body: res.message || safeName });
          return;
        }
      } catch { /* fall through */ }
    }
    lsSet('nova_arroxy_prefill', streamUrl);
    onNavigate('arroxy');
  };

  const downloadToOfflinePlayer = (streamUrl: string) => {
    lsSet('nova_arroxy_prefill', streamUrl);
    onNavigate('arroxy');
    toast('Opened in Arroxy', { body: 'Tap "Save in NOVA Player" or "Download File".' });
  };

  const displayed = tab === 'saved' ? savedFilms : films;

  return (
    <ModuleShell
      title="Open Cinema & Torrents"
      sub="Legal Public Domain movies (Archive.org MP4 + .torrent & magnet inspector)"
      onBack={onBack}
      icon={<Film size={17} />}
    >
      <div className="bento mb-2.5 flex items-center justify-between gap-2 p-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-2)]">
            <ShieldCheck size={13} /> Public Domain &amp; Open License Films
          </p>
          <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
            Watch MP4s inside {b('NOVA')}, download official `.torrent` / MP4 files, or inspect your own magnet links safely. Zero pirated sources.
          </p>
        </div>
        <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
      </div>

      <Tabs
        tabs={[
          { id: 'browse' as const, label: `Movies (${films.length})` },
          { id: 'saved' as const, label: `Saved (${savedFilms.length})` },
          { id: 'magnet' as const, label: 'Magnet / .torrent' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {watchingUrl && (
        <div className="bento-hero mb-3 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="truncate text-[12px] font-bold">{watchingUrl.title}</p>
            <button type="button" onClick={() => setWatchingUrl(null)} className="text-[10px] font-bold text-[var(--muted)]">Close</button>
          </div>
          <video
            src={watchingUrl.url}
            controls
            autoPlay
            playsInline
            className="aspect-video w-full rounded-xl bg-black"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Btn small variant="grad" onClick={() => downloadMp4Direct(watchingUrl.url, watchingUrl.title)}>
              <Download size={12} /> Download MP4
            </Btn>
            <Btn small variant="soft" onClick={() => downloadToOfflinePlayer(watchingUrl.url)}>
              <Music size={12} /> Save in {b('NOVA Player')}
            </Btn>
          </div>
        </div>
      )}

      {selected && (
        <div className="bento mb-3 border-[var(--accent-2)]/45 p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold">{selected.title}</p>
              <p className="text-[9.5px] text-[var(--muted)]">
                {selected.runtime ? `Runtime ${selected.runtime} · ` : ''}
                {selected.btih ? `BTIH ${selected.btih.slice(0, 12)}…` : 'Archive.org Public Domain'}
              </p>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="text-[10px] font-bold text-[var(--muted)]">Close</button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {selected.mp4Url && (
              <>
                <Btn small variant="grad" onClick={() => setWatchingUrl({ title: selected.title, url: selected.mp4Url! })}>
                  <Play size={12} /> Watch Now
                </Btn>
                <Btn small variant="soft" onClick={() => downloadMp4Direct(selected.mp4Url!, selected.title)}>
                  <Download size={12} /> Download MP4
                </Btn>
                <Btn small onClick={() => downloadToOfflinePlayer(selected.mp4Url!)}>
                  <Music size={12} /> Arroxy / Player
                </Btn>
              </>
            )}
            {selected.torrentUrl && (
              <Btn small onClick={() => void openExternalUrl(selected.torrentUrl!)}>
                <Download size={12} /> .torrent File
              </Btn>
            )}
            {selected.magnetUrl && (
              <>
                <Btn small onClick={() => void openExternalUrl(selected.magnetUrl!)}>
                  <Magnet size={12} /> Open Magnet
                </Btn>
                <Btn small onClick={async () => { if (await copyText(selected.magnetUrl!)) toast('Magnet URI copied'); }}>
                  <Copy size={12} /> Copy Magnet
                </Btn>
              </>
            )}
            <Btn small onClick={() => void openExternalUrl(`https://archive.org/details/${encodeURIComponent(selected.id)}`)}>
              <ExternalLink size={12} /> Archive Page
            </Btn>
          </div>

          {selected.allVideoUrls.length > 1 && (
            <div className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
              <p className="micro">All Video Files ({selected.allVideoUrls.length})</p>
              {selected.allVideoUrls.map(v => (
                <div key={v.url} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] px-2 py-1 text-[10px]">
                  <span className="min-w-0 flex-1 truncate">{v.name} {v.sizeBytes ? `(${fmtBytes(v.sizeBytes)})` : ''}</span>
                  <button type="button" onClick={() => setWatchingUrl({ title: selected.title, url: v.url })} className="font-bold text-[var(--accent-2)]">Play</button>
                  <button type="button" onClick={() => downloadMp4Direct(v.url, selected.title)} className="font-bold text-[var(--ok)]">DL</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'magnet' ? (
        <div className="space-y-3">
          <Section title="Magnet & .torrent Inspector / Opener">
            <div className="bento space-y-2 p-3">
              <textarea
                rows={3}
                value={magnetInput}
                onChange={e => setMagnetInput(e.target.value)}
                placeholder="Paste any magnet:?xt=urn:btih:... URI or https://... .torrent URL"
                aria-label="Magnet URI or torrent URL"
                className="field font-mono text-[10.5px]"
              />
              <div className="flex flex-wrap gap-1.5">
                <Btn small variant="grad" onClick={() => setParsedMagnet(parseMagnetOrTorrentInput(magnetInput))}>
                  <Magnet size={12} /> Inspect Link
                </Btn>
                <Btn small variant="soft" onClick={() => { setMagnetInput(''); setParsedMagnet(null); }}>
                  Clear
                </Btn>
              </div>
              {parsedMagnet && (
                parsedMagnet.ok ? (
                  <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[.03] p-2.5 text-[10.5px]">
                    <p className="font-bold text-[var(--ok)]">{parsedMagnet.kind === 'magnet' ? 'Valid Magnet URI' : 'Valid .torrent URL'}</p>
                    <p><span className="text-[var(--muted)]">Name:</span> {parsedMagnet.dn}</p>
                    {parsedMagnet.btih && <p className="break-all font-mono text-[9.5px]"><span className="text-[var(--muted)]">Info-Hash (BTIH):</span> {parsedMagnet.btih}</p>}
                    {parsedMagnet.xl && <p><span className="text-[var(--muted)]">Declared Size:</span> {fmtBytes(parsedMagnet.xl)}</p>}
                    {parsedMagnet.trackers.length > 0 && <p><span className="text-[var(--muted)]">Trackers:</span> {parsedMagnet.trackers.length}</p>}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Btn small variant="grad" onClick={() => void openExternalUrl(parsedMagnet.raw)}>
                        <ExternalLink size={12} /> Open in Torrent App
                      </Btn>
                      {parsedMagnet.btih && (
                        <Btn small onClick={async () => { if (await copyText(parsedMagnet.btih)) toast('BTIH copied'); }}>
                          <Copy size={12} /> Copy Hash
                        </Btn>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-[10.5px] text-[var(--warn)]">{parsedMagnet.error}</p>
                )
              )}
            </div>
          </Section>
        </div>
      ) : (
        <div className="space-y-3">
          {tab === 'browse' && (
            <div className="bento space-y-2 p-3">
              <form className="flex gap-1.5" onSubmit={e => { e.preventDefault(); void runSearch(); }}>
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search Public Domain films (e.g. Chaplin, Keaton, Sci-Fi)…"
                  aria-label="Search Public Domain movies"
                  className="field min-w-0 flex-1 text-[11px]"
                />
                <Btn type="submit" small variant="grad" disabled={busySearch}>
                  <Search size={12} className={busySearch ? 'animate-spin' : ''} /> Search
                </Btn>
              </form>
              <div className="no-scrollbar flex gap-1 overflow-x-auto">
                {COLLECTIONS.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { setCollection(c.id); void runSearch(c.id); }}
                    className={cn('shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold', collection === c.id ? 'grad border-transparent text-white' : 'border-white/10 text-[var(--muted)]')}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              {note && <p className="text-[9.5px] text-[var(--warn)]">{note}</p>}
            </div>
          )}

          {displayed.length === 0 ? (
            <Empty icon={<Film size={20} />} title="No movies here yet" body="Tap Save on any film under Movies to bookmark it for quick access." />
          ) : (
            <div className="space-y-2">
              {displayed.map(film => {
                const isSaved = savedFilms.some(x => x.id === film.id);
                const loadingThis = busyResolveId === film.id;
                return (
                  <div key={film.id} className="bento flex gap-2.5 p-2.5">
                    <img
                      src={film.thumb}
                      alt=""
                      loading="lazy"
                      className="h-20 w-16 shrink-0 rounded-lg border border-white/10 bg-[#070b18] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-bold">{film.title}</p>
                      <p className="truncate text-[9.5px] text-[var(--muted)]">
                        {film.creator}{film.year ? ` · ${film.year}` : ''} · {film.licenseNote}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[9.5px] text-[var(--muted)]">{film.description}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <button
                          type="button"
                          disabled={loadingThis}
                          onClick={() => void openFilm(film)}
                          className="inline-flex items-center gap-1 rounded bg-[var(--accent)]/20 px-2 py-0.5 text-[9px] font-bold text-[var(--accent-2)]"
                        >
                          {loadingThis ? <RefreshCw size={10} className="animate-spin" /> : <Play size={10} />}
                          {loadingThis ? 'Loading…' : 'Watch / .torrent'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(film)}
                          className={cn('inline-flex items-center gap-1 rounded px-2 py-0.5 text-[9px] font-semibold', isSaved ? 'bg-[var(--ok)]/20 text-[var(--ok)]' : 'bg-white/[.06] text-[var(--muted)]')}
                        >
                          {isSaved ? <Trash2 size={10} /> : <Bookmark size={10} />} {isSaved ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void openExternalUrl(`https://archive.org/details/${encodeURIComponent(film.id)}`)}
                          className="inline-flex items-center gap-1 rounded bg-white/[.05] px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)]"
                        >
                          <Link2 size={10} /> Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </ModuleShell>
  );
}
