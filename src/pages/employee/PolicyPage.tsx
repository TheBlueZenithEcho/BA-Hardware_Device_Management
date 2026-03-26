import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { ChinhSachSuDung } from '../../types';

export default function PolicyPage() {
  const navigate = useNavigate();
  const [chinhsach, setChinhSach] = useState<ChinhSachSuDung | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('chinhsach_sudung')
      .select('*')
      .eq('trangthai', 'Active')
      .order('ngayhieuluc', { ascending: false })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data) setChinhSach(data as ChinhSachSuDung);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8 max-w-3xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: '#2563eb' }}>
        <ArrowLeft size={14} /> Quay lại
      </button>

      <div className="rounded-xl overflow-hidden" style={{ border: '2px solid #3b82f6' }}>
        <div className="px-8 pt-8 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={18} style={{ color: '#2563eb' }} />
            {chinhsach && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#eff6ff', color: '#2563eb' }}>
                Phiên bản {chinhsach.phienbanchinhsach} · Hiệu lực từ {chinhsach.ngayhieuluc}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Chính sách Sử dụng Tài sản</h1>
        </div>

        <div className="px-8 pb-8 text-sm text-gray-700 leading-relaxed">
          {loading ? (
            <div className="flex items-center gap-2 text-gray-400 py-8 justify-center">
              <Loader2 size={18} className="animate-spin" /> Đang tải chính sách...
            </div>
          ) : chinhsach ? (
            <div className="whitespace-pre-wrap">{chinhsach.noidung}</div>
          ) : (
            <FallbackPolicy />
          )}
        </div>
      </div>
    </div>
  );
}

// Hiển thị nếu DB chưa có dữ liệu chính sách
function FallbackPolicy() {
  const sections = [
    { title: 'I. MỤC ĐÍCH', items: ['Đảm bảo bảo toàn bộ tài sản CNTT được sử dụng đúng mục đích công việc.', 'Quy định rõ trách nhiệm của CBNV và bộ phận IT trong quá trình Cấp phát, Sử dụng và Thu hồi.', 'Tối ưu hóa việc theo dõi lịch sử thiết bị thông qua hệ thống quản lý trực tuyến.'] },
    { title: 'II. PHẠM VI ÁP DỤNG', plain: 'Áp dụng với tất cả cán bộ nhân viên, các phòng ban và bộ phận IT trong toàn công ty.' },
    { title: 'III. ĐỊNH NGHĨA TÀI SẢN CNTT', plain: 'Tài sản CNTT bao gồm nhưng không giới hạn:', bullets: ['Thiết bị phần cứng: Laptop, màn hình, chuột, bàn phím, sạc, ổ cứng di động.', 'Thiết bị mạng: Modem, Router, thiết bị phát Wifi.', 'Tài sản vô hình: Bản quyền phần mềm, tài khoản hệ thống nội bộ.'] },
    { title: 'V. TRÁCH NHIỆM CỦA NGƯỜI SỬ DỤNG', numbered: ['Phần cứng: Có trách nhiệm giữ gìn tài sản, không để rơi vỡ, thấm nước hoặc đập mạnh.', 'Phần mềm: Không tự ý cài đặt phần mềm không rõ nguồn gốc.', 'Kiểm kê: Phối hợp với bộ phận IT trong các đợt kiểm kê định kỳ.', 'Báo cáo: Khi thiết bị hỏng hóc, phải tạo yêu cầu tại tab Bảo trì sửa chữa.'] },
    { title: 'VII. ĐIỀU KHOẢN THI HÀNH', numbered: ['Chính sách này có hiệu lực kể từ ngày ký.', 'Mọi CBNV vi phạm sẽ bị xử lý theo nội quy lao động của công ty.'] },
  ];

  return (
    <div className="space-y-5">
      {sections.map(sec => (
        <div key={sec.title}>
          <p className="font-semibold text-gray-900 mb-1">{sec.title}</p>
          {sec.plain && <p className="mb-1">{sec.plain}</p>}
          {sec.items?.map((item, i) => <p key={i} className="mb-0.5">{i + 1}. {item}</p>)}
          {sec.bullets?.map((b, i) => <p key={i} className="pl-4 mb-0.5">• {b}</p>)}
          {sec.numbered?.map((item, i) => <p key={i} className="mb-0.5">{i + 1}. {item}</p>)}
        </div>
      ))}
    </div>
  );
}