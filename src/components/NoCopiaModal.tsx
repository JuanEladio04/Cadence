'use client';

import React, { useEffect, useRef } from 'react';
import { TEXTOS } from '../utils/constants';
import PanelShell from './PanelShell';

interface NoCopiaModalProps {
  text: string;
  isTop?: boolean;
  onClose: () => void;
}

export default function NoCopiaModal({ text, isTop = true, onClose }: NoCopiaModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.focus();
      el.select();
    }
  }, [text]);

  return (
    <PanelShell
      title={TEXTOS.G_NO_COPIA}
      onClose={onClose}
      isTop={isTop}
      maxWidthClass="md:max-w-2xl"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
          >
            {TEXTOS.H_CERRAR}
          </button>
        </div>
      }
    >
      <textarea
        ref={textareaRef}
        readOnly
        rows={12}
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full px-3 py-2.5 rounded-lg border border-[#B5C6BF] text-sm text-[#14201E] bg-[#FAFDFC] font-mono focus:border-[#005448]"
      />
    </PanelShell>
  );
}
