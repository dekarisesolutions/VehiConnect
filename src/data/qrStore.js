const STORAGE_KEY = 'vehiconnect_qr_records_v1';
const COUNTER_KEY = 'vehiconnect_qr_counter_v1';

export const QR_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  DISABLED: 'disabled',
};

export const SMS_TEMPLATES = [
  {
    id: 'parked_incorrectly',
    label: 'Parked Incorrectly',
    message: 'Your vehicle is parked incorrectly. Please check.',
  },
  {
    id: 'lights_on',
    label: 'Lights Are ON',
    message: 'Your vehicle lights are ON.',
  },
  {
    id: 'blocking_way',
    label: 'Blocking the Way',
    message: 'Your vehicle is blocking the way.',
  },
  {
    id: 'blocking_vehicle',
    label: 'Blocking My Vehicle',
    message: 'Your vehicle is blocking my vehicle.',
  },
  {
    id: 'emergency',
    label: 'Emergency Contact',
    message: 'Emergency! Please contact me.',
  },
  {
    id: 'custom',
    label: 'Custom Message',
    message: '',
  },
];

export function buildQrUrl(qrId) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:5173';
  return `${origin}/q/${qrId}`;
}

export function formatQrId(num) {
  return `QR${String(num).padStart(6, '0')}`;
}

export function extractQrIdFromScan(decodedText) {
  if (!decodedText) return null;
  const trimmed = decodedText.trim();
  const urlMatch = trimmed.match(/\/q\/(QR\d{6,})/i);
  if (urlMatch) {
    return urlMatch[1].toUpperCase();
  }
  const directMatch = trimmed.match(/^(QR\d{6,})$/i);
  if (directMatch) {
    return directMatch[1].toUpperCase();
  }
  return null;
}

function createSampleRecords() {
  const now = Date.now();
  return [
    {
      id: 'QR000001',
      url: buildQrUrl('QR000001'),
      status: QR_STATUS.ACTIVE,
      createdAt: new Date(now - 5 * 86400000).toISOString(),
      owner: {
        fullName: 'Aarav Sharma',
        mobileNumber: '+919876543210',
        vehicleNumber: 'MH 12 AB 4589',
        registeredAt: new Date(now - 4 * 86400000).toISOString(),
      },
    },
    {
      id: 'QR000002',
      url: buildQrUrl('QR000002'),
      status: QR_STATUS.ACTIVE,
      createdAt: new Date(now - 4 * 86400000).toISOString(),
      owner: {
        fullName: 'Priya Nair',
        mobileNumber: '+919811223344',
        vehicleNumber: 'KA 01 MJ 7721',
        registeredAt: new Date(now - 3 * 86400000).toISOString(),
      },
    },
    {
      id: 'QR000003',
      url: buildQrUrl('QR000003'),
      status: QR_STATUS.PENDING,
      createdAt: new Date(now - 2 * 86400000).toISOString(),
      owner: null,
    },
    {
      id: 'QR000004',
      url: buildQrUrl('QR000004'),
      status: QR_STATUS.PENDING,
      createdAt: new Date(now - 1 * 86400000).toISOString(),
      owner: null,
    },
    {
      id: 'QR000005',
      url: buildQrUrl('QR000005'),
      status: QR_STATUS.DISABLED,
      createdAt: new Date(now - 6 * 86400000).toISOString(),
      owner: {
        fullName: 'Rohan Verma',
        mobileNumber: '+919900112233',
        vehicleNumber: 'DL 04 CA 9012',
        registeredAt: new Date(now - 5 * 86400000).toISOString(),
      },
    },
  ];
}

function getHighestIdNumber(records) {
  return records.reduce((max, record) => {
    const match = record.id.match(/^QR(\d+)$/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
}

export function loadQrRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const samples = createSampleRecords();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      localStorage.setItem(COUNTER_KEY, String(getHighestIdNumber(samples)));
      return samples;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Invalid storage format');
    }
    return parsed;
  } catch {
    const samples = createSampleRecords();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
    localStorage.setItem(COUNTER_KEY, String(getHighestIdNumber(samples)));
    return samples;
  }
}

export function saveQrRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function getNextCounter(records) {
  const stored = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10);
  const highest = getHighestIdNumber(records);
  return Math.max(Number.isNaN(stored) ? 0 : stored, highest);
}

export function generateQrRecords(count = 1) {
  const safeCount = Math.max(1, Math.min(50, Number(count) || 1));
  const current = loadQrRecords();
  let counter = getNextCounter(current);
  const created = [];

  for (let i = 0; i < safeCount; i += 1) {
    counter += 1;
    const id = formatQrId(counter);
    created.push({
      id,
      url: buildQrUrl(id),
      status: QR_STATUS.PENDING,
      createdAt: new Date().toISOString(),
      owner: null,
    });
  }

  const updated = [...created.reverse(), ...current];
  saveQrRecords(updated);
  localStorage.setItem(COUNTER_KEY, String(counter));
  return { updated, created };
}

export function getQrById(qrId) {
  if (!qrId) return null;
  const normalized = qrId.trim().toUpperCase();
  const records = loadQrRecords();
  return records.find((item) => item.id.toUpperCase() === normalized) || null;
}

export function registerQrOwner(qrId, ownerInput) {
  const records = loadQrRecords();
  const index = records.findIndex(
    (item) => item.id.toUpperCase() === qrId.trim().toUpperCase()
  );

  if (index === -1) {
    throw new Error('Invalid QR code ID.');
  }

  const target = records[index];
  if (target.status !== QR_STATUS.PENDING) {
    throw new Error('This QR code has already been registered or is disabled.');
  }

  const updatedRecord = {
    ...target,
    status: QR_STATUS.ACTIVE,
    owner: {
      fullName: ownerInput.fullName.trim(),
      mobileNumber: ownerInput.mobileNumber.trim(),
      vehicleNumber: ownerInput.vehicleNumber.trim().toUpperCase(),
      registeredAt: new Date().toISOString(),
    },
  };

  const next = [...records];
  next[index] = updatedRecord;
  saveQrRecords(next);
  return updatedRecord;
}

export function disableQrRecord(qrId) {
  const records = loadQrRecords();
  const next = records.map((item) =>
    item.id === qrId ? { ...item, status: QR_STATUS.DISABLED } : item
  );
  saveQrRecords(next);
  return next;
}

export function enableQrRecord(qrId) {
  const records = loadQrRecords();
  const next = records.map((item) => {
    if (item.id !== qrId) return item;
    return {
      ...item,
      status: item.owner ? QR_STATUS.ACTIVE : QR_STATUS.PENDING,
    };
  });
  saveQrRecords(next);
  return next;
}

export function resetQrToPending(qrId) {
  const records = loadQrRecords();
  const next = records.map((item) =>
    item.id === qrId
      ? { ...item, status: QR_STATUS.PENDING, owner: null }
      : item
  );
  saveQrRecords(next);
  return next;
}

export function deleteQrRecord(qrId) {
  const records = loadQrRecords();
  const next = records.filter((item) => item.id !== qrId);
  saveQrRecords(next);
  return next;
}

export function resetDemoData() {
  const samples = createSampleRecords();
  saveQrRecords(samples);
  localStorage.setItem(COUNTER_KEY, String(getHighestIdNumber(samples)));
  return samples;
}

export function maskPhoneNumber(phone) {
  if (!phone) return '—';
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.length <= 4) return '••••';
  return `${cleaned.slice(0, 3)}•••••${cleaned.slice(-2)}`;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
