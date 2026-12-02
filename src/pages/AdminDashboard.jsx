import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  Plus,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import QrTable from '../components/QrTable';
import GenerateQrModal from '../components/GenerateQrModal';
import QrPreviewModal from '../components/QrPreviewModal';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../components/ToastContext';
import {
  deleteQrRecord,
  disableQrRecord,
  enableQrRecord,
  generateQrRecords,
  loadQrRecords,
  QR_STATUS,
  resetDemoData,
  resetQrToPending,
} from '../data/qrStore';

export default function AdminDashboard() {
  const [records, setRecords] = useState(() => loadQrRecords());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [generateOpen, setGenerateOpen] = useState(false);
  const [previewQr, setPreviewQr] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const { showToast } = useToast();

  const stats = useMemo(() => {
    const active = records.filter((r) => r.status === QR_STATUS.ACTIVE).length;
    const pending = records.filter((r) => r.status === QR_STATUS.PENDING).length;
    const disabled = records.filter((r) => r.status === QR_STATUS.DISABLED).length;
    return {
      total: records.length,
      active,
      pending,
      disabled,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      const idMatch = item.id.toLowerCase().includes(q);
      const nameMatch = item.owner?.fullName?.toLowerCase().includes(q);
      const vehicleMatch = item.owner?.vehicleNumber?.toLowerCase().includes(q);
      return Boolean(idMatch || nameMatch || vehicleMatch);
    });
  }, [records, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'all';

  const handleGenerate = (count) => {
    const { updated, created } = generateQrRecords(count);
    setRecords(updated);
    setGenerateOpen(false);
    if (created.length === 1) {
      showToast(`Generated ${created[0].id} successfully.`, 'success');
      setPreviewQr(created[0]);
    } else {
      showToast(
        `Generated ${created.length} QR codes (${created[0].id} – ${
          created[created.length - 1].id
        }).`,
        'success'
      );
    }
  };

  const handleDisable = (qr) => {
    const updated = disableQrRecord(qr.id);
    setRecords(updated);
    showToast(`${qr.id} has been disabled.`, 'info');
  };

  const handleEnable = (qr) => {
    const updated = enableQrRecord(qr.id);
    setRecords(updated);
    showToast(`${qr.id} has been re-enabled.`, 'success');
  };

  const requestResetPending = (qr) => {
    setConfirmState({
      type: 'reset_pending',
      qr,
      tone: 'warning',
      title: `Reset ${qr.id} to Pending?`,
      description:
        'This will unlink the current vehicle owner registration and allow this QR code to be registered again.',
      confirmLabel: 'Reset to Pending',
    });
  };

  const requestDelete = (qr) => {
    setConfirmState({
      type: 'delete',
      qr,
      tone: 'danger',
      title: `Delete ${qr.id}?`,
      description:
        'This action permanently removes the QR record and any linked vehicle details from localStorage.',
      confirmLabel: 'Delete QR',
    });
  };

  const requestResetDemo = () => {
    setConfirmState({
      type: 'reset_demo',
      tone: 'warning',
      title: 'Reset All Demo Data?',
      description:
        'All custom QR codes and registrations will be replaced with the 5 default sample QR records.',
      confirmLabel: 'Reset Demo Data',
    });
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      const updated = deleteQrRecord(confirmState.qr.id);
      setRecords(updated);
      showToast(`Deleted ${confirmState.qr.id}.`, 'success');
    } else if (confirmState.type === 'reset_pending') {
      const updated = resetQrToPending(confirmState.qr.id);
      setRecords(updated);
      showToast(`${confirmState.qr.id} reset to Pending.`, 'success');
    } else if (confirmState.type === 'reset_demo') {
      const samples = resetDemoData();
      setRecords(samples);
      setSearchQuery('');
      setStatusFilter('all');
      showToast('Demo data restored to default sample records.', 'info');
    }
    setConfirmState(null);
  };

  const cards = [
    {
      key: 'all',
      label: 'Total QR Codes',
      value: stats.total,
      icon: QrCode,
      iconWrap: 'bg-indigo-50 text-indigo-600',
      ring: 'ring-indigo-500',
    },
    {
      key: QR_STATUS.ACTIVE,
      label: 'Active QR Codes',
      value: stats.active,
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-50 text-emerald-600',
      ring: 'ring-emerald-500',
    },
    {
      key: QR_STATUS.PENDING,
      label: 'Pending QR Codes',
      value: stats.pending,
      icon: Clock,
      iconWrap: 'bg-amber-50 text-amber-600',
      ring: 'ring-amber-500',
    },
    {
      key: QR_STATUS.DISABLED,
      label: 'Disabled QR Codes',
      value: stats.disabled,
      icon: Ban,
      iconWrap: 'bg-rose-50 text-rose-600',
      ring: 'ring-rose-500',
    },
  ];

  const filterTabs = [
    { id: 'all', label: 'All', count: stats.total },
    { id: QR_STATUS.ACTIVE, label: 'Active', count: stats.active },
    { id: QR_STATUS.PENDING, label: 'Pending', count: stats.pending },
    { id: QR_STATUS.DISABLED, label: 'Disabled', count: stats.disabled },
  ];

  return (
    <AdminLayout
      onOpenGenerate={() => setGenerateOpen(true)}
      onRequestResetDemo={requestResetDemo}
    >
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            QR Management Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Generate, monitor, simulate scans, and manage smart vehicle QR tags.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setGenerateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Generate QR
        </button>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setStatusFilter(card.key)}
              className={`flex items-center justify-between rounded-2xl border bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                isSelected ? `border-transparent ring-2 ${card.ring}` : 'border-slate-200'
              }`}
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconWrap}`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by QR ID, owner name, or vehicle number..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="mt-5">
        <QrTable
          records={filteredRecords}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSearchQuery('');
            setStatusFilter('all');
          }}
          onPreview={(qr) => setPreviewQr(qr)}
          onDisable={handleDisable}
          onEnable={handleEnable}
          onResetPending={requestResetPending}
          onDelete={requestDelete}
          onOpenGenerate={() => setGenerateOpen(true)}
        />
      </div>

      {/* Modals */}
      <GenerateQrModal
        open={generateOpen}
        records={records}
        onGenerate={handleGenerate}
        onClose={() => setGenerateOpen(false)}
      />

      <QrPreviewModal qr={previewQr} onClose={() => setPreviewQr(null)} />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        tone={confirmState?.tone || 'danger'}
        onConfirm={handleConfirmAction}
        onClose={() => setConfirmState(null)}
      />
    </AdminLayout>
  );
}
