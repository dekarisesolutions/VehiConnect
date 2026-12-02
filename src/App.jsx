import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ToastContext';
import AdminDashboard from './pages/AdminDashboard';
import ScannerPage from './pages/ScannerPage';
import PublicQrPage from './pages/PublicQrPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/scanner" element={<ScannerPage />} />
          <Route path="/q/:qrId" element={<PublicQrPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
