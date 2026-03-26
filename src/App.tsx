import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/auth/LoginPage';
// Employee
import AssetConfirm from './pages/employee/AssetConfirm';
import PolicyPage from './pages/employee/PolicyPage';
import EmployeeMaintenancePage from './pages/employee/MaintenancePage';
// Manager
import RequestPage from './pages/manager/RequestPage';
import ManagerMaintenancePage from './pages/manager/MaintenancePage';
// IT
import Dashboard from './pages/it_service/Dashboard';
import AllocationPage from './pages/it_service/AllocationPage';
import ITComingSoon from './pages/it_service/ComingSoon';
// PQLTS
import ApprovalPage from './pages/pqlts/ApprovalPage';
import PQLTSComingSoon from './pages/pqlts/ComingSoon';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fafc' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Đang tải...</p>
      </div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.vaitro)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.vaitro === 'NHANVIEN')    return <Navigate to="/employee/confirm"  replace />;
  if (user.vaitro === 'TRUONGPHONG') return <Navigate to="/manager/requests"  replace />;
  if (user.vaitro === 'ITSD')        return <Navigate to="/it/dashboard"      replace />;
  if (user.vaitro === 'PQLTS')       return <Navigate to="/pqlts/approval"    replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<RootRedirect />} />

            {/* ── Nhân viên ── */}
            <Route path="employee/confirm"     element={<ProtectedRoute roles={['NHANVIEN']}><AssetConfirm /></ProtectedRoute>} />
            <Route path="employee/policy"      element={<ProtectedRoute roles={['NHANVIEN']}><PolicyPage /></ProtectedRoute>} />
            <Route path="employee/maintenance" element={<ProtectedRoute roles={['NHANVIEN']}><EmployeeMaintenancePage /></ProtectedRoute>} />

            {/* ── Trưởng phòng ── */}
            <Route path="manager/requests"    element={<ProtectedRoute roles={['TRUONGPHONG']}><RequestPage /></ProtectedRoute>} />
            <Route path="manager/maintenance" element={<ProtectedRoute roles={['TRUONGPHONG']}><ManagerMaintenancePage /></ProtectedRoute>} />

            {/* ── IT Service Desk ── */}
            <Route path="it/dashboard"   element={<ProtectedRoute roles={['ITSD']}><Dashboard /></ProtectedRoute>} />
            <Route path="it/allocation"  element={<ProtectedRoute roles={['ITSD']}><AllocationPage /></ProtectedRoute>} />
            <Route path="it/recovery"    element={<ProtectedRoute roles={['ITSD']}><ITComingSoon title="Thu hồi thiết bị" description="Quản lý việc thu hồi thiết bị từ nhân viên" /></ProtectedRoute>} />
            <Route path="it/inventory"   element={<ProtectedRoute roles={['ITSD']}><ITComingSoon title="Kiểm kê" description="Quản lý kiểm kê hàng tháng và hàng năm" /></ProtectedRoute>} />
            <Route path="it/maintenance" element={<ProtectedRoute roles={['ITSD']}><ITComingSoon title="Bảo trì sửa chữa" description="Quản lý bảo trì và sửa chữa thiết bị" /></ProtectedRoute>} />

            {/* ── PQLTS ── */}
            <Route path="pqlts/dashboard"   element={<ProtectedRoute roles={['PQLTS']}><Dashboard /></ProtectedRoute>} />
            <Route path="pqlts/approval"    element={<ProtectedRoute roles={['PQLTS']}><ApprovalPage /></ProtectedRoute>} />
            <Route path="pqlts/recovery"    element={<ProtectedRoute roles={['PQLTS']}><PQLTSComingSoon title="Thu hồi thiết bị" description="Quản lý việc thu hồi thiết bị từ nhân viên" /></ProtectedRoute>} />
            <Route path="pqlts/inventory"   element={<ProtectedRoute roles={['PQLTS']}><PQLTSComingSoon title="Kiểm kê" description="Quản lý kiểm kê hàng tháng và hàng năm" /></ProtectedRoute>} />
            <Route path="pqlts/maintenance" element={<ProtectedRoute roles={['PQLTS']}><PQLTSComingSoon title="Bảo trì sửa chữa" description="Quản lý bảo trì và sửa chữa thiết bị" /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}