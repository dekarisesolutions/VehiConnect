import { useState } from 'react';
import { Car, Lock, MessageSquare, PhoneCall, QrCode, ShieldCheck, User } from 'lucide-react';
import SmsTemplateModal from './SmsTemplateModal';

export default function VehicleContactCard({ qr }) {
  const [smsOpen, setSmsOpen] = useState(false);

  const owner = qr.owner || {};
  const cleanPhone = (owner.mobileNumber || '').replace(/[^\d+]/g, '');

  return (
    <>
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
        {/* Card Header Banner */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 px-6 pt-6 pb-8 text-white">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Verified Active Tag
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
              <QrCode className="h-3.5 w-3.5" />
              {qr.id}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
              <Car className="h-7 w-7 text-indigo-300" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider text-indigo-200 uppercase">
                Vehicle Registration
              </p>
              <h1 className="mt-0.5 font-mono text-2xl font-extrabold tracking-wide text-white">
                {owner.vehicleNumber}
              </h1>
            </div>
          </div>
        </div>

        {/* Owner Info & Actions */}
        <div className="-mt-4 rounded-t-3xl bg-white px-6 pt-6 pb-7">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Vehicle Owner</p>
                <p className="text-base font-bold text-slate-900">{owner.fullName}</p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-slate-200/80 pt-3 text-xs font-medium text-slate-500">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              <span>Owner&apos;s mobile number is hidden for privacy</span>
            </div>
          </div>

          {/* Primary Call & SMS Buttons */}
          <div className="mt-6 space-y-3">
            <a
              href={`tel:${cleanPhone}`}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <PhoneCall className="h-5 w-5" />
              Call Owner
            </a>

            <button
              type="button"
              onClick={() => setSmsOpen(true)}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99]"
            >
              <MessageSquare className="h-5 w-5" />
              Send SMS
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            <span>Powered by VehiConnect Smart QR</span>
          </div>
        </div>
      </div>

      <SmsTemplateModal
        open={smsOpen}
        mobileNumber={owner.mobileNumber}
        vehicleNumber={owner.vehicleNumber}
        onClose={() => setSmsOpen(false)}
      />
    </>
  );
}
