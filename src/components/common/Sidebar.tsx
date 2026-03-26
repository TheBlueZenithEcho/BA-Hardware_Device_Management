import { NavLink, useNavigate } from 'react-router-dom';
import {
  Shield, Package, Wrench, LayoutDashboard,
  RotateCcw, ClipboardList, LogOut, ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { VaiTro } from '../../types';

interface NavItem { to: string; icon: React.ReactNode; label: string; }

function getNavItems(vaitro: VaiTro): NavItem[] {
  if (vaitro === 'NHANVIEN') return [
    { to: '/employee/confirm',     icon: <Package size={18} />,       label: 'Cấp phát' },
    { to: '/employee/maintenance', icon: <Wrench size={18} />,        label: 'Bảo trì sửa chữa' },
  ];
  if (vaitro === 'TRUONGPHONG') return [
    { to: '/manager/requests',    icon: <Package size={18} />,        label: 'Cấp phát' },
    { to: '/manager/maintenance', icon: <Wrench size={18} />,         label: 'Bảo trì sửa chữa' },
  ];
  if (vaitro === 'ITSD') return [
    { to: '/it/dashboard',   icon: <LayoutDashboard size={18} />,     label: 'Dashboard' },
    { to: '/it/allocation',  icon: <Package size={18} />,             label: 'Cấp phát' },
    { to: '/it/recovery',    icon: <RotateCcw size={18} />,           label: 'Thu hồi' },
    { to: '/it/inventory',   icon: <ClipboardList size={18} />,       label: 'Kiểm kê' },
    { to: '/it/maintenance', icon: <Wrench size={18} />,              label: 'Bảo trì sửa chữa' },
  ];
  if (vaitro === 'PQLTS') return [
    { to: '/pqlts/dashboard',  icon: <LayoutDashboard size={18} />,   label: 'Dashboard' },
    { to: '/pqlts/approval',   icon: <ClipboardCheck size={18} />,    label: 'Cấp phát' },
    { to: '/pqlts/recovery',   icon: <RotateCcw size={18} />,         label: 'Thu hồi' },
    { to: '/pqlts/inventory',  icon: <ClipboardList size={18} />,     label: 'Kiểm kê' },
    { to: '/pqlts/maintenance',icon: <Wrench size={18} />,            label: 'Bảo trì sửa chữa' },
  ];
  return [];
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user ? getNavItems(user.vaitro) : [];

  return (
    <aside className="w-[210px] min-h-screen flex flex-col shrink-0"
      style={{ background: '#1a2236', borderRight: '1px solid #232f45' }}>
      <div className="px-4 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#2563eb' }}>
          <Shield size={16} color="#fff" />
        </div>
        <div className="min-w-0">
          <p className="text-white font-semibold text-sm leading-tight truncate">Quản lý Thiết bị</p>
          <p className="text-xs truncate" style={{ color: '#60a5fa' }}>Công nghệ Thông tin</p>
        </div>
      </div>

      <nav className="flex-1 px-2 py-2 space-y-0.5">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-white' : 'hover:bg-white/5'}`
            }
            style={({ isActive }) => isActive ? { background: '#2563eb', color: '#fff' } : { color: '#94a3b8' }}>
            {item.icon}{item.label}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="px-4 pb-2 pt-2" style={{ borderTop: '1px solid #232f45' }}>
          <p className="text-white text-xs font-medium truncate pt-1">{user.hoten}</p>
          <p className="text-xs truncate" style={{ color: '#64748b' }}>{user.ten_phongban}</p>
        </div>
      )}

      <div className="px-2 pb-4">
        <button onClick={async () => { await logout(); }}
          className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm transition-colors hover:bg-white/5"
          style={{ color: '#94a3b8' }}>
          <LogOut size={16} /> Đăng xuất
        </button>
      </div>
    </aside>
  );
}