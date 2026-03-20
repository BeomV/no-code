'use client';

import { EditableField } from '@/types/template';

interface EditableOverlayProps {
  fields: EditableField[];
  values: Record<string, string>;
  onChange: (label: string, value: string) => void;
}

export default function EditableOverlay({
  fields,
  values,
  onChange,
}: EditableOverlayProps) {
  if (fields.length === 0) return null;

  return (
    <div
      className="absolute inset-0"
      style={{ zIndex: 10, pointerEvents: 'none' }}
    >
      {fields.map((f) => (
        <input
          key={f.label}
          type="text"
          value={values[f.label] || ''}
          placeholder={f.placeholder}
          onChange={(e) => onChange(f.label, e.target.value)}
          style={{
            position: 'absolute',
            left: f.x,
            top: f.y,
            width: f.width,
            height: f.height,
            fontSize: f.fontSize || 12,
            fontFamily: "'Malgun Gothic', 'Noto Sans KR', sans-serif",
            textAlign: f.textAlign || 'left',
            padding: '0 4px',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: '#1a1a2e',
            pointerEvents: 'auto',
            cursor: 'text',
            boxSizing: 'border-box',
            lineHeight: `${f.height}px`,
          }}
          onFocus={(e) => {
            e.currentTarget.style.background = 'rgba(219, 234, 254, 0.5)';
            e.currentTarget.style.boxShadow = 'inset 0 0 0 1.5px #3b82f6';
          }}
          onBlur={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      ))}
    </div>
  );
}
