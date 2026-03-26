import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle, AlertTriangle, Upload, X, Loader2, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePhieuGiaoNhan, useXacNhanPhieu } from '../../hooks/useAllocations';
import { supabase } from '../../lib/supabase';

type TinhTrang = 'Bình thường' | 'Hư hỏng' | 'Thất lạc';

export default function AssetConfirm() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [maYeuCau, setMaYeuCau] = useState('');
  const [tinhTrang, setTinhTrang] = useState<TinhTrang | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [daDocCS, setDaDocCS] = useState(false);
  const [done, setDone] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [chinhsachId, setChinhsachId] = useState(1);

  const { phieu, loading: lookupLoading, error: lookupError, lookup } = usePhieuGiaoNhan(user?.nhanvien_id);
  const { xacnhan, submitting, submitError } = useXacNhanPhieu();

  useEffect(() => {
    supabase.from('chinhsach_sudung').select('chinhsach_id').eq('trangthai', 'Active')
      .order('ngayhieuluc', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (data) setChinhsachId(data.chinhsach_id); });
  }, []);

  const canUpload = tinhTrang === 'Bình thường' || tinhTrang === 'Hư hỏng';

  const isDisabled = () => {
    if (!tinhTrang || !phieu) return true;
    if (canUpload && files.length < 2) return true;
    if (tinhTrang === 'Bình thường' && !daDocCS) return true;
    return false;
  };

  const handleFileInput = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter(
      f => ['image/jpeg', 'image/png'].includes(f.type) && f.size <= 5 * 1024 * 1024
    );
    setFiles(prev => [...prev, ...valid].slice(0, 5));
  };

  const handleConfirm = async () => {
    if (!phieu || !tinhTrang || !user) return;
    const ok = await xacnhan({
      giaonhanId: phieu.giaonhan_id,
      tinhTrang,
      files,
      chinhsachId,
      nhanvienId: user.nhanvien_id,
      daDocChinhSach: daDocCS,
    });
    if (ok) setDone(true);
  };

  const reset = () => {
    setDone(false); setMaYeuCau(''); setTinhTrang(null); setFiles([]); setDaDocCS(false);
  };

  const options: { value: TinhTrang; label: string; color: string; bg: string }[] = [
    { value: 'Bình thường', label: 'Bình thường', color: '#2563eb', bg: '#eff6ff' },
    { value: 'Hư hỏng',     label: 'Hư hỏng',     color: '#64748b', bg: '#f8fafc' },
    { value: 'Thất lạc',    label: 'Thất lạc',     color: '#dc2626', bg: '#fff5f5' },
  ];

  if (done) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: '#dcfce7' }}>
        <CheckCircle size={36} style={{ color: '#16a34a' }} />
      </div>
      <h2 className="text-xl font-bold text-gray-800">Xác nhận thành công!</h2>
      <p className="text-gray-500 text-sm">Thiết bị đã được ghi nhận. Cảm ơn bạn đã hoàn tất quy trình.</p>
      <button onClick={reset} className="mt-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white" style={{ background: '#2563eb' }}>
        Xác nhận thiết bị khác
      </button>
    </div>
  );

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Xác nhận thiết bị được cấp</h1>
        <p className="text-sm text-gray-500 mt-1">Vui lòng kiểm tra và xác nhận tình trạng tài sản được bàn giao</p>
      </div>

      <div className="rounded-xl p-6 space-y-6" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>

        {/* Mã yêu cầu */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Mã yêu cầu</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-400">#</span>
              <input type="text" value={maYeuCau} onChange={e => setMaYeuCau(e.target.value)}
                placeholder="Nhập mã yêu cầu (VD: REQ-00000001)"
                className="w-full pl-8 pr-4 py-2.5 rounded-lg text-sm outline-none"
                style={{ border: lookupError ? '1.5px solid #ef4444' : '1.5px solid #e2e8f0', background: '#f8fafc' }}
                onKeyDown={e => e.key === 'Enter' && lookup(maYeuCau)} />
            </div>
            <button onClick={() => lookup(maYeuCau)} disabled={lookupLoading}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-white shrink-0 flex items-center gap-2"
              style={{ background: '#2563eb', opacity: lookupLoading ? 0.7 : 1 }}>
              {lookupLoading && <Loader2 size={14} className="animate-spin" />} Tra cứu
            </button>
          </div>
          {lookupError && (
            <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
              <AlertTriangle size={12} /> {lookupError}
            </p>
          )}
          {phieu && (
            <div className="mt-3 p-4 rounded-lg" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#dcfce7' }}>
                  <Package size={16} style={{ color: '#16a34a' }} />
                </div>
                <div>
                  <p className="font-semibold text-green-800 text-sm">✓ {phieu.loaithietbi} × {phieu.soluong}</p>
                  <p className="text-green-700 text-xs mt-0.5">
                    Hình thức: {phieu.hinhthuc_capphat === 'Remote' ? '🚚 Giao từ xa' : '🏢 Nhận tại văn phòng'}
                  </p>
                  {phieu.hinhthuc_capphat === 'Remote' && phieu.mavanchuyen && (
                    <p className="text-green-700 text-xs mt-1">
                      Mã vận đơn: <span className="font-mono font-medium">{phieu.mavanchuyen}</span>
                      {phieu.donvivanchuyen && ` (${phieu.donvivanchuyen})`}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tình trạng */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tình trạng thiết bị</label>
          <div className="grid grid-cols-3 gap-3">
            {options.map(opt => {
              const sel = tinhTrang === opt.value;
              return (
                <button key={opt.value} onClick={() => { setTinhTrang(opt.value); setFiles([]); }}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all"
                  style={{ border: sel ? `2px solid ${opt.color}` : '1.5px solid #e2e8f0', background: sel ? opt.bg : '#fff', color: sel ? opt.color : '#64748b' }}>
                  <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                    style={{ borderColor: sel ? opt.color : '#cbd5e1', background: sel ? opt.color : 'transparent' }}>
                    {sel && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload ảnh */}
        {canUpload && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">Ảnh minh chứng</label>
              <span className="text-xs text-gray-400">Dưới 5MB, định dạng JPG/PNG</span>
            </div>
            <div onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFileInput(e.dataTransfer.files); }}
              onClick={() => document.getElementById('file-input')?.click()}
              className="rounded-xl flex flex-col items-center justify-center cursor-pointer"
              style={{ border: dragOver ? '2px solid #2563eb' : '1.5px dashed #cbd5e1', background: dragOver ? '#eff6ff' : '#f8fafc', minHeight: 120, padding: 20 }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2" style={{ background: '#e0e7ff' }}>
                <Camera size={20} style={{ color: '#2563eb' }} />
              </div>
              <p className="text-sm font-medium text-gray-600">Nhấp để tải lên hoặc kéo thả vào đây</p>
              <p className="text-xs text-gray-400 mt-0.5">Chụp ảnh thiết bị cùng tem tài sản</p>
              <input id="file-input" type="file" accept="image/jpeg,image/png" multiple className="hidden"
                onChange={e => handleFileInput(e.target.files)} />
            </div>
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {files.map((f, i) => (
                  <div key={i} className="relative">
                    <img src={URL.createObjectURL(f)} className="w-20 h-20 object-cover rounded-lg"
                      style={{ border: '1px solid #e2e8f0' }} />
                    <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: '#ef4444' }}>
                      <X size={10} color="#fff" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {files.length < 2 && (
              <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                <Upload size={11} /> Cần tối thiểu 2 ảnh minh chứng
              </p>
            )}
          </div>
        )}

        {/* Chính sách */}
        {tinhTrang === 'Bình thường' && (
          <label className="flex items-start gap-3 p-4 rounded-lg cursor-pointer"
            style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <input type="checkbox" checked={daDocCS} onChange={e => setDaDocCS(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded shrink-0" style={{ accentColor: '#2563eb' }} />
            <span className="text-sm" style={{ color: '#1e40af' }}>
              Tôi đồng ý với{' '}
              <button type="button" onClick={() => navigate('/employee/policy')}
                className="font-semibold underline" style={{ color: '#2563eb' }}>
                Chính sách sử dụng Tài sản
              </button>{' '}
              của công ty và cam kết bảo quản thiết bị đúng quy định.
            </span>
          </label>
        )}

        {submitError && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertTriangle size={12} /> {submitError}
          </p>
        )}

        <div className="flex justify-end">
          <button onClick={handleConfirm} disabled={isDisabled() || submitting}
            className="px-8 py-2.5 rounded-lg text-sm font-semibold text-white flex items-center gap-2"
            style={{ background: '#2563eb', opacity: isDisabled() || submitting ? 0.4 : 1, cursor: isDisabled() ? 'not-allowed' : 'pointer' }}>
            {submitting && <Loader2 size={14} className="animate-spin" />} Xác nhận
          </button>
        </div>
      </div>

      <div className="flex gap-6 justify-center mt-6">
        {['Hướng dẫn sử dụng', 'Hỗ trợ kỹ thuật', 'Báo cáo sự cố'].map(l => (
          <a key={l} href="#" className="text-xs" style={{ color: '#94a3b8' }}>{l}</a>
        ))}
      </div>
    </div>
  );
}