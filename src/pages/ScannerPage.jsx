import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, QrCode, ScanLine } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import CameraScanner from '../components/CameraScanner';
import { extractQrIdFromScan, loadQrRecords } from '../data/qrStore';
import { useToast } from '../components/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function ScannerPage() {
  const [manualInput, setManualInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [records] = useState(() => loadQrRecords());
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleDetected = (qrId) => {
    showToast(`Detected ${qrId} — opening public QR view`, 'success');
    navigate(`/q/${qrId}`);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const trimmed = manualInput.trim();
    if (!trimmed) {
      setInputError('Enter a QR ID (e.g. QR000001) or full QR URL.');
      return;
    }

    const extracted = extractQrIdFromScan(trimmed);
    if (extracted) {
      setInputError('');
      navigate(`/q/${extracted}`);
      return;
    }

    // Also allow testing an invalid QR ID directly to demonstrate Invalid QR state
    const cleanId = trimmed.replace(/^.*\/q\//i, '').trim();
    if (cleanId) {
      setInputError('');
      navigate(`/q/${cleanId}`);
      return;
    }

    setInputError('Unable to parse QR code.');
  };

  return (
    <AdminLayout>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          QR Scanner & Scan Simulator
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Scan a physical/screen QR code using your device camera or simulate scanning any QR ID.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CameraScanner onDetected={handleDetected} />

        {/* Manual / Demo Scan Simulator */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ScanLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Manual Scan Simulator
                </h3>
                <p className="text-xs text-slate-500">
                  Test Pending, Active, Disabled, or Invalid QR states without a camera.
                </p>
              </div>
            </div>

            <form onSubmit={handleManualSubmit} className="mt-5 space-y-3">
              <label
                htmlFor="manual-qr-input"
                className="block text-xs font-semibold tracking-wide text-slate-600 uppercase"
              >
                QR ID or Scanned URL
              </label>
              <div className="flex gap-2">
                <input
                  id="manual-qr-input"
                  type="text"
                  value={manualInput}
                  onChange={(e) => {
                    setManualInput(e.target.value);
                    setInputError('');
                  }}
                  placeholder="e.g. QR000001 or http://localhost:5173/q/QR000003"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Open
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {inputError && <p className="text-xs font-medium text-rose-600">{inputError}</p>}
            </form>

            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Quick Test Shortcuts
              </p>
              <div className="mt-2.5 space-y-2">
                {records.slice(0, 5).map((qr) => (
                  <button
                    key={qr.id}
                    type="button"
                    onClick={() => navigate(`/q/${qr.id}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <QrCode className="h-4 w-4 text-slate-500" />
                      <span className="font-mono text-sm font-bold text-slate-900">{qr.id}</span>
                      {qr.owner && (
                        <span className="text-xs text-slate-500">
                          • {qr.owner.vehicleNumber}
                        </span>
                      )}
                    </div>
                    <StatusBadge status={qr.status} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => navigate('/q/QR999999')}
                  className="flex w-full items-center justify-between rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
                >
                  <div className="flex items-center gap-2.5">
                    <QrCode className="h-4 w-4 text-slate-400" />
                    <span className="font-mono text-sm font-bold text-slate-700">QR999999</span>
                    <span className="text-xs text-slate-500">• Unissued tag test</span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    Invalid
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
