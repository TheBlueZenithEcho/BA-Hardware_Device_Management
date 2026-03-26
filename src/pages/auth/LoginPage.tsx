import { useState } from 'react';
import { Eye, EyeOff, Lock, Shield, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    
    if (authError) {
      setError('Email hoặc mật khẩu không chính xác.');
      setLoading(false);
      return;
    }

    const { data: nv } = await supabase
      .from('nhan_vien')
      .select('vaitro')
      .eq('email', email)
      .maybeSingle();

    const v = nv?.vaitro ?? '';
    if (v === 'NHANVIEN')         window.location.href = '/employee/confirm';
    else if (v === 'TRUONGPHONG') window.location.href = '/manager/requests';
    else if (v === 'ITSD' || v === 'PQLTS') window.location.href = '/it/dashboard';
    else {
      setError(`Vai trò không hợp lệ: "${v}"`);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0f1117' }}>
      <div className="flex flex-col justify-between w-full max-w-[520px] px-12 py-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: '#2563eb' }}>
            <Shield size={20} color="#fff" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Quản lý Thiết bị CNTT</p>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#3b82f6' }}>Hệ thống nội bộ</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <h1 className="text-white font-bold mb-2" style={{ fontSize: 32 }}>Đăng nhập</h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-6 w-fit"
            style={{ background: '#92400e', color: '#fcd34d' }}>
            <Lock size={11} /> AUTHORIZED ACCESS ONLY
          </span>

          {error && (
            <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-lg mb-4"
              style={{ background: '#450a0a', color: '#fca5a5', border: '1px solid #7f1d1d' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Email công việc
              </label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="name@company.com" required autoComplete="email"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{ background: '#1e2535', border: '1px solid #334155', color: '#f1f5f9' }} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Mật khẩu
              </label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: '#1e2535', border: '1px solid #334155', color: '#f1f5f9' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: '#64748b' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm text-white"
              style={{ background: '#2563eb', opacity: loading ? 0.7 : 1 }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Đang xác thực...
                </span>
              ) : 'Đăng nhập vào hệ thống'}
            </button>
          </form>
        </div>

        <p className="text-xs" style={{ color: '#334155' }}>
          Mọi hoạt động truy cập đều được ghi lại theo quy định an toàn thông tin của công ty.
        </p>
      </div>

      <div className="flex-1 relative hidden lg:flex flex-col items-center justify-center" style={{ background: '#0a0c10' }}>
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
        <div className="relative z-10 text-center px-12">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8"
            style={{ background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(59,130,246,0.3)' }}>
            <Shield size={40} style={{ color: '#60a5fa' }} />
          </div>
          <h2 className="text-white font-bold text-3xl mb-4">Quản lý Thiết bị<br />Công nghệ Thông tin</h2>
          <p className="text-base max-w-md mx-auto leading-relaxed" style={{ color: '#475569' }}>
            Theo dõi, kiểm kê và bảo trì hệ thống thiết bị CNTT tập trung với tiêu chuẩn bảo mật cao nhất.
          </p>
        </div>
      </div>
    </div>
  );
}