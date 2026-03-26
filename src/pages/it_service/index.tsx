import { Clock } from 'lucide-react';

export function AdminDashboard() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Tổng quan tình trạng tài sản CNTT</p>
      <div className="flex flex-col items-center justify-center h-64 gap-3 rounded-xl" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
        <Clock size={28} style={{ color: '#94a3b8' }} />
        <p className="text-gray-400 text-sm">Chức năng đang phát triển</p>
      </div>
    </div>
  );
}

export function AllocationPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Cấp phát thiết bị</h1>
      <p className="text-gray-500 text-sm mb-8">Xử lý yêu cầu cấp phát Onsite và Remote</p>
      <div className="flex flex-col items-center justify-center h-64 gap-3 rounded-xl" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
        <Clock size={28} style={{ color: '#94a3b8' }} />
        <p className="text-gray-400 text-sm">Chức năng đang phát triển</p>
      </div>
    </div>
  );
}

export function Inventory() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Kho thiết bị</h1>
      <p className="text-gray-500 text-sm mb-8">Danh sách toàn bộ tài sản CNTT</p>
      <div className="flex flex-col items-center justify-center h-64 gap-3 rounded-xl" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
        <Clock size={28} style={{ color: '#94a3b8' }} />
        <p className="text-gray-400 text-sm">Chức năng đang phát triển</p>
      </div>
    </div>
  );
}