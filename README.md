# VehiConnect — Smart Vehicle QR Contact System (Frontend Demo)

A frontend-only React + Vite prototype for generating, registering, scanning, and managing smart vehicle contact QR codes using browser `localStorage` for persistence.

## Tech Stack

- React 19 + Vite
- Tailwind CSS v4
- React Router DOM
- Lucide React
- `qrcode.react` (QR code generation & PNG sticker export)
- `html5-qrcode` (camera-based QR scanning)
- Browser `localStorage` (no backend or external database)

## Installation & Run Instructions

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To create a production build:

```bash
npm run build
```

## Key Routes

- `/admin` — Admin Dashboard (KPI cards, single/batch QR generation, search/filter, PNG download, print sticker, disable/enable, reset to pending, delete, demo data reset)
- `/admin/scanner` — Camera QR scanner (`html5-qrcode`) and manual scan simulator
- `/q/:qrId` — Public QR landing route:
  - **Pending**: Mobile-first vehicle registration form (`Full Name`, `Mobile Number`, `Vehicle Number`)
  - **Active**: Privacy-safe vehicle contact card with `tel:` call button and `sms:` alert template selector (owner mobile number is never displayed)
  - **Disabled**: Inactive QR message
  - **Invalid**: Unrecognized QR ID message
