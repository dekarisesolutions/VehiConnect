import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Ban, Camera, ShieldCheck } from 'lucide-react';
import { getQrById, QR_STATUS, registerQrOwner } from '../data/qrStore';
import PublicRegistrationForm from '../components/PublicRegistrationForm';
import VehicleContactCard from '../components/VehicleContactCard';
import { useToast } from '../components/ToastContext';

export default function PublicQrPage() {
  const { qrId } = useParams();
  const [qrRecord, setQrRecord] = useState(() => getQrById(qrId));
  const { showToast } = useToast();

  useEffect(() => {
    setQrRecord(getQrById(qrId));
  }, [qrId]);

  const handleRegister = (formInput) => {
    const updated = registerQrOwner(qrId, formInput);
    setQrRecord(updated);
    showToast(`${updated.id} activated! Vehicle contact card is now live.`, 'success');
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-100 via-slate-50 to-white">
      {/* Compact Public Top Nav */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">VehiConnect</span>
              <span className="block text-[11px] text-slate-500">Smart Vehicle Contact</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/scanner"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Camera className="h-3.5 w-3.5" />
              Scanner
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Center Stage */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        {!qrRecord && (
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Invalid QR Code</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              The tag ID <span className="font-mono font-bold text-slate-800">{qrId}</span> does not
              exist in this VehiConnect system or may have been deleted.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                to="/admin/scanner"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Scan Another QR
              </Link>
              <Link
                to="/admin"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Go to Admin
              </Link>
            </div>
          </div>
        )}

        {qrRecord?.status === QR_STATUS.DISABLED && (
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Ban className="h-8 w-8" />
            </div>
            <span className="mt-4 inline-block rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
              {qrRecord.id}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">QR Tag Inactive</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              This vehicle QR code has been temporarily disabled by the administrator and cannot
              receive calls or messages right now.
            </p>
            <div className="mt-6">
              <Link
                to="/admin"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Return to Admin Dashboard
              </Link>
            </div>
          </div>
        )}

        {qrRecord?.status === QR_STATUS.PENDING && (
          <PublicRegistrationForm qrId={qrRecord.id} onRegister={handleRegister} />
        )}

        {qrRecord?.status === QR_STATUS.ACTIVE && <VehicleContactCard qr={qrRecord} />}
      </main>
    </div>
  );
}
