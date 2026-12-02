import { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { SMS_TEMPLATES } from '../data/qrStore';
import { useToast } from './ToastContext';

export default function SmsTemplateModal({ open, mobileNumber, vehicleNumber, onClose }) {
  const [selectedId, setSelectedId] = useState(SMS_TEMPLATES[0].id);
  const [customMessage, setCustomMessage] = useState('');
  const [error, setError] = useState('');
  const { showToast } = useToast();

  if (!open) return null;

  const selectedTemplate = SMS_TEMPLATES.find((t) => t.id === selectedId);
  const finalMessage =
    selectedId === 'custom' ? customMessage.trim() : selectedTemplate?.message || '';

  const cleanPhone = (mobileNumber || '').replace(/[^\d+]/g, '');

  const handleSendSms = (e) => {
    e.preventDefault();
    if (!finalMessage) {
      setError('Please enter your custom message before opening SMS.');
      return;
    }

    const bodyText = `[VehiConnect - ${vehicleNumber}] ${finalMessage}`;
    const smsHref = `sms:${cleanPhone}?body=${encodeURIComponent(bodyText)}`;
    showToast('Opening device SMS app...', 'info');
    window.location.href = smsHref;
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Choose Alert Message</h3>
              <p className="text-xs text-slate-500">
                Select a quick template to notify the owner
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close SMS modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSendSms} className="mt-5 space-y-2.5">
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {SMS_TEMPLATES.map((tpl, idx) => {
              const isSelected = selectedId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(tpl.id);
                    setError('');
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {tpl.id === 'custom' ? 'Custom Message' : tpl.message}
                    </p>
                    {tpl.id === 'custom' && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        Write your own alert note
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedId === 'custom' && (
            <div className="pt-2">
              <textarea
                rows={3}
                value={customMessage}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  setError('');
                }}
                placeholder="Type your message to the vehicle owner..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
            </div>
          )}

          <div className="pt-3 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-2 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700"
            >
              <Send className="h-4 w-4" />
              Open SMS App
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
