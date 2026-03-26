import { Clock } from 'lucide-react';

export function RequestHistory() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Yêu cầu cấp phát</h1>
      <p className="text-gray-500 text-sm mb-8">Tạo và theo dõi yêu cầu cấp phát thiết bị cho nhân viên</p>
      <div className="flex flex-col items-center justify-center h-64 gap-3 rounded-xl" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
        <Clock size={28} style={{ color: '#94a3b8' }} />
        <p className="text-gray-400 text-sm">Chức năng đang phát triển</p>
      </div>
    </div>
  );
}

export function TeamAssets() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thiết bị phòng ban</h1>
      <p className="text-gray-500 text-sm mb-8">Danh sách thiết bị đang được quản lý trong phòng ban</p>
      <div className="flex flex-col items-center justify-center h-64 gap-3 rounded-xl" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
        <Clock size={28} style={{ color: '#94a3b8' }} />
        <p className="text-gray-400 text-sm">Chức năng đang phát triển</p>
      </div>
    </div>
  );
}