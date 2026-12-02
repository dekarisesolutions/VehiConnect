import { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';
import { extractQrIdFromScan } from '../data/qrStore';

export default function CameraScanner({ onDetected }) {
  const rawId = useId().replace(/:/g, '');
  const containerId = `vehiconnect-qr-reader-${rawId}`;
  const scannerRef = useRef(null);
  const handledRef = useRef(false);

  const [status, setStatus] = useState('idle'); // idle | starting | active | error
  const [errorMessage, setErrorMessage] = useState('');

  const stopScanner = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      await instance.clear();
    } catch {
      // Ignore cleanup errors during unmount
    }
  };

  const startScanner = async () => {
    handledRef.current = false;
    setStatus('starting');
    setErrorMessage('');

    await stopScanner();

    try {
      const html5QrCode = new Html5Qrcode(containerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (handledRef.current) return;
          const qrId = extractQrIdFromScan(decodedText);
          if (qrId) {
            handledRef.current = true;
            stopScanner().finally(() => {
              onDetected(qrId, decodedText);
            });
          } else {
            setErrorMessage(`Scanned unrecognized QR content: "${decodedText}"`);
          }
        },
        () => {
          // Ignore per-frame decode misses
        }
      );

      setStatus('active');
    } catch (err) {
      setStatus('error');
      const msg =
        err?.message ||
        'Camera access denied or no camera device detected in this browser.';
      setErrorMessage(msg);
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Camera QR Scanner</h3>
          <p className="text-xs text-slate-500">
            Point your camera at any generated VehiConnect QR sticker.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {status === 'active' ? (
            <button
              type="button"
              onClick={() => {
                stopScanner();
                setStatus('idle');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <CameraOff className="h-4 w-4" />
              Stop Camera
            </button>
          ) : (
            <button
              type="button"
              onClick={startScanner}
              disabled={status === 'starting'}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {status === 'error' ? (
                <RefreshCw className="h-4 w-4" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
              {status === 'starting'
                ? 'Starting Camera...'
                : status === 'error'
                  ? 'Retry Camera'
                  : 'Start Camera Scan'}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
        <div id={containerId} className="min-h-[260px] w-full" />
        {status === 'idle' && (
          <div className="-mt-[260px] flex h-[260px] flex-col items-center justify-center px-6 text-center text-slate-300">
            <Camera className="h-10 w-10 text-slate-500" />
            <p className="mt-3 text-sm font-medium">Camera preview is paused</p>
            <p className="mt-1 text-xs text-slate-400">
              Click &ldquo;Start Camera Scan&rdquo; and allow browser camera permissions.
            </p>
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
