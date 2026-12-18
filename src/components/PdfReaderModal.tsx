import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, FileText, ZoomIn, ZoomOut } from 'lucide-react';
import { Btn, Chip, Modal } from './ui';
import { copyText, download, fmtBytes, toast } from '@/lib/utils';
import { brandText, useBrand } from '@/lib/brand';

interface PdfDocProxy {
  numPages: number;
  getPage(pageNumber: number): Promise<PdfPageProxy>;
  destroy(): Promise<void> | void;
}

interface PdfPageProxy {
  getViewport(params: { scale: number }): { width: number; height: number };
  render(params: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): {
    promise: Promise<void>;
    cancel(): void;
  };
  getTextContent(): Promise<{ items: Array<{ str?: string; hasEOL?: boolean }> }>;
}

interface Props {
  open: boolean;
  title: string;
  fileName: string;
  blob: Blob | null;
  note?: string;
  onClose: () => void;
  onSaveOnDevice?: () => void;
}

let pdfRuntimePromise: Promise<{ getDocument: (opts: Record<string, unknown>) => { promise: Promise<PdfDocProxy> } }> | null = null;

async function getPdfRuntime() {
  if (!pdfRuntimePromise) {
    pdfRuntimePromise = (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      const worker = await import('pdfjs-dist/legacy/build/pdf.worker.mjs');
      (globalThis as unknown as Record<string, unknown>).pdfjsWorker = worker;
      return pdfjs as unknown as { getDocument: (opts: Record<string, unknown>) => { promise: Promise<PdfDocProxy> } };
    })().catch(err => {
      pdfRuntimePromise = null;
      throw err;
    });
  }
  return pdfRuntimePromise;
}

