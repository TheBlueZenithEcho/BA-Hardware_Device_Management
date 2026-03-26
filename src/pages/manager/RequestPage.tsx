import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

// Tên cột thực tế trong DB (theo ảnh schema)
interface YeuCauRow {
  yeucau_id: number;
  nguoitao_id: number;
  nhanvien_id: number | null;
  phongban_id: number | null;
  loaithietbi: string;
  soluong: number;
  hinhthuc_mongmuon: string;   // Onsite / Remote
  mucdich: string | null;
  ngayyeucau: string;
  trangthai: 'Pending' | 'Approved' | 'Rejected';
  nguoiduyet_id: number | null;
  lydotuchoi: string | null;
  ghichu: string | null;
}

const LOAI_THIET_BI = [
  'Laptop', 'Màn hình', 'Máy tính để bàn', 'Keyboard',
  'Chuột', 'Tai nghe', 'Bàn phím cơ', 'Webcam', 'Monitor cong',
];

type HinhThuc = 'Onsite' | 'Remote';
type LoaiYC = 'CaNhan' | 'PhongBan';

const statusCfg = {
  Pending:  { label: 'Chờ duyệt', bg: '#fef9c3', color: '#854d0e' },
  Approved: { label: 'Chấp nhận', bg: '#dcfce7', color: '#166534' },
  Rejected: { label: 'Từ chối',   bg: '#fee2e2', color: '#991b1b' },
};

const hinhThucCfg: Record<HinhThuc, { bg: string; color: string }> = {
  Onsite: { bg: '#ede9fe', color: '#5b21b6' },
  Remote: { bg: '#fce7f3', color: '#9d174d' },
};

