import { useState, useEffect, useCallback } from 'react';
import { Search, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

interface YeuCau {
  yeucau_id: number;
  loaithietbi: string;
  soluong: number;
  hinhthuc_mongmuon: string;
  ngayyeucau: string;
  mucdich: string | null;
  trangthai: 'Pending' | 'Approved' | 'Rejected';
  lydotuchoi: string | null;
  nhan_vien_nguoitao: { hoten: string; ma_nhanvien: string } | null;
  nhan_vien_nguoinhan: { hoten: string; ma_nhanvien: string } | null;
}

const statusCfg = {
  Pending:  { label: 'Chờ duyệt', bg: '#fef9c3', color: '#854d0e' },
  Approved: { label: 'Đã duyệt',  bg: '#dcfce7', color: '#166534' },
  Rejected: { label: 'Từ chối',   bg: '#fee2e2', color: '#991b1b' },
};

export default function ApprovalPage() {
  const { user } = useAuth();
  const [list, setList] = useState<YeuCau[]>([]);
  const [filtered, setFiltered] = useState<YeuCau[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<YeuCau | null>(null);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [lyDoTuChoi, setLyDoTuChoi] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('yeucau_capphat')
      .select('yeucau_id, loaithietbi, soluong, hinhthuc_mongmuon, ngayyeucau, mucdich, trangthai, lydotuchoi, nguoitao_id, nhanvien_id')
      .order('yeucau_id', { ascending: false })
      .limit(50);

    if (!data || data.length === 0) { setList([]); setFiltered([]); setLoading(false); return; }

    const allIds = [...new Set([
      ...data.map((r: any) => r.nguoitao_id),
      ...data.map((r: any) => r.nhanvien_id),
    ].filter(Boolean))];

    const { data: nvData } = await supabase
      .from('nhan_vien')
      .select('nhanvien_id, hoten, ma_nhanvien')
      .in('nhanvien_id', allIds);

    const nvMap: Record<number, { hoten: string; ma_nhanvien: string }> = {};
    (nvData ?? []).forEach((nv: any) => { nvMap[nv.nhanvien_id] = nv; });

    const rows: YeuCau[] = data.map((r: any) => ({
      ...r,
      nhan_vien_nguoitao: nvMap[r.nguoitao_id] ?? null,
      nhan_vien_nguoinhan: nvMap[r.nhanvien_id] ?? null,
    }));

    setList(rows);
    setFiltered(rows);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(list); return; }
    const q = search.toLowerCase();
    setFiltered(list.filter(yc => {
      const ma = `req-${String(yc.yeucau_id).padStart(8, '0')}`;
      return ma.includes(q)
        || yc.loaithietbi.toLowerCase().includes(q)
        || (yc.nhan_vien_nguoinhan?.hoten ?? '').toLowerCase().includes(q)
        || (yc.nhan_vien_nguoitao?.hoten ?? '').toLowerCase().includes(q);
    }));
  }, [search, list]);

  const handleApprove = async () => {
    if (!selected || !user) return;
    setSubmitting(true); setActionError('');
    const { error } = await supabase
      .from('yeucau_capphat')
      .update({ trangthai: 'Approved', nguoiduyet_id: user.nhanvien_id, lydotuchoi: null })
      .eq('yeucau_id', selected.yeucau_id);
    setSubmitting(false);
    if (error) { setActionError('Lỗi cập nhật: ' + error.message); return; }
    // Cập nhật local state ngay lập tức
    const updated = { ...selected, trangthai: 'Approved' as const };
    setSelected(updated);
    setList(prev => prev.map(yc => yc.yeucau_id === selected.yeucau_id ? updated : yc));
    setFiltered(prev => prev.map(yc => yc.yeucau_id === selected.yeucau_id ? updated : yc));
  };

  const handleReject = async () => {
    if (!selected || !user) return;
    if (!lyDoTuChoi.trim()) { setActionError('Vui lòng nhập lý do từ chối.'); return; }
    setSubmitting(true); setActionError('');
    const { error } = await supabase
      .from('yeucau_capphat')
      .update({ trangthai: 'Rejected', nguoiduyet_id: user.nhanvien_id, lydotuchoi: lyDoTuChoi })
      .eq('yeucau_id', selected.yeucau_id);
    setSubmitting(false);
    if (error) { setActionError('Lỗi cập nhật: ' + error.message); return; }
    // Cập nhật local state ngay lập tức
    const updated = { ...selected, trangthai: 'Rejected' as const, lydotuchoi: lyDoTuChoi };
    setSelected(updated);
    setList(prev => prev.map(yc => yc.yeucau_id === selected.yeucau_id ? updated : yc));
    setFiltered(prev => prev.map(yc => yc.yeucau_id === selected.yeucau_id ? updated : yc));
    setLyDoTuChoi(''); setShowRejectInput(false);
  };

  const genMa = (id: number) => `REQ-${new Date().getFullYear()}${String(id).padStart(8, '0')}`;

  return (
    <div className="p-8 flex gap-6 h-full">
      {/* Left: danh sách */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Yêu cầu cấp phát thiết bị</h1>
          <p className="text-sm text-gray-500 mt-1">Phê duyệt yêu cầu cấp phát thiết bị từ các phòng ban</p>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Tìm mã yêu cầu..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none"
            style={{ border: '1.5px solid #e2e8f0', background: '#fff' }} />
        </div>

        <div className="rounded-xl overflow-hidden flex-1" style={{ border: '1px solid #e2e8f0', background: '#fff' }}>
          {/* Header */}
          <div className="grid grid-cols-5 px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider"
            style={{ borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
            <span>Mã yêu cầu</span>
            <span>Loại thiết bị</span>
            <span>Ngày</span>
            <span>Trạng thái</span>
            <span></span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 gap-2 text-gray-400 text-sm">
              <Loader2 size={16} className="animate-spin" /> Đang tải...
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center py-12 text-sm text-gray-400">Không có yêu cầu nào</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map(yc => {
                const st = statusCfg[yc.trangthai];
                const nguoiTao = yc.nhan_vien_nguoitao;
                const nguoiNhan = yc.nhan_vien_nguoinhan;
                const isSelected = selected?.yeucau_id === yc.yeucau_id;
                const ma = genMa(yc.yeucau_id);
                const ht = yc.hinhthuc_mongmuon ?? 'Onsite';

                return (
                  <div key={yc.yeucau_id}
                    onClick={() => { setSelected(yc); setShowRejectInput(false); setActionError(''); setLyDoTuChoi(''); }}
                    className="grid grid-cols-5 px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors items-center"
                    style={{ background: isSelected ? '#eff6ff' : 'transparent' }}>
                    <div>
                      <p className="text-xs font-mono font-semibold text-blue-600">{ma}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {nguoiTao?.ma_nhanvien} → {nguoiNhan?.ma_nhanvien ?? '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{yc.loaithietbi}</p>
                      <p className="text-xs text-gray-400">{ht} · SL: {yc.soluong}</p>
                    </div>
                    <p className="text-sm text-gray-600">
                      {yc.ngayyeucau ? new Date(yc.ngayyeucau).toLocaleDateString('vi-VN') : '—'}
                    </p>
                    <span className="inline-flex w-fit px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{ background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                    <span className="text-xs text-gray-400 text-right">
                      {isSelected ? '▶' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-2">Danh sách yêu cầu ({filtered.length})</p>
      </div>

      {/* Right: detail panel */}
      <div className="w-[400px] shrink-0">
        {!selected ? (
          <div className="rounded-xl flex flex-col items-center justify-center h-80 text-center"
            style={{ border: '1.5px dashed #e2e8f0', background: '#f8fafc' }}>
            <p className="text-sm text-gray-400">Chọn một yêu cầu để xem chi tiết</p>
          </div>
        ) : (
          <div className="rounded-xl p-6 sticky top-8" style={{ border: '1px solid #e2e8f0', background: '#fff' }}>
            {/* Status badge */}
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-gray-800">Phê duyệt yêu cầu cấp phát tài sản</h3>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                style={{ background: statusCfg[selected.trangthai].bg, color: statusCfg[selected.trangthai].color }}>
                {statusCfg[selected.trangthai].label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Mã yêu cầu', genMa(selected.yeucau_id)],
                ['ID người yêu cầu', selected.nhan_vien_nguoitao?.ma_nhanvien ?? '—'],
                ['Loại thiết bị', selected.loaithietbi],
                ['ID người nhận thiết bị', selected.nhan_vien_nguoinhan?.ma_nhanvien ?? '—'],
                ['Loại cấp phát', selected.hinhthuc_mongmuon ?? 'Onsite'],
                ['Số lượng', String(selected.soluong)],
                ['Ngày yêu cầu', selected.ngayyeucau ? new Date(selected.ngayyeucau).toLocaleDateString('vi-VN') : '—'],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
                  <div className="px-3 py-2 rounded-lg text-sm text-gray-700"
                    style={{ border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {selected.mucdich && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 mb-1">Lý do cấp phát</p>
                <div className="px-3 py-2 rounded-lg text-sm text-gray-700"
                  style={{ border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  {selected.mucdich}
                </div>
              </div>
            )}

            {selected.lydotuchoi && (
              <div className="mt-3 px-3 py-2 rounded-lg text-sm"
                style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b' }}>
                Lý do từ chối: {selected.lydotuchoi}
              </div>
            )}

            {/* Reject input */}
            {showRejectInput && (
              <div className="mt-4">
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Lý do từ chối</label>
                <textarea value={lyDoTuChoi} onChange={e => setLyDoTuChoi(e.target.value)}
                  placeholder="Nhập lý do từ chối..." rows={3}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
                  style={{ border: '1.5px solid #fca5a5', background: '#fff5f5' }} />
              </div>
            )}

            {actionError && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-red-600">
                <AlertTriangle size={12} /> {actionError}
              </p>
            )}

            {/* Action buttons — chỉ hiện nếu đang Pending */}
            {selected.trangthai === 'Pending' && (
              <div className="mt-5 flex gap-3">
                {!showRejectInput ? (
                  <>
                    <button onClick={() => setShowRejectInput(true)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold border transition-colors hover:bg-red-50"
                      style={{ border: '1.5px solid #fca5a5', color: '#dc2626' }}>
                      <XCircle size={16} /> Từ chối
                    </button>
                    <button onClick={handleApprove} disabled={submitting}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity"
                      style={{ background: '#2563eb', opacity: submitting ? 0.7 : 1 }}>
                      {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={16} />}
                      Chấp nhận
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => { setShowRejectInput(false); setLyDoTuChoi(''); }}
                      className="flex-1 py-2.5 rounded-lg text-sm font-medium border"
                      style={{ border: '1.5px solid #e2e8f0', color: '#64748b' }}>
                      Hủy
                    </button>
                    <button onClick={handleReject} disabled={submitting}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white"
                      style={{ background: '#dc2626', opacity: submitting ? 0.7 : 1 }}>
                      {submitting ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={16} />}
                      Xác nhận từ chối
                    </button>
                  </>
                )}
              </div>
            )}

            {selected.trangthai !== 'Pending' && (
              <p className="mt-4 text-center text-xs text-gray-400">Yêu cầu này đã được xử lý</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}