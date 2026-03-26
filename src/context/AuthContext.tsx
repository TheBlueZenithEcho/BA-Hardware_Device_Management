import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { AppUser } from '../types';

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (email: string): Promise<AppUser | null> => {
    const { data } = await supabase
      .from('nhan_vien')
      .select('nhanvien_id, ma_nhanvien, hoten, email, vaitro, phongban_id, hr_status')
      .eq('email', email)
      .maybeSingle();
    if (!data) return null;

    let ten_phongban: string | undefined;
    if (data.phongban_id) {
      const { data: pb } = await supabase
        .from('phong_ban')
        .select('ten_phongban')
        .eq('phongban_id', data.phongban_id)
        .maybeSingle();
      ten_phongban = pb?.ten_phongban;
    }
    return { ...data, ten_phongban };
  };

  useEffect(() => {
    // Chỉ check session 1 lần khi load — không dùng onAuthStateChange
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user?.email) {
        const profile = await fetchProfile(session.user.email);
        setUser(profile);
      }
      setLoading(false);
    });
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}