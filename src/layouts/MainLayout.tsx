import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';

const pageTitles: Record<string, string> = {
  '/employee/confirm':     'Xác nhận Cấp phát Thiết bị',
  '/employee/policy':      'Chính sách Sử dụng Tài sản',
  '/employee/maintenance': 'Bảo trì và sửa chữa',
  '/manager/requests':     'Yêu cầu Cấp phát Thiết bị',
  '/manager/maintenance':  'Bảo trì và sửa chữa',
  '/it/dashboard':         'Dashboard',
  '/it/allocation':        'Cấp phát Thiết bị',
  '/it/inventory':         'Kho Thiết bị',
};

export default function MainLayout() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] ?? '';

  return (
    <div className="flex min-h-screen" style={{ background: '#f8fafc' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={title} />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}