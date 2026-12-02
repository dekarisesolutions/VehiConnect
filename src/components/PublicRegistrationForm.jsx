import { useState } from 'react';
import { Car, CheckCircle2, Phone, QrCode, ShieldCheck, User } from 'lucide-react';
import { validateRegistrationInput } from '../utils/qrExport';

export default function PublicRegistrationForm({ qrId, onRegister }) {
  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    vehicleNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateRegistrationInput(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      onRegister(form);
    } catch (err) {
      setSubmitError(err?.message || 'Registration failed.');
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-600/20">
          Pending Registration
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
          <QrCode className="h-3.5 w-3.5 text-indigo-600" />
          {qrId}
        </span>
      </div>

      <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
        Activate Your Vehicle Tag
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
        Link your vehicle to <span className="font-mono font-semibold text-slate-700">{qrId}</span>.
        Your mobile number stays hidden from anyone scanning this tag.
      </p>

      {submitError && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="reg-full-name" className="block text-sm font-semibold text-slate-700">
            Full Name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-full-name"
              type="text"
              value={form.fullName}
              onChange={handleChange('fullName')}
              placeholder="e.g. Aarav Sharma"
              className={`w-full rounded-xl border py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
                errors.fullName
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-slate-50 focus:border-indigo-500 focus:bg-white focus:ring-indigo-500/20'
              }`}
            />
          </div>
          {errors.fullName && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-mobile" className="block text-sm font-semibold text-slate-700">
            Mobile Number
          </label>
          <div className="relative mt-1.5">
            <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-mobile"
              type="tel"
              value={form.mobileNumber}
              onChange={handleChange('mobileNumber')}
              placeholder="e.g. +91 98765 43210"
              className={`w-full rounded-xl border py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
                errors.mobileNumber
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-slate-50 focus:border-indigo-500 focus:bg-white focus:ring-indigo-500/20'
              }`}
            />
          </div>
          {errors.mobileNumber && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.mobileNumber}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-vehicle" className="block text-sm font-semibold text-slate-700">
            Vehicle Number
          </label>
          <div className="relative mt-1.5">
            <Car className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-vehicle"
              type="text"
              value={form.vehicleNumber}
              onChange={handleChange('vehicleNumber')}
              placeholder="e.g. MH 12 AB 4589"
              className={`w-full rounded-xl border py-3 pr-4 pl-10 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
                errors.vehicleNumber
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-slate-50 focus:border-indigo-500 focus:bg-white focus:ring-indigo-500/20'
              }`}
            />
          </div>
          {errors.vehicleNumber && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.vehicleNumber}</p>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-indigo-50/70 p-3 text-xs text-indigo-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <span>
            This QR code can only be registered once. After activation, anyone scanning it can reach
            you without seeing your phone number.
          </span>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Activate & Register Vehicle
        </button>
      </form>
    </div>
  );
}
