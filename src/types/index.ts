// Dùng đúng giá trị từ DB
export type VaiTro = 'NHANVIEN' | 'TRUONGPHONG' | 'ITSD' | 'PQLTS';
export type HR_Status = 'Active' | 'Inactive' | 'Offboarding';
export type LoaiYeuCau = 'CaNhan' | 'PhongBan';
export type TrangThaiYeuCau = 'Pending' | 'Approved' | 'Rejected';
export type PhanLoaiPhieu = 'CapPhat' | 'ThuHoi';
export type HinhThucPhieu = 'Onsite' | 'Remote';
export type TrangThaiPhieu = 'ChoXacNhan' | 'DaXacNhan' | 'HuHong' | 'ThatLac' | 'DaThuHoi' | 'DaHuy';
export type TrangThaiThietBi = 'Available' | 'InUse' | 'UnderRepair' | 'Retired' | 'Lost';
export type TrangThaiChinhSach = 'Active' | 'Inactive';

export interface AppUser {
  nhanvien_id: number;
  ma_nhanvien: string;
  hoten: string;
  email: string;
  vaitro: VaiTro;
  phongban_id: number;
  ten_phongban?: string;
  hr_status: HR_Status;
}

export interface NhanVien {
  nhanvien_id: number;
  ma_nhanvien: string;
  hoten: string;
  email: string;
  sodienthoai: string;
  phongban_id: number;
  chucvu: string;
  vaitro: VaiTro;
  hr_status: HR_Status;
  ngaynghiviec?: string | null;
}

export interface PhongBan {
  phongban_id: number;
  ma_phongban: string;
  ten_phongban: string;
  truongphong_id?: number | null;
  mota?: string | null;
}

export interface ThietBi {
  thietbi_id: number;
  ma_thietbi: string;
  ten_thietbi: string;
  loai_thietbi: string;
  serial_number: string;
  trangthai: TrangThaiThietBi;
  giatribandat?: number | null;
  giatriconlai?: number | null;
  ngaymua?: string | null;
  hanbaohanh?: string | null;
}

export interface YeuCauCapPhat {
  yeucau_id: number;
  nguoitao_id: number;
  loaiyeucau: LoaiYeuCau;
  nhanvien_id?: number | null;
  phongban_id?: number | null;
  loaithietbi: string;
  soluong: number;
  mucdich?: string | null;
  trangthai: TrangThaiYeuCau;
  nguoiduyet_id?: number | null;
  lydotuchoi?: string | null;
  ghichu?: string | null;
}

export interface PhieuGiaoNhan {
  phieu_id: number;
  thietbi_id: number;
  nguoinhan_id: number;
  phanloai: PhanLoaiPhieu;
  hinhthuc: HinhThucPhieu;
  diachigiaonan?: string | null;
  donvivanchuyen?: string | null;
  mavanchuyen?: string | null;
  ngaygui?: string | null;
  ngaynhan?: string | null;
  trangthai: TrangThaiPhieu;
  anhminhchung?: string[] | null;
  nguoitaophieu: number;
  ten_thietbi?: string;
  serial_number?: string;
  loai_thietbi?: string;
  hoten_nguoinhan?: string;
}

export interface ChinhSachSuDung {
  chinhsach_id: number;
  phienbanchinhsach: string;
  noidung: string;
  ngayhieuluc: string;
  trangthai: TrangThaiChinhSach;
}

export interface XacNhanChinhSach {
  xacnhan_id: number;
  nhanvien_id: number;
  chinhsach_id: number;
  thoigianxacnhan: string;
}