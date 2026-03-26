import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  title?: string;
}

const vaitroLabel: Record<string, string> = {
  NhanVien:      'Nhân viên',
  TruongPhong:   'Trưởng phòng',
  ITServiceDesk: 'IT Service Desk',
  QuanLyTaiSan:  'Quản lý Tài sản',
};

export default function Header({ title }: HeaderProps) {
  const { user } = useAuth();

  return (
    <header
      className="flex items-center justify-between px-6 py-3 shrink-0"
      style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', height: 56 }}
    >
      {/* Title */}
      <div>
        {title && <h2 className="text-sm font-semibold text-gray-700">{title}</h2>}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="pl-8 pr-4 py-1.5 text-sm rounded-lg outline-none"
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', width: 200, color: '#374151' }}
          />
        </div>

        {/* Notification bell */}
        <button
          className="relative w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-100"
          style={{ color: '#64748b' }}
        >
          <Bell size={17} />
          {/* Unread dot */}
          <span
            className="absolute top-1 right-1 w-2 h-2 rounded-full"
            style={{ background: '#ef4444' }}
          />
        </button>

        {/* Avatar + name */}
        {user && (
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
              style={{ background: '#2563eb' }}
            >
              {user.hoten.split(' ').pop()?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-medium text-gray-700 leading-none">{user.hoten}</p>
              <p className="text-xs mt-0.5" style={{ color: '#94a3b8' }}>
                {vaitroLabel[user.vaitro] ?? user.vaitro}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}