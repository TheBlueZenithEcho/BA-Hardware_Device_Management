import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';

export function MaintenancePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{ background: '#e2e8f0' }}
      >
        <Clock size={30} style={{ color: '#94a3b8' }} />
      </div>
      <h2 className="text-lg font-semibold text-gray-700">Bảo trì sửa chữa</h2>
      <p className="text-sm text-gray-400">Quản lý bảo trì và sửa chữa thiết bị</p>
      <p className="text-sm text-gray-400">Tính năng này sắp được phát hành. Vui lòng quay lại sau!</p>
      <button
        onClick={() => navigate('/employee/confirm')}
        className="mt-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white"
        style={{ background: '#2563eb' }}
      >
        Quay về Cấp phát
      </button>
    </div>
  );
}

export default MaintenancePage;