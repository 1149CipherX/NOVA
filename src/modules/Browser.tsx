import { ArrowLeft, ArrowRight, BookOpen, Copy, ExternalLink, Globe, LockKeyhole, RefreshCw, Search, Shield, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { detectAndroidCapabilities, openExternalUrl } from '@/lib/androidBridge';
import { buildWebSearchUrl, currentExamYear } from '@/lib/examModes';
import { useOnlineStatus } from '@/lib/netClient';
import { fetchWebSearchBrief, type WebSearchResult } from '@/lib/online';
import { copyText, toast } from '@/lib/utils';
import { useBrand } from '@/lib/brand';
import { Btn, Chip, ErrorAlert, ModuleShell, Section, type ModuleProps } from '@/components/ui';

const START_PAGES = [
  { label: 'DuckDuckGo', url: 'https://duckduckgo.com/' },
  { label: 'FBISE Official', url: 'https://www.fbise.edu.pk/' },
  { label: 'Wikipedia', url: 'https://www.wikipedia.org/' },
  { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
];

function extractSearchQuery(url: string): string | null {
  try {
    const u = new URL(url);
    if (/duckduckgo\.com$/i.test(u.hostname)) {
      const q = u.searchParams.get('q');
      return q ? q.trim() : '';
    }
  } catch { /* ignore */ }
  return null;
}

function resolveInitialAddress(target?: string): string {
  if (!target) return '';
  if (target.startsWith('search:')) return buildWebSearchUrl(target.slice(7));
  const fixedProto = target.replace(/^(https?:)\/+/, '$1//');
  return /^https?:\/\//i.test(fixedProto) ? fixedProto : '';
}

function normalizeAddress(raw: string): string {
  const input = raw.trim();
  if (!input) throw new Error('Enter a web address or search phrase.');
  const candidate = /^(https?:\/\/)/i.test(input) ? input : /^[\w-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(input) ? `https://${input}` : `https://duckduckgo.com/?q=${encodeURIComponent(input)}`;
  let parsed: URL;
  try { parsed = new URL(candidate); } catch { throw new Error('That address does not look valid.'); }
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error('Only public HTTP or HTTPS web addresses can be opened.');
  return parsed.toString();
}

export default function Browser({ onBack, onNavigate, target }: ModuleProps) {
  const brand = useBrand();
  const online = useOnlineStatus();
  const initial = resolveInitialAddress(target);
  const [address, setAddress] = useState(initial);
  const [activeUrl, setActiveUrl] = useState(initial);
  const [history, setHistory] = useState<string[]>(initial ? [initial] : []);
  const [historyIndex, setHistoryIndex] = useState(initial ? 0 : -1);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [forceFrame, setForceFrame] = useState(false);
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResults, setSearchResults] = useState<WebSearchResult | null>(null);

  const searchQuery = activeUrl ? extractSearchQuery(activeUrl) : null;
  const showSearchReader = Boolean(activeUrl && searchQuery !== null && !forceFrame);

  useEffect(() => {
    if (!showSearchReader || !searchQuery) {
      setSearchResults(null);
      setSearchError('');
      return;
    }
    const ctrl = new AbortController();
    setSearchBusy(true);
    setSearchError('');
    void fetchWebSearchBrief(searchQuery, ctrl.signal)
      .then(res => setSearchResults(res))
      .catch(e => {
        if (!ctrl.signal.aborted) setSearchError(e instanceof Error ? e.message : 'Search lookup failed.');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setSearchBusy(false);
      });
    return () => ctrl.abort();
  }, [showSearchReader, searchQuery, refresh]);

  const open = (raw: string) => {
    try {
      const next = normalizeAddress(raw);
      setError(''); setForceFrame(false); setAddress(next); setActiveUrl(next);
      setHistory(prev => [...prev.slice(0, historyIndex + 1), next].slice(-30));
      setHistoryIndex(prev => Math.min(prev + 1, 29));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not open this address.'); }
  };
  const move = (delta: number) => {
    const next = historyIndex + delta;
    if (next < 0 || next >= history.length) return;
    setHistoryIndex(next); setForceFrame(false); setActiveUrl(history[next]); setAddress(history[next]); setError('');
  };
  const isSecure = activeUrl.startsWith('https://');
  const caps = detectAndroidCapabilities();

  return (
    <ModuleShell title="Browser" sub={caps.hasBrowserPlugin ? 'In-app search + Android Custom Tab' : 'In-app search & protected reading view'} onBack={onBack} icon={<Globe size={17} />}>
      <form onSubmit={e => { e.preventDefault(); open(address); }} className="mb-2 flex gap-1.5">
        <label className="field flex min-w-0 flex-1 items-center gap-1.5 py-0">
          {activeUrl ? <LockKeyhole size={13} className={isSecure ? 'shrink-0 text-[var(--ok)]' : 'shrink-0 text-[var(--warn)]'} /> : <Search size={13} className="shrink-0 text-[var(--muted)]" />}
          <input value={address} onChange={e => setAddress(e.target.value)} className="h-10 min-w-0 flex-1 bg-transparent text-[11px] outline-none" placeholder="Website or search the web" aria-label="Website address or search" autoCapitalize="none" autoCorrect="off" inputMode="url" />
          {address && <button type="button" onClick={() => { setAddress(''); setActiveUrl(''); setError(''); setForceFrame(false); setHistory([]); setHistoryIndex(-1); }} aria-label="Clear address" className="grid h-8 w-7 place-items-center text-[var(--muted)]"><X size={13} /></button>}
        </label>
        <Btn type="submit" variant="grad" ariaLabel="Open address"><ArrowRight size={14} /></Btn>
      </form>
      <div className="mb-3 flex items-center gap-1.5">
        <Btn small disabled={historyIndex <= 0} ariaLabel="Back in browser" onClick={() => move(-1)}><ArrowLeft size={13} /></Btn>
        <Btn small disabled={historyIndex < 0 || historyIndex >= history.length - 1} ariaLabel="Forward in browser" onClick={() => move(1)}><ArrowRight size={13} /></Btn>
        <Btn small disabled={!activeUrl} ariaLabel="Reload page" onClick={() => setRefresh(n => n + 1)}><RefreshCw size={12} className={searchBusy ? 'spin' : ''} /></Btn>
        <Btn small disabled={!activeUrl} ariaLabel="Copy current URL" onClick={async () => { if (activeUrl && await copyText(activeUrl)) toast('Link copied'); }}><Copy size={12} /></Btn>
        <Btn small disabled={!activeUrl} className="ml-auto" onClick={() => { if (activeUrl) void openExternalUrl(activeUrl); }}>
          <ExternalLink size={12} /> {caps.hasBrowserPlugin ? 'Custom Tab' : caps.isAndroidWebView ? 'External' : 'Open outside'}
        </Btn>
      </div>
      {error && (
        <ErrorAlert
          title="Could not open address"
          message={error}
          actions={[
            { label: 'Useful Links', variant: 'grad', onClick: () => onNavigate('links') },
            { label: 'Wikipedia', onClick: () => open('https://en.m.wikipedia.org/') },
            { label: 'Clear', onClick: () => { setError(''); setAddress(''); } },
          ]}
        />
      )}
      {!activeUrl ? <>
        <div className="bento-hero mb-3 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5"><Shield size={17} className="text-[var(--accent-2)]" /><Chip tone="ok">Private in-app</Chip></span>
            <Chip tone={online ? 'ok' : 'warn'}>{online ? 'Online' : 'Offline'}</Chip>
          </div>
          <p className="text-[12px] font-bold">{brand('Search & browse without leaving NOVA')}</p>
          <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">Type any phrase for instant in-app results, or paste a website link. Pages that block in-app display open in one tap through Android’s Custom Tab.</p>
        </div>
        <Section title="Start somewhere">
          <div className="grid grid-cols-2 gap-2">
            {START_PAGES.map(page => <button key={page.url} onClick={() => page.label === 'DuckDuckGo' ? open('FBISE HSSC-II syllabus updates') : open(page.url)} className="bento bento-tile min-h-12 p-3 text-left"><span className="flex items-center gap-1.5 text-[11px] font-semibold"><Globe size={13} className="text-[var(--accent-2)]" />{page.label}</span><span className="mt-1 block truncate text-[8px] text-[var(--muted)]">{new URL(page.url).hostname}</span></button>)}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button onClick={() => open(`FBISE HSSC-II annual date sheet ${currentExamYear()}`)} className="bento bento-tile min-h-10 p-2.5 text-left">
              <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--warn)]"><Search size={12} /> Find Date Sheet</span>
              <span className="mt-0.5 block truncate text-[8.5px] text-[var(--muted)]">Web search FBISE {currentExamYear()}</span>
            </button>
            <button onClick={() => open(`FBISE HSSC-II annual result ${currentExamYear()} date`)} className="bento bento-tile min-h-10 p-2.5 text-left">
              <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--ok)]"><Search size={12} /> Check Result Date</span>
              <span className="mt-0.5 block truncate text-[8.5px] text-[var(--muted)]">Web search FBISE {currentExamYear()}</span>
            </button>
          </div>
        </Section>
      </> : showSearchReader ? (
        <div className="space-y-2.5">
          <div className="bento-hero flex flex-wrap items-center justify-between gap-2 p-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-bold">Web Search: “{searchQuery || 'DuckDuckGo'}”</p>
              <p className="text-[9.5px] text-[var(--muted)]">{brand('In-app search reader — results stay inside NOVA, no external tab needed')}</p>
            </div>
            <div className="flex gap-1.5">
              <Btn small variant="grad" onClick={() => void openExternalUrl(activeUrl)}><ExternalLink size={11} /> DuckDuckGo</Btn>
              <Btn small variant="soft" onClick={() => void openExternalUrl(`https://www.google.com/search?q=${encodeURIComponent(searchQuery || '')}`)}><ExternalLink size={11} /> Google</Btn>
              <Btn small onClick={() => setForceFrame(true)}>Raw Frame</Btn>
            </div>
          </div>
          {searchBusy && (
            <p className="bento flex items-center gap-2 px-3 py-2 text-[10.5px] text-[var(--muted)]">
              <RefreshCw size={12} className="spin text-[var(--accent-2)]" /> Searching web answers &amp; Wikipedia…
            </p>
          )}
          {searchError && (
            <ErrorAlert
              title="Search lookup offline or blocked"
              message={searchError}
              actions={[
                { label: 'Open DuckDuckGo Outside', variant: 'grad', onClick: () => void openExternalUrl(activeUrl) },
                { label: 'Retry', onClick: () => setRefresh(n => n + 1) },
              ]}
            />
          )}
          {searchResults?.abstract && (
            <div className="bento p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <Chip tone="accent">{searchResults.abstractSource || 'Instant Answer'}</Chip>
                {searchResults.abstractUrl && (
                  <button type="button" onClick={() => void openExternalUrl(searchResults.abstractUrl!)} className="text-[9.5px] font-bold text-[var(--accent-2)]">Open Source ↗</button>
                )}
              </div>
              <p className="text-[11px] leading-relaxed">{searchResults.abstract}</p>
            </div>
          )}
          {searchResults && searchResults.wiki.length > 0 && (
            <Section title={`Web Knowledge Matches (${searchResults.wiki.length})`}>
              <div className="space-y-1.5">
                {searchResults.wiki.map(hit => (
                  <button
                    key={hit.pageid}
                    type="button"
                    onClick={() => void openExternalUrl(`https://en.m.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`)}
                    className="bento bento-tile w-full p-2.5 text-left"
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-bold"><BookOpen size={12} className="shrink-0 text-[var(--accent-2)]" /> {hit.title}</p>
                    <p className="mt-1 line-clamp-2 text-[9.5px] text-[var(--muted)]">{hit.snippet}</p>
                  </button>
                ))}
              </div>
            </Section>
          )}
          {searchResults && searchResults.topics.length > 0 && (
            <Section title="Related Web Results">
              <div className="space-y-1.5">
                {searchResults.topics.map((t, i) => (
                  <button
                    key={t.url + i}
                    type="button"
                    onClick={() => void openExternalUrl(t.url)}
                    className="bento bento-tile flex w-full items-center justify-between gap-2 p-2.5 text-left"
                  >
                    <span className="line-clamp-2 flex-1 text-[10.5px]">{t.text}</span>
                    <ExternalLink size={12} className="shrink-0 text-[var(--accent-2)]" />
                  </button>
                ))}
              </div>
            </Section>
          )}
          {!searchBusy && !searchError && searchResults && !searchResults.abstract && !searchResults.wiki.length && !searchResults.topics.length && (
            <div className="bento p-4 text-center">
              <p className="text-[11px] text-[var(--muted)]">No instant digest matched directly — open full web search results outside {brand('NOVA’s reader:')}</p>
              <div className="mt-2.5 flex justify-center gap-2">
                <Btn small variant="grad" onClick={() => void openExternalUrl(activeUrl)}><ExternalLink size={12} /> Open in DuckDuckGo</Btn>
                <Btn small variant="soft" onClick={() => void openExternalUrl(`https://www.google.com/search?q=${encodeURIComponent(searchQuery || '')}`)}><ExternalLink size={12} /> Google Search</Btn>
              </div>
            </div>
          )}
        </div>
      ) : <>
        <div className="mb-1 flex items-center justify-between gap-2 px-0.5">
          <p className="min-w-0 truncate text-[9px] text-[var(--muted)]">{new URL(activeUrl).hostname}</p>
          <div className="flex items-center gap-1.5">
            {searchQuery !== null && (
              <button type="button" onClick={() => setForceFrame(false)} className="text-[9px] font-bold text-[var(--accent-2)]">Back to Results</button>
            )}
            {!isSecure && <Chip tone="warn">HTTP · not encrypted</Chip>}
          </div>
        </div>
        <div className="bento relative h-[57dvh] min-h-[320px] overflow-hidden bg-white">
          <iframe
            key={`${activeUrl}-${refresh}`}
            src={activeUrl}
            title={`Web page: ${new URL(activeUrl).hostname}`}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="bento mt-2 flex items-center justify-between gap-2 p-2.5">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            <Shield size={13} className="mt-0.5 shrink-0 text-[var(--accent-2)]" />
          <p className="text-[9px] leading-relaxed text-[var(--muted)]">{brand('If this site refuses to display inside NOVA, tap External / Custom Tab to open it in your phone’s browser.')}</p>
          </div>
          <Btn small variant="soft" onClick={() => void openExternalUrl(activeUrl)}><ExternalLink size={11} /> Open</Btn>
        </div>
      </>}
      <Section title="Privacy note" className="mt-3">
        <p className="bento p-3 text-[9.5px] leading-relaxed text-[var(--muted)]">{brand('The browser does not save browsing history in NOVA. Websites you open can still see your connection and any information you choose to submit. Only HTTP(S) links are accepted; address text is not uploaded by NOVA.')}</p>
      </Section>
    </ModuleShell>
  );
}
