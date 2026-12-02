import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Ban,
  CheckCircle,
  Download,
  ExternalLink,
  Eye,
  QrCode,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, maskPhoneNumber, QR_STATUS } from '../data/qrStore';
import { downloadQrPng } from '../utils/qrExport';
import { useToast } from './ToastContext';

export default function QrTable({
  records,
  hasActiveFilters,
  onClearFilters,
  onPreview,
  onDisable,
  onEnable,
  onResetPending,
  onDelete,
  onOpenGenerate,
}) {
  const [downloadTarget, setDownloadTarget] = useState(null);
  const hiddenCanvasRef = useRef(null);
  const { showToast } = useToast();

  const handleQuickDownload = (qr) => {
    setDownloadTarget(qr);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const canvas = hiddenCanvasRef.current?.querySelector('canvas');
        if (downloadQrPng(canvas, qr.id)) {
          showToast(`Downloaded ${qr.id}-vehiconnect.png`, 'success');
        } else {
          showToast('Could not generate PNG download.', 'error');
        }
        setDownloadTarget(null);
      });
    });
  };

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <QrCode className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {hasActiveFilters ? 'No matching QR codes found' : 'No QR codes generated yet'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500">
          {hasActiveFilters
            ? 'Try adjusting your search query or status filter to locate the QR record.'
            : 'Generate your first VehiConnect QR tag to get started.'}
        </p>
        <div className="mt-5">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear Search & Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenGenerate}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Generate QR Code
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Offscreen canvas for instant 1-click row PNG download */}
      {downloadTarget && (
        <div ref={hiddenCanvasRef} className="pointer-events-none fixed -left-[9999px] top-0">
          <QRCodeCanvas
            value={downloadTarget.url}
            size={240}
            bgColor="#ffffff"
            fgColor="#0f172a"
            level="H"
            includeMargin={false}
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <th className="px-5 py-3.5">QR Code</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Registered Owner & Vehicle</th>
              <th className="px-5 py-3.5">Created</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((qr) => {
              const isDisabled = qr.status === QR_STATUS.DISABLED;
              const isPending = qr.status === QR_STATUS.PENDING;

              return (
                <tr key={qr.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onPreview(qr)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                        title="Open QR Preview"
                      >
                        <QrCode className="h-5 w-5" />
                      </button>
                      <div>
                        <p className="font-mono font-bold text-slate-900">{qr.id}</p>
                        <p className="max-w-[200px] truncate text-xs text-slate-400">{qr.url}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 align-middle">
                    <StatusBadge status={qr.status} />
                  </td>

                  <td className="px-5 py-4 align-middle">
                    {qr.owner ? (
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {qr.owner.fullName}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                            {qr.owner.vehicleNumber}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Mobile: {maskPhoneNumber(qr.owner.mobileNumber)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-slate-400 italic">
                        Awaiting owner registration
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 align-middle text-xs font-medium text-slate-500 whitespace-nowrap">
                    {formatDate(qr.createdAt)}
                  </td>

                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/q/${qr.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        title="Simulate Scanning this QR Code"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Scan / Preview</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => onPreview(qr)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                        title="View & Print QR Sticker"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickDownload(qr)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                        title="Download PNG"
                      >
                        <Download className="h-4 w-4" />
                      </button>

                      {isDisabled ? (
                        <button
                          type="button"
                          onClick={() => onEnable(qr)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-100"
                          title="Re-enable QR"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDisable(qr)}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-amber-600 transition hover:bg-amber-50"
                          title="Disable QR"
                        >
                          <Ban className="h-4 w-4" />
                        </button>
                      )}

                      {!isPending && (
                        <button
                          type="button"
                          onClick={() => onResetPending(qr)}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                          title="Reset QR to Pending"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onDelete(qr)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50"
                        title="Delete QR"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
