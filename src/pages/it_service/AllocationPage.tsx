import { useState, useEffect, useCallback } from 'react';
import { Monitor, Truck, Loader2, CheckCircle, AlertTriangle, ChevronDown, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

type Tab = 'Onsite' | 'Remote';

interface YeuCauApproved {
  yeucau_id: number;
  loaithietbi: string;
  soluong: number;
  hinhthuc_mongmuon: string;
  ngayyeucau: string;
  mucdich: string | null;
  nguoitao_id: number;
  nhanvien_id: number | null;
  ten_nguoitao?: string;
  ma_nguoitao?: string;
  ten_nguoinhan?: string;
  ma_nguoinhan?: string;
}

const DON_VI_VC = ['VNPost', 'GHTK', 'GHN', 'J&T Express', 'Viettel Post', 'Best Express'];

// ─── Danh sách yêu cầu đã duyệt ─────────────────────────────────────────────
function ApprovedRequests({ onSelect }: { onSelect: (yc: YeuCauApproved) => void }) {
  const [list, setList] = useState<YeuCauApproved[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('yeucau_capphat')
      .select('yeucau_id, loaithietbi, soluong, hinhthuc_mongmuon, ngayyeucau, mucdich, nguoitao_id, nhanvien_id')
      .eq('trangthai', 'Approved')
      .order('yeucau_id', { ascending: false })
      .limit(20);

    if (!data || data.length === 0) { setList([]); setLoading(false); return; }

    const allIds = [...new Set([
      ...data.map((r: any) => r.nguoitao_id),
      ...data.map((r: any) => r.nhanvien_id),
    ].filter(Boolean))];

    const { data: nvData } = await supabase
      .from('nhan_vien').select('nhanvien_id, hoten, ma_nhanvien').in('nhanvien_id', allIds);

    const nvMap: Record<number, { hoten: string; ma_nhanvien: string }> = {};
    (nvData ?? []).forEach((nv: any) => { nvMap[nv.nhanvien_id] = nv; });

    setList(data.map((r: any) => ({
      ...r,
      ten_nguoitao: nvMap[r.nguoitao_id]?.hoten,
      ma_nguoitao: nvMap[r.nguoitao_id]?.ma_nhanvien,
      ten_nguoinhan: nvMap[r.nhanvien_id]?.hoten,
      ma_nguoinhan: nvMap[r.nhanvien_id]?.ma_nhanvien,
    })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="flex items-center gap-2 py-6 justify-center text-gray-400 text-sm">
      <Loader2 size={16} className="animate-spin" /> Đang tải...
    </div>
  );
  if (list.length === 0) return <p className="text-center py-6 text-sm text-gray-400">Không có yêu cầu nào đang chờ xử lý</p>;

  return (
    <div className="space-y-2">
      {list.map(yc => {
        const ma = `REQ-${String(yc.yeucau_id).padStart(8, '0')}`;
        const ht = yc.hinhthuc_mongmuon ?? 'Onsite';
        const tenNhan = yc.ten_nguoinhan ?? yc.ten_nguoitao ?? '—';
        const maNhan = yc.ma_nguoinhan ?? yc.ma_nguoitao ?? '';
        return (
          <div key={yc.yeucau_id}
            className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 cursor-pointer"
            style={{ border: '1px solid #e2e8f0' }} onClick={() => onSelect(yc)}>
            <div>
              <p className="text-sm font-mono font-medium text-gray-700">{ma}</p>
              <p className="text-xs text-gray-500 mt-0.5">{yc.loaithietbi} × {yc.soluong} · {tenNhan} ({maNhan})</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="px-2 py-1 rounded-full text-xs font-medium"
                style={{ background: ht === 'Remote' ? '#fce7f3' : '#ede9fe', color: ht === 'Remote' ? '#9d174d' : '#5b21b6' }}>
                {ht}
              </span>
              <span className="text-xs text-gray-400">{yc.ngayyeucau ? new Date(yc.ngayyeucau).toLocaleDateString('vi-VN') : '—'}</span>
              <button className="text-xs font-medium text-white px-3 py-1.5 rounded-lg" style={{ background: '#2563eb' }}
                onClick={e => { e.stopPropagation(); onSelect(yc); }}>Xử lý</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Form Onsite ─────────────────────────────────────────────────────────────
function OnsiteForm({ itId, prefill, onDone }: { itId: number; prefill?: YeuCauApproved | null; onDone: () => void }) {
  const [maYeuCau, setMaYeuCau] = useState('');
  const [tenNguoiNhan, setTenNguoiNhan] = useState('');
  const [idNguoiNhan, setIdNguoiNhan] = useState('');
  const [noiGiao, setNoiGiao] = useState('');
  const [ngayBanGiao, setNgayBanGiao] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    setMaYeuCau(`REQ-${String(prefill.yeucau_id).padStart(8, '0')}`);
    setTenNguoiNhan(prefill.ten_nguoinhan ?? prefill.ten_nguoitao ?? '');
    setIdNguoiNhan(prefill.ma_nguoinhan ?? prefill.ma_nguoitao ?? '');
  }, [prefill]);

  const handleSubmit = async () => {
    if (!maYeuCau || !idNguoiNhan) { setError('Vui lòng điền đầy đủ thông tin.'); return; }
    setSubmitting(true); setError('');

    const { data: nv } = await supabase
      .from('nhan_vien').select('nhanvien_id').eq('ma_nhanvien', idNguoiNhan.trim()).maybeSingle();
    if (!nv) { setError('Không tìm thấy nhân viên: ' + idNguoiNhan); setSubmitting(false); return; }

    // Bước 1: Tạo phieu_capphat
    const { data: pc, error: pcErr } = await supabase
      .from('phieu_capphat')
      .insert({
        yeucau_id: prefill?.yeucau_id,
        nguoithuchien_id: itId,
        hinhthuc_capphat: 'Onsite',
        trangthai: 'Completed',
        ngaytao: ngayBanGiao || new Date().toISOString().slice(0, 10),
      })
      .select('capphat_id')
      .single();

    if (pcErr || !pc) { setError('Lỗi tạo phiếu cấp phát: ' + (pcErr?.message ?? '')); setSubmitting(false); return; }

    // Bước 2: Tạo phieu_giaonhan
    const { error: pgErr } = await supabase
      .from('phieu_giaonhan')
      .insert({
        capphat_id: pc.capphat_id,
        nguoinhan_id: nv.nhanvien_id,
        tinhtrangkhinhan: 'Bình thường',
        trangthai: 'Completed',
        ngaybangiao: ngayBanGiao || new Date().toISOString().slice(0, 10),
        diachigiaonhan: noiGiao || null,
      });

    if (pgErr) { setError('Lỗi tạo phiếu giao nhận: ' + pgErr.message); setSubmitting(false); return; }

    // Bước 3: Cập nhật yeucau sang Fulfilled
    if (prefill) {
      await supabase.from('yeucau_capphat').update({ trangthai: 'Approved' }).eq('yeucau_id', prefill.yeucau_id);
    }

    setSubmitting(false); setSuccess(true);
    setMaYeuCau(''); setTenNguoiNhan(''); setIdNguoiNhan(''); setNoiGiao(''); setNgayBanGiao('');
    setTimeout(() => { setSuccess(false); onDone(); }, 2000);
  };

  const inp = (label: string, val: string, set: (v: string) => void, ph: string, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input type={type} value={val} onChange={e => set(e.target.value)} placeholder={ph}
        className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
        style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
    </div>
  );

  return (
    <div className="rounded-xl p-6" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
      <div className="grid grid-cols-2 gap-4">
        {inp('Mã yêu cầu', maYeuCau, setMaYeuCau, 'REQ-00000001')}
        {inp('Tên người nhận', tenNguoiNhan, setTenNguoiNhan, 'Nguyễn Văn A')}
        {inp('ID người nhận', idNguoiNhan, setIdNguoiNhan, 'NV_MEDIA_01')}
        {inp('Nơi giao', noiGiao, setNoiGiao, 'Tòa A, Tầng 5')}
        {inp('Ngày bàn giao', ngayBanGiao, setNgayBanGiao, '', 'date')}
      </div>
      {error && <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600"><AlertTriangle size={14} />{error}</p>}
      {success && <p className="mt-3 flex items-center gap-1.5 text-sm text-green-600"><CheckCircle size={14} />Bàn giao thành công!</p>}
      <div className="mt-5"><Button fullWidth size="lg" loading={submitting} onClick={handleSubmit}>Đã bàn giao thiết bị</Button></div>
    </div>
  );
}

// ─── Form Remote ─────────────────────────────────────────────────────────────
function RemoteForm({ itId, prefill, onDone }: { itId: number; prefill?: YeuCauApproved | null; onDone: () => void }) {
  const [maYeuCau, setMaYeuCau] = useState('');
  const [tenNguoiNhan, setTenNguoiNhan] = useState('');
  const [idNguoiNhan, setIdNguoiNhan] = useState('');
  const [soDT, setSoDT] = useState('');
  const [diaChi, setDiaChi] = useState('');
  const [ngayGui, setNgayGui] = useState('');
  const [donVi, setDonVi] = useState('');
  const [tracking, setTracking] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [openDV, setOpenDV] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    setMaYeuCau(`REQ-${String(prefill.yeucau_id).padStart(8, '0')}`);
    setTenNguoiNhan(prefill.ten_nguoinhan ?? prefill.ten_nguoitao ?? '');
    setIdNguoiNhan(prefill.ma_nguoinhan ?? prefill.ma_nguoitao ?? '');
  }, [prefill]);

  const handleSubmit = async () => {
    if (!maYeuCau || !idNguoiNhan || !tracking) { setError('Vui lòng điền đầy đủ thông tin.'); return; }
    setSubmitting(true); setError('');

    const { data: nv } = await supabase
      .from('nhan_vien').select('nhanvien_id').eq('ma_nhanvien', idNguoiNhan.trim()).maybeSingle();
    if (!nv) { setError('Không tìm thấy nhân viên: ' + idNguoiNhan); setSubmitting(false); return; }

    // Bước 1: Tạo phieu_capphat
    const { data: pc, error: pcErr } = await supabase
      .from('phieu_capphat')
      .insert({
        yeucau_id: prefill?.yeucau_id,
        nguoithuchien_id: itId,
        hinhthuc_capphat: 'Remote',
        trangthai: 'Processing',
        ngaytao: ngayGui || new Date().toISOString().slice(0, 10),
      })
      .select('capphat_id')
      .single();

    if (pcErr || !pc) { setError('Lỗi tạo phiếu cấp phát: ' + (pcErr?.message ?? '')); setSubmitting(false); return; }

    // Bước 2: Tạo phieu_giaonhan
    const { error: pgErr } = await supabase
      .from('phieu_giaonhan')
      .insert({
        capphat_id: pc.capphat_id,
        nguoinhan_id: nv.nhanvien_id,
        trangthai: 'Pending',
        donvivanchuyen: donVi || null,
        mavanchuyen: tracking,
        diachigiaonhan: diaChi || null,
        ngaygui: ngayGui || new Date().toISOString().slice(0, 10),
      });

    if (pgErr) { setError('Lỗi: ' + pgErr.message); setSubmitting(false); return; }

    // Cập nhật yeucau → Fulfilled
    if (prefill) {
      await supabase.from('yeucau_capphat').update({ trangthai: 'Fulfilled' }).eq('yeucau_id', prefill.yeucau_id);
    }

    setSubmitting(false); setSuccess(true);
    setMaYeuCau(''); setTenNguoiNhan(''); setIdNguoiNhan('');
    setSoDT(''); setDiaChi(''); setNgayGui(''); setDonVi(''); setTracking('');
    setTimeout(() => { setSuccess(false); onDone(); }, 2000);
  };

  const inp = (label: string, val: string, set: (v: string) => void, ph: string, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input type={type} value={val} onChange={e => set(e.target.value)} placeholder={ph}
        className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
        style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151' }} />
    </div>
  );

  return (
    <div className="rounded-xl p-6" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
      <div className="grid grid-cols-2 gap-4">
        {inp('Mã yêu cầu', maYeuCau, setMaYeuCau, 'REQ-00000001')}
        {inp('Tên người nhận', tenNguoiNhan, setTenNguoiNhan, 'Trần Thị B')}
        {inp('ID người nhận', idNguoiNhan, setIdNguoiNhan, 'NV_MEDIA_02')}
        {inp('Số điện thoại', soDT, setSoDT, '0912345678', 'tel')}
        {inp('Địa chỉ', diaChi, setDiaChi, '123 Đường ABC, TP. HCM')}
        {inp('Ngày gửi', ngayGui, setNgayGui, '', 'date')}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Đơn vị vận chuyển</label>
          <div className="relative">
            <button type="button" onClick={() => setOpenDV(o => !o)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm outline-none text-left"
              style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc', color: donVi ? '#374151' : '#9ca3af' }}>
              <span>{donVi || 'Chọn đơn vị'}</span><ChevronDown size={14} />
            </button>
            {openDV && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpenDV(false)} />
                <div className="absolute z-20 w-full mt-1 rounded-lg shadow-lg overflow-hidden"
                  style={{ border: '1px solid #e2e8f0', background: '#fff' }}>
                  {DON_VI_VC.map(v => (
                    <button key={v} type="button" onClick={() => { setDonVi(v); setOpenDV(false); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50"
                      style={{ background: donVi === v ? '#2563eb' : '', color: donVi === v ? '#fff' : '#374151' }}>
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        {inp('Tracking Number', tracking, setTracking, '12345678901')}
      </div>
      {error && <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600"><AlertTriangle size={14} />{error}</p>}
      {success && <p className="mt-3 flex items-center gap-1.5 text-sm text-green-600"><CheckCircle size={14} />Đã gửi! Nhân viên sẽ xác nhận trong 7 ngày.</p>}
      <div className="mt-5"><Button fullWidth size="lg" loading={submitting} onClick={handleSubmit}>Đã gửi thiết bị</Button></div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AllocationPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('Onsite');
  const [selected, setSelected] = useState<YeuCauApproved | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelect = (yc: YeuCauApproved) => {
    setSelected(yc);
    setTab((yc.hinhthuc_mongmuon ?? 'Onsite') === 'Remote' ? 'Remote' : 'Onsite');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Cấp phát thiết bị</h1>
        <p className="text-sm text-gray-500 mt-1">Quản lý việc cấp phát thiết bị cho nhân viên</p>
      </div>

      <div className="flex rounded-xl p-1 mb-5 w-full max-w-xs" style={{ background: '#f1f5f9' }}>
        {(['Onsite', 'Remote'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{ background: tab === t ? '#fff' : 'transparent', color: tab === t ? '#1e3a5f' : '#64748b',
              boxShadow: tab === t ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>
            {t === 'Onsite' ? <Monitor size={15} /> : <Truck size={15} />} {t}
          </button>
        ))}
      </div>

      {user && tab === 'Onsite' && <OnsiteForm key={`o-${refreshKey}`} itId={user.nhanvien_id} prefill={selected} onDone={() => { setSelected(null); setRefreshKey(k => k + 1); }} />}
      {user && tab === 'Remote' && <RemoteForm key={`r-${refreshKey}`} itId={user.nhanvien_id} prefill={selected} onDone={() => { setSelected(null); setRefreshKey(k => k + 1); }} />}

      <div className="mt-8 rounded-xl overflow-hidden" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
          <div>
            <h2 className="text-base font-semibold text-gray-800">Yêu cầu chờ xử lý</h2>
            <p className="text-xs text-gray-400 mt-0.5">Click vào yêu cầu để điền tự động vào form</p>
          </div>
          <button onClick={() => setRefreshKey(k => k + 1)}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg"
            style={{ background: '#f1f5f9', color: '#64748b' }}>
            <RefreshCw size={12} /> Làm mới
          </button>
        </div>
        <div className="p-4">
          <ApprovedRequests key={refreshKey} onSelect={handleSelect} />
        </div>
      </div>
    </div>
  );
}