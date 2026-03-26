import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface PhieuGiaoNhanFull {
  giaonhan_id: number;
  capphat_id: number;
  nguoinhan_id: number;
  tinhtrangkhinhan: string | null;
  trangthai: string;
  ngaybangiao: string | null;
  donvivanchuyen: string | null;
  mavanchuyen: string | null;
  diachigiaonhan: string | null;
  ngaygui: string | null;
  ngaynhan: string | null;
  // từ phieu_capphat
  hinhthuc_capphat: string;
  yeucau_id: number;
  // từ yeucau_capphat
  loaithietbi: string;
  soluong: number;
}

// Tra cứu phiếu giao nhận theo yeucau_id (nhân viên nhập mã yêu cầu)
export function usePhieuGiaoNhan(nhanvienId: number | undefined) {
  const [phieu, setPhieu] = useState<PhieuGiaoNhanFull | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (maYeuCau: string) => {
    if (!nhanvienId || !maYeuCau.trim()) return;
    setLoading(true); setError(null); setPhieu(null);

    // Tìm yeucau_id từ mã nhập (REQ-00000001 → 1)
    const idNum = parseInt(maYeuCau.replace(/\D/g, ''));
    if (!idNum) { setError('Mã yêu cầu không hợp lệ.'); setLoading(false); return; }

    // Tìm phieu_capphat theo yeucau_id
    const { data: pc } = await supabase
      .from('phieu_capphat')
      .select('capphat_id, hinhthuc_capphat, yeucau_id, trangthai')
      .eq('yeucau_id', idNum)
      .maybeSingle();

    if (!pc) { setError('Không tìm thấy phiếu cấp phát cho mã yêu cầu này.'); setLoading(false); return; }

    // Tìm phieu_giaonhan theo capphat_id và nguoinhan_id
    const { data: pg } = await supabase
      .from('phieu_giaonhan')
      .select('*')
      .eq('capphat_id', pc.capphat_id)
      .eq('nguoinhan_id', nhanvienId)
      .maybeSingle();

    if (!pg) { setError('Không tìm thấy phiếu giao nhận cho bạn với mã yêu cầu này.'); setLoading(false); return; }

    // Lấy thông tin yeucau
    const { data: yc } = await supabase
      .from('yeucau_capphat')
      .select('loaithietbi, soluong')
      .eq('yeucau_id', idNum)
      .maybeSingle();

    setPhieu({
      ...pg,
      hinhthuc_capphat: pc.hinhthuc_capphat,
      yeucau_id: pc.yeucau_id,
      loaithietbi: yc?.loaithietbi ?? '',
      soluong: yc?.soluong ?? 1,
    });
    setLoading(false);
  }, [nhanvienId]);

  return { phieu, loading, error, lookup };
}

// Xác nhận phiếu giao nhận
export function useXacNhanPhieu() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const xacnhan = async (params: {
    giaonhanId: number;
    tinhTrang: 'Bình thường' | 'Hư hỏng' | 'Thất lạc';
    files: File[];
    chinhsachId: number;
    nhanvienId: number;
    daDocChinhSach: boolean;
  }): Promise<boolean> => {
    setSubmitting(true); setSubmitError(null);

    try {
      // Upload ảnh
      const anhUrls: string[] = [];
      for (const file of params.files) {
        const fileName = `giaonhan_${params.giaonhanId}/${Date.now()}_${file.name}`;
        const { error: uploadErr } = await supabase.storage
          .from('anh-minhchung').upload(fileName, file);
        if (uploadErr) throw new Error('Lỗi tải ảnh: ' + uploadErr.message);
        const { data: urlData } = supabase.storage.from('anh-minhchung').getPublicUrl(fileName);
        anhUrls.push(urlData.publicUrl);
      }

      // Cập nhật phieu_giaonhan
      const { error: updateErr } = await supabase
        .from('phieu_giaonhan')
        .update({
          tinhtrangkhinhan: params.tinhTrang,
          trangthai: params.tinhTrang === 'Thất lạc' ? 'Lost' : 'Completed',
          ngaynhan: new Date().toISOString().slice(0, 10),
          anhminhchung: anhUrls.length > 0 ? anhUrls.join(',') : null,
        })
        .eq('giaonhan_id', params.giaonhanId);

      if (updateErr) throw new Error(updateErr.message);

      // Ghi xác nhận chính sách
      if (params.daDocChinhSach && params.tinhTrang === 'Bình thường') {
        await supabase.from('xacnhan_chinhsach').upsert({
          nhanvien_id: params.nhanvienId,
          chinhsach_id: params.chinhsachId,
          thoigianxacnhan: new Date().toISOString(),
        }, { onConflict: 'nhanvien_id,chinhsach_id' });
      }

      setSubmitting(false);
      return true;
    } catch (e: unknown) {
      setSubmitError(e instanceof Error ? e.message : 'Có lỗi xảy ra.');
      setSubmitting(false);
      return false;
    }
  };

  return { xacnhan, submitting, submitError };
}