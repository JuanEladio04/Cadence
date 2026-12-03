'use client';

import React from 'react';
import PanelShell from './PanelShell';

export interface ConfirmAction {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
}

interface ConfirmModalProps {
  title: string;
  message: string;
  actions: ConfirmAction[];
  onClose: () => void;
  isTop?: boolean;
}

export default function ConfirmModal({
  title,
  message,
  actions,
  onClose,
  isTop = true,
}: ConfirmModalProps) {
  return (
    <PanelShell
      title={title}
      onClose={onClose}
      isTop={isTop}
      maxWidthClass="md:max-w-lg"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          {actions.map((act, idx) => {
            const variant = act.variant || 'secondary';
            const cls =
              variant === 'primary'
                ? 'bg-[#005448] text-white border border-[#005448] hover:bg-[#004238]'
                : variant === 'danger'
                  ? 'bg-red-700 text-white border border-red-700 hover:bg-red-800'
                  : 'bg-white text-[#14201E] border border-[#CBD7D2] hover:bg-[#F3F8F6]';
            return (
              <button
                key={idx}
                type="button"
                onClick={act.onClick}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${cls}`}
              >
                {act.label}
              </button>
            );
          })}
        </div>
      }
    >
      <p className="text-base text-[#14201E] leading-relaxed">{message}</p>
    </PanelShell>
  );
}
