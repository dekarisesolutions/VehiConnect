/**
 * Exports a crisp branded PNG sticker from a rendered QRCodeCanvas element.
 */
export function downloadQrPng(canvasElement, qrId) {
  if (!canvasElement) return false;

  const padding = 36;
  const headerHeight = 46;
  const footerHeight = 52;
  const qrSize = canvasElement.width;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = qrSize + padding * 2;
  outCanvas.height = qrSize + padding * 2 + headerHeight + footerHeight;

  const ctx = outCanvas.getContext('2d');
  if (!ctx) return false;

  // White card background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

  // Subtle outer border
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, outCanvas.width - 4, outCanvas.height - 4);

  // Header brand text
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VehiConnect', outCanvas.width / 2, 34);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px Inter, system-ui, sans-serif';
  ctx.fillText('SCAN TO CONTACT VEHICLE OWNER', outCanvas.width / 2, 54);

  // Draw QR canvas
  ctx.drawImage(canvasElement, padding, headerHeight + 22);

  // Footer QR ID
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText(qrId, outCanvas.width / 2, headerHeight + 22 + qrSize + 36);

  const dataUrl = outCanvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${qrId}-vehiconnect.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function validateRegistrationInput({ fullName, mobileNumber, vehicleNumber }) {
  const errors = {};

  const trimmedName = fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Please enter at least 2 characters.';
  }

  const normalizedPhone = mobileNumber.replace(/[\s()-]/g, '');
  if (!normalizedPhone) {
    errors.mobileNumber = 'Mobile number is required.';
  } else if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
    errors.mobileNumber = 'Enter a valid 10 to 15 digit mobile number.';
  }

  const trimmedVehicle = vehicleNumber.trim();
  if (!trimmedVehicle) {
    errors.vehicleNumber = 'Vehicle number is required.';
  } else if (!/^[A-Za-z0-9\s-]{4,16}$/.test(trimmedVehicle)) {
    errors.vehicleNumber = 'Enter a valid vehicle registration number (e.g. MH 12 AB 4589).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