// Reusable dropdown
function Dropdown<T extends string>({
  value, options, labels, onChange,
}: {
  value: T; options: T[]; labels?: Record<T, string>; onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left outline-none"
        style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: value ? '#374151' : '#9ca3af' }}
      >
        <span>{labels ? labels[value] : value || 'Chọn...'}</span>
        <ChevronDown size={15} className="text-gray-400 shrink-0 ml-2" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 w-full mt-1 rounded-lg shadow-lg overflow-auto"
            style={{ border: '1px solid #e2e8f0', background: '#fff', maxHeight: 260 }}>
            {options.map(opt => (
              <button key={opt} type="button"
                onClick={() => { onChange(opt); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm transition-colors"
                style={{ background: value === opt ? '#2563eb' : 'transparent', color: value === opt ? '#fff' : '#374151' }}
                onMouseEnter={e => { if (value !== opt) (e.currentTarget as HTMLButtonElement).style.background = '#f0f9ff'; }}
                onMouseLeave={e => { if (value !== opt) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                {labels ? labels[opt] : opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Dropdown với placeholder (optional)
function DropdownOptional({
  value, options, placeholder, onChange,
}: {
  value: string; options: string[]; placeholder?: string; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left outline-none"
        style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: value ? '#374151' : '#9ca3af' }}
      >
        <span>{value || placeholder || 'Chọn...'}</span>
        <ChevronDown size={15} className="text-gray-400 shrink-0 ml-2" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 w-full mt-1 rounded-lg shadow-lg overflow-auto"
            style={{ border: '1px solid #e2e8f0', background: '#fff', maxHeight: 260 }}>
            {options.map(opt => (
              <button key={opt} type="button"
                onClick={() => { onChange(opt); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm transition-colors"
                style={{ background: value === opt ? '#2563eb' : 'transparent', color: value === opt ? '#fff' : '#374151' }}
                onMouseEnter={e => { if (value !== opt) (e.currentTarget as HTMLButtonElement).style.background = '#f0f9ff'; }}
                onMouseLeave={e => { if (value !== opt) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function RequestPage() {
  const { user } = useAuth();

  // Form
  const [loaiYC, setLoaiYC] = useState<LoaiYC>('CaNhan');
  const [hinhThuc, setHinhThuc] = useState<HinhThuc>('Onsite');
  const [maNVYeuCau, setMaNVYeuCau] = useState('');
  const [maNVNhan, setMaNVNhan] = useState('');
  const [loaiThietBi, setLoaiThietBi] = useState('');
  const [soLuong, setSoLuong] = useState(1);
  const [lyDo, setLyDo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitOk, setSubmitOk] = useState(false);

  // History
  const [history, setHistory] = useState<YeuCauRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = useCallback(async () => {
    if (!user) return;
    setLoadingHistory(true);
    const { data } = await supabase
      .from('yeucau_capphat')
      .select('yeucau_id, loaithietbi, soluong, hinhthuc_mongmuon, ngayyeucau, trangthai')
      .eq('nguoitao_id', user.nhanvien_id)
      .order('yeucau_id', { ascending: false })
      .limit(20);
    setHistory((data ?? []) as YeuCauRow[]);
    setLoadingHistory(false);
  }, [user]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleSubmit = async () => {
    if (!loaiThietBi || !maNVYeuCau || !user) return;
    setSubmitting(true);
    setSubmitError('');

    // Tìm nhân viên yêu cầu
    const { data: nvYC } = await supabase
      .from('nhan_vien')
      .select('nhanvien_id, phongban_id')
      .eq('ma_nhanvien', maNVYeuCau.trim())
      .single();

    if (!nvYC) {
      setSubmitError('Không tìm thấy nhân viên: ' + maNVYeuCau);
      setSubmitting(false);
      return;
    }

    // Validate cùng phòng ban
    if (nvYC.phongban_id !== user.phongban_id) {
      setSubmitError('Chỉ được tạo yêu cầu cho nhân viên trong phòng ban của bạn.');
      setSubmitting(false);
      return;
    }

    // Tìm nhân viên nhận (nếu có)
    let nhanvienNhanId: number | null = null;
    if (loaiYC === 'CaNhan' && maNVNhan.trim()) {
      const { data: nvNhan } = await supabase
        .from('nhan_vien')
        .select('nhanvien_id')
        .eq('ma_nhanvien', maNVNhan.trim())
        .single();
      nhanvienNhanId = nvNhan?.nhanvien_id ?? null;
    }

    const { error } = await supabase.from('yeucau_capphat').insert({
      nguoitao_id: user.nhanvien_id,
      nhanvien_id: loaiYC === 'CaNhan' ? (nhanvienNhanId ?? nvYC.nhanvien_id) : null,
      phongban_id: loaiYC === 'PhongBan' ? user.phongban_id : null,
      loaithietbi: loaiThietBi,
      soluong: soLuong,
      hinhthuc_mongmuon: hinhThuc,
      mucdich: lyDo || null,
      ngayyeucau: new Date().toISOString().slice(0, 10),
      trangthai: 'Pending',
    });

    setSubmitting(false);
    if (error) { setSubmitError('Lỗi: ' + error.message); return; }

    setSubmitOk(true);
    setMaNVYeuCau(''); setMaNVNhan(''); setLoaiThietBi('');
    setSoLuong(1); setLyDo('');
    setTimeout(() => setSubmitOk(false), 3000);
    fetchHistory();
  };

  const loaiYCLabels: Record<LoaiYC, string> = { CaNhan: 'Cá nhân', PhongBan: 'Phòng ban' };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Yêu cầu cấp phát thiết bị</h1>
        <p className="text-sm text-gray-500 mt-1">Gửi yêu cầu cấp phát thiết bị cho nhân viên hoặc phòng ban</p>
      </div>

      {/* Form */}
      <div className="rounded-xl p-6 mb-6" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Loại yêu cầu</label>
            <Dropdown value={loaiYC} options={['CaNhan', 'PhongBan'] as LoaiYC[]} labels={loaiYCLabels} onChange={setLoaiYC} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Loại cấp phát</label>
            <Dropdown value={hinhThuc} options={['Onsite', 'Remote'] as HinhThuc[]} onChange={setHinhThuc} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">ID người yêu cầu</label>
            <input value={maNVYeuCau} onChange={e => setMaNVYeuCau(e.target.value)}
              placeholder="EMP001" className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {loaiYC === 'PhongBan' ? 'ID phòng ban' : 'ID người nhận thiết bị'}
            </label>
            <input value={maNVNhan} onChange={e => setMaNVNhan(e.target.value)}
              placeholder={loaiYC === 'PhongBan' ? 'PB001' : 'EMP002'}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Loại thiết bị</label>
            <DropdownOptional value={loaiThietBi} options={LOAI_THIET_BI}
              placeholder="Chọn loại thiết bị" onChange={setLoaiThietBi} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Số lượng</label>
            <input type="number" min={1} max={99} value={soLuong}
              onChange={e => setSoLuong(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Lý do cấp phát</label>
          <textarea value={lyDo} onChange={e => setLyDo(e.target.value)}
            placeholder="Nhập lý do cấp phát thiết bị..." rows={3}
            className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
            style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
        </div>

        {submitError && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600">
            <AlertTriangle size={14} /> {submitError}
          </p>
        )}
        {submitOk && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-green-600">
            <CheckCircle size={14} /> Gửi yêu cầu thành công!
          </p>
        )}

        <div className="mt-5">
          <Button fullWidth size="lg" loading={submitting}
            disabled={!loaiThietBi || !maNVYeuCau}
            onClick={handleSubmit}>
            Gửi yêu cầu
          </Button>
        </div>
      </div>

      {/* Lịch sử */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
          <h2 className="text-base font-semibold text-gray-800">Lịch sử yêu cầu</h2>
        </div>

        {loadingHistory ? (
          <div className="py-12 text-center text-sm text-gray-400">Đang tải...</div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">Chưa có yêu cầu nào</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                {['MÃ YÊU CẦU', 'TRẠNG THÁI', 'NGÀY', 'LOẠI CẤP PHÁT'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold tracking-wider" style={{ color: '#94a3b8' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((yc, i) => {
                const st = statusCfg[yc.trangthai] ?? statusCfg.Pending;
                const ht = (yc.hinhthuc_mongmuon ?? 'Onsite') as HinhThuc;
                const htCfg = hinhThucCfg[ht] ?? hinhThucCfg.Onsite;
                const ngay = yc.ngayyeucau
                  ? new Date(yc.ngayyeucau).toLocaleDateString('vi-VN')
                  : '—';
                const ma = `REQ-${String(yc.yeucau_id).padStart(8, '0')}`;

                return (
                  <tr key={yc.yeucau_id} className="hover:bg-gray-50 transition-colors"
                    style={{ borderBottom: i < history.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                    <td className="px-6 py-4 text-sm font-mono text-gray-700">{ma}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ background: st.bg, color: st.color }}>{st.label}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{ngay}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ background: htCfg.bg, color: htCfg.color }}>{ht}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex gap-6 justify-center mt-6">
        {['Hướng dẫn sử dụng', 'Hỗ trợ kỹ thuật', 'Báo cáo sự cố'].map(l => (
          <a key={l} href="#" className="text-xs" style={{ color: '#94a3b8' }}>{l}</a>
        ))}
      </div>
    </div>
  );
}