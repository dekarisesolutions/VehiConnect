import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Printer,
  ShieldCheck,
  User,
  Car,
  Phone,
  X,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { downloadQrPng } from '../utils/qrExport';
import { formatDate, maskPhoneNumber } from '../data/qrStore';
import { useToast } from './ToastContext';

export default function QrPreviewModal({ qr, onClose }) {
  const canvasWrapRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  if (!qr) return null;

  const handleDownload = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (downloadQrPng(canvas, qr.id)) {
      showToast(`Downloaded ${qr.id}-vehiconnect.png`, 'success');
    } else {
      showToast('Unable to export QR image.', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(qr.url);
      setCopied(true);
      showToast('QR URL copied to clipboard', 'info');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not copy URL automatically.', 'error');
    }
  };

  const handleSimulateScan = () => {
    onClose();
    navigate(`/q/${qr.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-bold text-slate-900">{qr.id}</span>
            <StatusBadge status={qr.status} />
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

        {/* Printable sticker card */}
        <div
          id="qr-print-area"
          className="mt-5 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-indigo-600 uppercase">
            <ShieldCheck className="h-4 w-4" />
            VehiConnect Smart Tag
          </div>
          <p className="mt-1 text-xs text-slate-500">Scan to contact vehicle owner privately</p>

          <div
            ref={canvasWrapRef}
            className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <QRCodeCanvas
              value={qr.url}
              size={200}
              bgColor="#ffffff"
              fgColor="#0f172a"
              level="H"
              includeMargin={false}
            />
          </div>

          <p className="mt-4 font-mono text-base font-bold tracking-wide text-slate-900">
            {qr.id}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Created {formatDate(qr.createdAt)}</p>
        </div>

        {/* URL bar */}
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="flex-1 truncate font-mono text-xs text-slate-600">{qr.url}</span>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Registered Owner Details if available */}
        {qr.owner && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Registered Vehicle Info
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium">{qr.owner.fullName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Car className="h-4 w-4 text-slate-400" />
                <span className="font-mono font-semibold">{qr.owner.vehicleNumber}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm text-slate-700 sm:col-span-2">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span className="font-mono">
                    {showPhone ? qr.owner.mobileNumber : maskPhoneNumber(qr.owner.mobileNumber)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhone((v) => !v)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {showPhone ? 'Hide' : 'Reveal'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            PNG
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleSimulateScan}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <ExternalLink className="h-4 w-4" />
            Simulate Scan
          </button>
        </div>
      </div>
    </div>
  );
}