/** Offline in-app PDF reader rendered on canvas (works reliably inside Android WebViews without external downloads). */
export function PdfReaderModal({ open, title, fileName, blob, note, onClose, onSaveOnDevice }: Props) {
  const b = useBrand();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<PdfDocProxy | null>(null);
  const renderTaskRef = useRef<{ cancel(): void } | null>(null);

  const [docRev, setDocRev] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [renderingPage, setRenderingPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [textMode, setTextMode] = useState(false);
  const [pageText, setPageText] = useState('');

  useEffect(() => {
    let cancelled = false;
    renderTaskRef.current?.cancel();
    renderTaskRef.current = null;
    if (docRef.current) {
      void docRef.current.destroy();
      docRef.current = null;
    }
    setNumPages(0);
    setPage(1);
    setZoom(1);
    setError(null);
    setTextMode(false);
    setPageText('');

    if (!open || !blob) return;

    setLoadingDoc(true);
    void (async () => {
      try {
        const [pdfjs, buf] = await Promise.all([getPdfRuntime(), blob.arrayBuffer()]);
        if (cancelled) return;
        const doc = await pdfjs.getDocument({
          data: new Uint8Array(buf),
          useWorkerFetch: false,
          isEvalSupported: false,
        }).promise;
        if (cancelled) {
          void doc.destroy();
          return;
        }
        docRef.current = doc;
        setNumPages(doc.numPages);
        setDocRev(r => r + 1);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : brandText('Unable to open this PDF inside NOVA.'));
        }
      } finally {
        if (!cancelled) setLoadingDoc(false);
      }
    })();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      renderTaskRef.current = null;
      if (docRef.current) {
        void docRef.current.destroy();
        docRef.current = null;
      }
    };
  }, [open, blob]);

  useEffect(() => {
    const doc = docRef.current;
    if (!open || !doc || numPages < 1) return;
    let cancelled = false;
    setRenderingPage(true);

    void (async () => {
      try {
        const pdfPage = await doc.getPage(page);
        if (cancelled) return;

        if (textMode) {
          const tc = await pdfPage.getTextContent();
          if (cancelled) return;
          const lines: string[] = [];
          let line = '';
          for (const item of tc.items) {
            const s = item.str ?? '';
            line += s;
            if (item.hasEOL) {
              lines.push(line.trimEnd());
              line = '';
            } else if (s && !s.endsWith(' ')) {
              line += ' ';
            }
          }
          if (line.trim()) lines.push(line.trimEnd());
          setPageText(lines.join('\n').trim() || 'No selectable text detected on this page (it may be a scanned image PDF).');
        }

        const canvas = canvasRef.current;
        if (!canvas || textMode) {
          setRenderingPage(false);
          return;
        }

        const baseVp = pdfPage.getViewport({ scale: 1 });
        const stageW = Math.max(240, (stageRef.current?.clientWidth || 320) - 16);
        const fitScale = stageW / Math.max(1, baseVp.width);
        const cssScale = Math.max(0.4, fitScale * zoom);
        const dpr = Math.min(2.5, window.devicePixelRatio || 1);
        const viewport = pdfPage.getViewport({ scale: cssScale * dpr });
        const cssViewport = pdfPage.getViewport({ scale: cssScale });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable');

        renderTaskRef.current?.cancel();
        const task = pdfPage.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) renderTaskRef.current = null;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (!cancelled && !/RenderingCancelledException|cancel/i.test(msg)) {
          setError(msg || 'Failed to render PDF page.');
        }
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    })();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
    };
  }, [open, docRev, numPages, page, zoom, textMode]);

  const handleSaveOnDevice = () => {
    if (!blob) return;
    if (onSaveOnDevice) {
      onSaveOnDevice();
      return;
    }
    download(fileName, blob, 'application/pdf');
  };

  return (
    <Modal open={open} onClose={onClose} title={title || 'In-App PDF Reader'}>
      <div className="space-y-2.5" data-testid="in-app-pdf-reader">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <Chip tone="accent">Opened Inside App</Chip>
            {blob && <Chip>{fmtBytes(blob.size)}</Chip>}
            {numPages > 0 && <Chip tone="ok">{numPages} {numPages === 1 ? 'page' : 'pages'}</Chip>}
          </div>
          <p className="truncate font-mono text-[9.5px] text-[var(--muted)]">{fileName}</p>
        </div>

        {note && <p className="text-[11px] leading-relaxed text-[var(--muted)]">{note}</p>}

        {numPages > 0 && (
          <div className="bento flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous PDF page"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="bento grid h-8 w-8 place-items-center disabled:opacity-35"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="min-w-[82px] text-center text-[11px] font-bold tabular">
                Page {page} / {numPages}
              </span>
              <button
                type="button"
                aria-label="Next PDF page"
                disabled={page >= numPages}
                onClick={() => setPage(p => Math.min(numPages, p + 1))}
                className="bento grid h-8 w-8 place-items-center disabled:opacity-35"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom out PDF"
                onClick={() => setZoom(z => Math.max(0.6, +(z - 0.2).toFixed(2)))}
                className="bento grid h-8 w-8 place-items-center"
              >
                <ZoomOut size={13} />
              </button>
              <span className="min-w-[42px] text-center text-[10px] font-bold tabular">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                aria-label="Zoom in PDF"
                onClick={() => setZoom(z => Math.min(2.4, +(z + 0.2).toFixed(2)))}
                className="bento grid h-8 w-8 place-items-center"
              >
                <ZoomIn size={13} />
              </button>
              <button
                type="button"
                onClick={() => setTextMode(v => !v)}
                className={`bento inline-flex h-8 items-center gap-1 px-2 text-[10px] font-semibold ${textMode ? 'text-[var(--accent-2)]' : ''}`}
              >
                {textMode ? <Eye size={12} /> : <FileText size={12} />}
                {textMode ? 'Page view' : 'Text'}
              </button>
            </div>
          </div>
        )}

        <div
          ref={stageRef}
          className="bento relative max-h-[54dvh] min-h-[220px] overflow-auto bg-[#0b0f1d] p-2"
        >
          {loadingDoc && (
            <div className="grid min-h-[200px] place-items-center text-[11px] text-[var(--muted)]">
              {b('Loading PDF inside NOVA…')}
            </div>
          )}
          {!loadingDoc && error && (
            <div className="space-y-2 p-3 text-[11px] text-[var(--bad)]">
              <p>Could not render this PDF in-app: {error}</p>
              <p className="text-[10px] text-[var(--muted)]">
                Use “Save On Device / Download” below if this PDF uses unsupported encryption or custom fonts.
              </p>
            </div>
          )}
          {!loadingDoc && !error && textMode && (
            <div className="space-y-2 p-2">
              <pre className="whitespace-pre-wrap font-sans text-[11.5px] leading-relaxed text-[var(--ink)]">{pageText || 'Extracting text…'}</pre>
              {pageText && (
                <Btn small variant="soft" onClick={() => void copyText(pageText).then(ok => ok && toast('Page text copied'))}>
                  Copy page text
                </Btn>
              )}
            </div>
          )}
          {!loadingDoc && !error && !textMode && (
            <div className="flex flex-col items-center">
              <canvas
                ref={canvasRef}
                data-testid="pdf-page-canvas"
                aria-label={`PDF page ${page}`}
                className="max-w-none rounded-lg bg-white shadow-lg"
              />
              {renderingPage && (
                <p className="mt-1.5 text-[10px] text-[var(--muted)]">Rendering page {page}…</p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Btn variant="soft" className="flex-1" onClick={handleSaveOnDevice} disabled={!blob}>
            <Download size={13} /> Save On Device / Download
          </Btn>
          <Btn variant="ghost" onClick={onClose}>Close</Btn>
        </div>
      </div>
    </Modal>
  );
}
