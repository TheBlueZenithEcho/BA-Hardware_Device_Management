import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const variants = {
  primary:   { bg: '#2563eb', color: '#fff',     border: 'transparent' },
  secondary: { bg: '#f1f5f9', color: '#374151',  border: '#e2e8f0' },
  danger:    { bg: '#ef4444', color: '#fff',      border: 'transparent' },
  ghost:     { bg: 'transparent', color: '#64748b', border: 'transparent' },
};

const sizes = {
  sm: { padding: '6px 14px', fontSize: '13px', height: '32px' },
  md: { padding: '8px 18px', fontSize: '14px', height: '38px' },
  lg: { padding: '10px 24px', fontSize: '14px', height: '44px' },
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const v = variants[variant];
  const s = sizes[size];
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: s.padding,
        height: s.height,
        fontSize: s.fontSize,
        fontWeight: 500,
        background: v.bg,
        color: v.color,
        border: `1.5px solid ${v.border}`,
        borderRadius: '8px',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.5 : 1,
        transition: 'opacity 0.15s',
        width: fullWidth ? '100%' : undefined,
        whiteSpace: 'nowrap',
        ...style,
      }}
      {...props}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}