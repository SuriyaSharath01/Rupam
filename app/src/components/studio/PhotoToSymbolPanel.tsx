import { useEffect, useState, type ChangeEvent } from 'react';
import { vectorisePhotoOffline, type VectorisePhotoResult } from '../../services/symbolVectoriser';

const PANEL_ID = 'photo-to-symbol-offline-panel';

export function PhotoToSymbolPanel() {
  const [expanded, setExpanded] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [detail, setDetail] = useState(6);
  const [result, setResult] = useState<VectorisePhotoResult | null>(null);
  const [status, setStatus] = useState('Choose an image stored on this device to begin.');
  const [processing, setProcessing] = useState(false);
  const svgUrl = result
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`
    : null;

  useEffect(() => {
    if (!photo) return;
    let cancelled = false;

    void vectorisePhotoOffline(photo, { detail })
      .then((nextResult) => {
        if (cancelled) return;
        setResult(nextResult);
        setStatus(
          nextResult.backend === 'vtracer-wasm'
            ? 'Symbol created with the self-hosted VTracer WebAssembly module.'
            : 'Symbol created locally with the Canvas fallback.'
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStatus(error instanceof Error ? error.message : 'The local image could not be converted.');
      })
      .finally(() => {
        if (!cancelled) setProcessing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [photo, detail]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextPhoto = event.currentTarget.files?.[0] ?? null;
    setPhoto(nextPhoto);
    setResult(null);
    setProcessing(Boolean(nextPhoto));
    setStatus(nextPhoto ? 'Creating the symbol locally…' : 'Choose an image stored on this device to begin.');
    if (!nextPhoto) {
      event.currentTarget.value = '';
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const objectUrl = URL.createObjectURL(
      new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' })
    );
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'rupam-offline-symbol.svg';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-600 bg-white p-4">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={PANEL_ID}
        onClick={() => setExpanded((open) => !open)}
        className="min-h-12 w-full rounded-lg bg-slate-900 px-4 py-3 text-left text-base font-bold text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B84710]"
      >
        Convert Photo to Symbol (Offline)
      </button>

      <div id={PANEL_ID} hidden={!expanded} className="pt-4">
        <p className="text-base leading-relaxed text-slate-800">
          Zero-PII: runs locally in your browser. Your photo is not uploaded.
        </p>

        <div className="mt-3">
          <label
            htmlFor="offline-symbol-photo"
            className="mb-1 block text-base font-semibold text-slate-900"
          >
            Choose a local photo
          </label>
          <input
            id="offline-symbol-photo"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/bmp,image/gif"
            onChange={handlePhotoChange}
            className="min-h-12 w-full rounded-lg border-2 border-slate-600 bg-white p-2 text-base text-slate-900 file:mr-3 file:min-h-12 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:font-semibold file:text-white"
          />
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="offline-symbol-detail" className="text-base font-semibold text-slate-900">
              Detail and contrast
            </label>
            <output htmlFor="offline-symbol-detail" className="text-base font-bold text-slate-900">
              {detail} of 10
            </output>
          </div>
          <input
            id="offline-symbol-detail"
            type="range"
            min="1"
            max="10"
            step="1"
            value={detail}
            onChange={(event) => {
              const nextDetail = Number(event.currentTarget.value);
              setDetail(nextDetail);
              if (photo) {
                setResult(null);
                setProcessing(true);
                setStatus('Creating the symbol locally…');
              }
            }}
            aria-describedby="offline-symbol-detail-help"
            className="min-h-12 w-full accent-[#B84710]"
          />
          <p id="offline-symbol-detail-help" className="text-base leading-relaxed text-slate-700">
            Higher settings keep more small details and stronger dark areas.
          </p>
        </div>

        <p aria-live="polite" className="mt-3 min-h-6 text-base font-semibold text-slate-900">
          {processing ? 'Working locally…' : status}
        </p>

        {svgUrl && result && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <img
              src={svgUrl}
              alt="Preview of the simplified photo symbol in slate, orange and white."
              className="h-40 w-40 rounded-lg border-2 border-slate-600 bg-white object-contain p-2"
            />
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-12 rounded-lg bg-[#B84710] px-4 py-3 text-base font-bold text-white hover:bg-[#963A0D] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Download SVG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
