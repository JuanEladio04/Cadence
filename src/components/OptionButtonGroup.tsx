'use client';

import React, { useState } from 'react';
import { MAX_OPCION_LEN, TEXTOS } from '../utils/constants';

interface OptionButtonGroupProps {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  allowCustom?: boolean;
  customPlaceholder?: string;
  otherLabel?: string;
  onAddCustom?: (raw: string) => { status: 'added' | 'duplicate' | 'invalid'; value: string };
  helpTextMap?: Record<string, string>;
  errorHighlight?: boolean;
}

export default function OptionButtonGroup({
  label,
  options,
  value,
  onChange,
  disabled = false,
  allowCustom = false,
  customPlaceholder = '',
  otherLabel = 'Otro',
  onAddCustom,
  helpTextMap,
  errorHighlight = false,
}: OptionButtonGroupProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');
  const [duplicateMsg, setDuplicateMsg] = useState('');

  const handleToggle = (opt: string) => {
    if (disabled) return;
    setDuplicateMsg('');
    if (value === opt) {
      onChange('');
    } else {
      onChange(opt);
    }
  };

  const handleAddCustomSubmit = () => {
    if (!onAddCustom) return;
    const res = onAddCustom(customText);
    if (res.status === 'invalid') {
      return;
    }
    if (res.status === 'duplicate') {
      setDuplicateMsg(TEXTOS.O_REPETIDA);
      onChange(res.value);
      setCustomText('');
      setShowCustomInput(false);
      return;
    }
    setDuplicateMsg('');
    onChange(res.value);
    setCustomText('');
    setShowCustomInput(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-sm font-semibold ${
            errorHighlight ? 'text-[#8c671f]' : 'text-[#121212]'
          }`}
        >
          {label}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => handleToggle(opt)}
              className={`min-h-[44px] max-w-full px-4 py-2 rounded-lg text-sm font-medium border transition-colors text-left break-words ${
                selected
                  ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                  : 'bg-[#fbfaf7] text-[#121212] border-[#dcd2bf] hover:border-[#b8913f] hover:bg-[#ede6d8]'
              } disabled:opacity-70 disabled:cursor-default`}
            >
              {opt}
            </button>
          );
        })}

        {allowCustom && !disabled && (
          <button
            type="button"
            aria-expanded={showCustomInput}
            onClick={() => {
              setDuplicateMsg('');
              setShowCustomInput((prev) => !prev);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
              showCustomInput
                ? 'bg-[#ede6d8] text-[#121212] border-[#b8913f]'
                : 'bg-[#fbfaf7] text-[#5e5a52] border-dashed border-[#a39c8e] hover:border-[#b8913f] hover:text-[#121212]'
            }`}
          >
            {otherLabel}
          </button>
        )}
      </div>

      {showCustomInput && !disabled && (
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={customText}
            maxLength={MAX_OPCION_LEN}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomSubmit();
              }
            }}
            placeholder={customPlaceholder}
            aria-label={customPlaceholder || otherLabel}
            className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white focus:border-[#b8913f]"
            autoFocus
          />
          <button
            type="button"
            onClick={handleAddCustomSubmit}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors whitespace-nowrap shrink-0"
          >
            {TEXTOS.O_ANADIR}
          </button>
        </div>
      )}

      {duplicateMsg && (
        <p className="text-sm text-[#121212] bg-[#d4b46a]/25 border border-[#b8913f] rounded-md px-3 py-1.5">
          {duplicateMsg}
        </p>
      )}

      {helpTextMap && (
        <div className="space-y-1 pt-0.5 text-xs text-[#5e5a52]">
          {options.map((opt) =>
            helpTextMap[opt] ? (
              <p key={opt}>
                <span className="font-semibold text-[#1e1d1b]">{opt}:</span> {helpTextMap[opt]}
              </p>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
