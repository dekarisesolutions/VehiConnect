import { useState } from 'react';
import { QrCode, Sparkles, X } from 'lucide-react';
import { formatQrId, getNextCounter } from '../data/qrStore';

export default function GenerateQrModal({ open, records, onGenerate, onClose }) {
  const [mode, setMode] = useState('single');
  const [quantity, setQuantity] = useState(5);
  const [error, setError] = useState('');

  if (!open) return null;

  const effectiveCount = mode === 'single' ? 1 : Number(quantity) || 0;
  const startNum = getNextCounter(records) + 1;
  const endNum = startNum + Math.max(0, effectiveCount - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'batch') {
      if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 50) {
        setError('Please enter a batch quantity between 1 and 50.');
        return;
      }
    }
    setError('');
    onGenerate(effectiveCount);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Generate QR Codes</h3>
              <p className="text-xs text-slate-500">Auto-assigned sequential VehiConnect IDs</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('single');
                setError('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Single QR
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('batch');
                setError('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'batch'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Multiple (Batch)
            </button>
          </div>

          {mode === 'batch' && (
            <div>
              <label
                htmlFor="qr-batch-count"
                className="block text-sm font-medium text-slate-700"
              >
                Number of QR Codes (1–50)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[3, 5, 10, 20].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQuantity(preset);
                      setError('');
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      Number(quantity) === preset
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset} QRs
                  </button>
                ))}
              </div>
              <input
                id="qr-batch-count"
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setError('');
                }}
                className="mt-3 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Assigned ID{effectiveCount > 1 ? 's' : ''}</span>
              <span>Initial Status: Pending</span>
            </div>
            <p className="mt-1.5 font-mono text-sm font-semibold text-slate-900">
              {effectiveCount <= 1
                ? formatQrId(startNum)
                : `${formatQrId(startNum)} → ${formatQrId(endNum)}`}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <Sparkles className="h-4 w-4" />
              Generate {effectiveCount > 1 ? `${effectiveCount} QRs` : 'QR Code'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
