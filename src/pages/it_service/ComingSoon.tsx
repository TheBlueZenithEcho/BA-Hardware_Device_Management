import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import Button from '../../components/common/Button';

interface ComingSoonProps {
  title: string;
  description: string;
}

export default function ComingSoon({ title, description }: ComingSoonProps) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: '#e2e8f0' }}>
        <Clock size={30} style={{ color: '#94a3b8' }} />
      </div>
      <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
      <p className="text-sm text-gray-400">{description}</p>
      <p className="text-sm text-gray-400">Tính năng này sắp được phát hành. Vui lòng quay lại sau!</p>
      <Button onClick={() => navigate('/it/dashboard')} style={{ marginTop: 8 }}>
        Quay về Dashboard
      </Button>
    </div>
  );
}