'use client';

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

interface PanelShellProps {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  isTop?: boolean;
  maxWidthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export default function PanelShell({
  title,
  subtitle,
  onClose,
  isTop = true,
  maxWidthClass = 'md:max-w-2xl',
  footer,
  children,
}: PanelShellProps) {
  useEffect(() => {
    if (!isTop || !onClose) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTop, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#0D1917]/45 backdrop-blur-[1px] md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose && isTop) {
          onClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full h-full md:h-auto md:max-h-[90vh] ${maxWidthClass} bg-white md:rounded-xl border border-[#DCE4E0] shadow-xl flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E4EBE8] bg-[#FAFDFC] shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#005448] leading-snug">{title}</h2>
            {subtitle && <p className="text-sm text-[#4A5D58] mt-0.5">{subtitle}</p>}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#4A5D58] hover:text-[#14201E] hover:bg-[#EDF3F0] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-[#E4EBE8] bg-[#FAFDFC] shrink-0">
            {footer}
          </div>
        )}
      </motion.div>
    </div>
  );
}
