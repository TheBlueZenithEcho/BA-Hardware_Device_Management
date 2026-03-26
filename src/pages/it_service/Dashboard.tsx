import { useState, useEffect } from 'react';
import { Monitor, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface StatCard { label: string; value: number; change: string; positive: boolean; icon: React.ReactNode; iconBg: string; }
interface ActivityItem { time: string; text: string; }

// Simple line chart using SVG
function LineChart({ data, colors, labels }: {
  data: number[][];
  colors: string[];
  labels: string[];
}) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const allValues = data.flat();
  const maxVal = Math.max(...allValues, 1);
  const W = 420, H = 160, padL = 30, padB = 24, padT = 10, padR = 10;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const toX = (i: number) => padL + (i / (months.length - 1)) * chartW;
  const toY = (v: number) => padT + chartH - (v / maxVal) * chartH;

  const polyline = (series: number[]) =>
    series.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');

  const gridLines = [0, 20, 40, 60, 80].filter(v => v <= maxVal + 10);

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
      {/* Grid */}
      {gridLines.map(v => (
        <g key={v}>
          <line x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)} stroke="#f1f5f9" strokeWidth="1" />
          <text x={padL - 4} y={toY(v) + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{v}</text>
        </g>
      ))}
      {/* Month labels */}
      {months.map((m, i) => (
        <text key={m} x={toX(i)} y={H - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">{m}</text>
      ))}
      {/* Lines */}
      {data.map((series, si) => (
        <polyline key={si} points={polyline(series)} fill="none" stroke={colors[si]} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {/* Dots */}
      {data.map((series, si) =>
        series.map((v, i) => (
          <circle key={`${si}-${i}`} cx={toX(i)} cy={toY(v)} r="3" fill={colors[si]} />
        ))
      )}
      {/* Legend */}
      {labels.map((label, i) => (
        <g key={label}>
          <rect x={padL + i * 80} y={H - 8} width="8" height="8" rx="2" fill={colors[i]} />
          <text x={padL + i * 80 + 12} y={H} fontSize="10" fill="#64748b">{label}</text>
        </g>
      ))}
    </svg>
  );
}

// Bar chart using SVG
function BarChart({ onsite, remote }: { onsite: number[]; remote: number[] }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const maxVal = Math.max(...onsite, ...remote, 1);
  const W = 360, H = 160, padL = 10, padB = 30, padT = 10, padR = 10;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const groupW = chartW / months.length;
  const barW = groupW * 0.32;

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
      {[0, 20, 40, 60].filter(v => v <= maxVal + 10).map(v => (
        <line key={v} x1={padL} y1={padT + chartH - (v / maxVal) * chartH}
          x2={W - padR} y2={padT + chartH - (v / maxVal) * chartH} stroke="#f1f5f9" strokeWidth="1" />
      ))}
      {months.map((m, i) => {
        const x = padL + i * groupW + groupW * 0.1;
        const oh = (onsite[i] / maxVal) * chartH;
        const rh = (remote[i] / maxVal) * chartH;
        return (
          <g key={m}>
            <rect x={x} y={padT + chartH - oh} width={barW} height={oh} rx="3" fill="#3b82f6" opacity="0.85" />
            <rect x={x + barW + 3} y={padT + chartH - rh} width={barW} height={rh} rx="3" fill="#a78bfa" opacity="0.85" />
            <text x={x + barW} y={H - 14} textAnchor="middle" fontSize="9" fill="#94a3b8">{m}</text>
          </g>
        );
      })}
      {/* Legend */}
      <rect x={padL} y={H - 10} width="8" height="8" rx="2" fill="#3b82f6" />
      <text x={padL + 12} y={H - 2} fontSize="10" fill="#64748b">Onsite</text>
      <rect x={padL + 70} y={H - 10} width="8" height="8" rx="2" fill="#a78bfa" />
      <text x={padL + 82} y={H - 2} fontSize="10" fill="#64748b">Remote</text>
    </svg>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, allocated: 0, pending: 0, maintenance: 0 });
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // Stats từ bảng thiet_bi
      const [{ count: total }, { count: allocated }, { count: maintenance }] = await Promise.all([
        supabase.from('thiet_bi').select('*', { count: 'exact', head: true }),
        supabase.from('thiet_bi').select('*', { count: 'exact', head: true }).eq('trangthai', 'InUse'),
        supabase.from('thiet_bi').select('*', { count: 'exact', head: true }).eq('trangthai', 'UnderRepair'),
      ]);

      // Yêu cầu đang chờ xử lý
      const { count: pending } = await supabase
        .from('yeucau_capphat').select('*', { count: 'exact', head: true }).eq('trangthai', 'Pending');

      setStats({
        total: total ?? 0,
        allocated: allocated ?? 0,
        pending: pending ?? 0,
        maintenance: maintenance ?? 0,
      });

      // Hoạt động gần đây từ phieu_giaonhan
      const { data: recentPhieu } = await supabase
        .from('phieu_giaonhan')
        .select('phieu_id, phanloai, ngaygui, ngaynhan, nhan_vien(hoten)')
        .order('phieu_id', { ascending: false })
        .limit(4);

      if (recentPhieu) {
        const now = new Date();
        setActivities(recentPhieu.map(p => {
          const nv = (p.nhan_vien as { hoten: string } | null)?.hoten ?? 'N/A';
          const date = p.ngaygui ? new Date(p.ngaygui) : now;
          const diffH = Math.round((now.getTime() - date.getTime()) / 3600000);
          const timeLabel = diffH < 24 ? `${diffH} GIỜ TRƯỚC` : `${Math.round(diffH / 24)} NGÀY TRƯỚC`;
          const action = p.phanloai === 'CapPhat' ? `Cấp phát thiết bị cho ${nv}` : `Thu hồi thiết bị từ ${nv}`;
          return { time: timeLabel, text: action };
        }));
      }
      setLoading(false);
    }
    load();
  }, []);

  // Mock chart data (sẽ thay bằng data thật khi có aggregation query)
  const lineData = [
    [40, 35, 42, 38, 45, 50],  // Cấp phát
    [20, 18, 15, 22, 19, 21],  // Thu hồi
    [8, 6, 9, 7, 8, 9],        // Bảo trì
  ];
  const onsiteData = [35, 42, 55, 48, 58, 65];
  const remoteData = [18, 25, 20, 15, 28, 40];

  const statCards: StatCard[] = [
    { label: 'Tổng thiết bị',    value: stats.total,       change: '+12%', positive: true,  icon: <Monitor size={18} />,      iconBg: '#eff6ff' },
    { label: 'Đã cấp phát',      value: stats.allocated,   change: '+8%',  positive: true,  icon: <CheckCircle size={18} />,   iconBg: '#f0fdf4' },
    { label: 'Đang chờ xử lý',   value: stats.pending,     change: '-3%',  positive: false, icon: <Clock size={18} />,         iconBg: '#fffbeb' },
    { label: 'Lỗi/Sửa chữa',     value: stats.maintenance, change: '+2%',  positive: false, icon: <AlertCircle size={18} />,   iconBg: '#fff1f2' },
  ];

  const iconColors = ['#2563eb', '#16a34a', '#d97706', '#ef4444'];

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Quản lý tổng quan hệ thống thiết bị công nghệ</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {statCards.map((card, i) => (
          <div key={card.label} className="rounded-xl p-4" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{card.label}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: card.iconBg, color: iconColors[i] }}>
                {card.icon}
              </div>
            </div>
            {loading ? (
              <div className="h-8 w-16 rounded animate-pulse" style={{ background: '#f1f5f9' }} />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            )}
            <p className="text-xs mt-1 font-medium" style={{ color: card.positive ? '#16a34a' : '#dc2626' }}>
              {card.positive ? '↑' : '↓'}{card.change}
            </p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-5" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Hoạt động hàng tháng</h3>
          <LineChart data={lineData} colors={['#3b82f6', '#22c55e', '#f59e0b']} labels={['Cấp phát', 'Thu hồi', 'Bảo trì']} />
        </div>
        <div className="rounded-xl p-5" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Số lượng thiết bị Onsite vs Remote</h3>
          <BarChart onsite={onsiteData} remote={remoteData} />
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
          <h3 className="text-sm font-semibold text-gray-700">Hoạt động gần đây</h3>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-5 rounded animate-pulse" style={{ background: '#f1f5f9' }} />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-400">Chưa có hoạt động nào</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {activities.map((a, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50 transition-colors">
                <span className="text-xs font-semibold shrink-0 w-24" style={{ color: '#94a3b8' }}>{a.time}</span>
                <span className="text-sm text-gray-600">{a.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}