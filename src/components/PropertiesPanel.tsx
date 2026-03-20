'use client';

import { useTemplateStore } from '@/store/useTemplateStore';
import { Trash2 } from 'lucide-react';
import { useCallback } from 'react';

export default function PropertiesPanel() {
  const elements = useTemplateStore((s) => s.elements);
  const selectedId = useTemplateStore((s) => s.selectedId);
  const updateElement = useTemplateStore((s) => s.updateElement);
  const removeElement = useTemplateStore((s) => s.removeElement);

  const selected = elements.find((el) => el.id === selectedId);

  const updateProp = useCallback(
    (key: string, value: unknown) => {
      if (!selected) return;
      updateElement(selected.id, {
        props: { ...selected.props, [key]: value },
      });
    },
    [selected, updateElement]
  );

  const updatePos = useCallback(
    (key: 'x' | 'y', value: number) => {
      if (!selected) return;
      updateElement(selected.id, {
        position: { ...selected.position, [key]: value },
      });
    },
    [selected, updateElement]
  );

  const updateSize = useCallback(
    (key: 'width' | 'height', value: number) => {
      if (!selected) return;
      updateElement(selected.id, {
        size: { ...selected.size, [key]: value },
      });
    },
    [selected, updateElement]
  );

  if (!selected) {
    return (
      <aside className="w-64 bg-gray-50 border-l border-gray-200 p-4 flex items-center justify-center">
        <p className="text-sm text-gray-400">요소를 선택하세요</p>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-gray-50 border-l border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-sm">
          속성 -{' '}
          {selected.type === 'text'
            ? '텍스트'
            : selected.type === 'table'
            ? '테이블'
            : selected.type === 'image'
            ? '이미지'
            : selected.type === 'shape'
            ? '도형'
            : '입력 셀'}
        </h2>
        <button
          onClick={() => removeElement(selected.id)}
          className="p-1 hover:bg-red-100 rounded text-red-500"
          title="삭제"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 text-sm">
        {/* Position & Size */}
        <Section title="위치 / 크기">
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="X" value={Math.round(selected.position.x)} onChange={(v) => updatePos('x', v)} />
            <NumberField label="Y" value={Math.round(selected.position.y)} onChange={(v) => updatePos('y', v)} />
            <NumberField label="W" value={Math.round(selected.size.width)} onChange={(v) => updateSize('width', v)} />
            <NumberField label="H" value={Math.round(selected.size.height)} onChange={(v) => updateSize('height', v)} />
          </div>
        </Section>

        {/* Text props */}
        {selected.type === 'text' && (
          <>
            <Section title="텍스트">
              <textarea
                className="w-full border rounded px-2 py-1 text-sm resize-none"
                rows={3}
                value={(selected.props.text as string) || ''}
                onChange={(e) => updateProp('text', e.target.value)}
              />
            </Section>
            <Section title="스타일">
              <NumberField
                label="크기"
                value={selected.props.fontSize as number}
                onChange={(v) => updateProp('fontSize', v)}
              />
              <SelectField
                label="정렬"
                value={selected.props.textAlign as string}
                options={['left', 'center', 'right']}
                onChange={(v) => updateProp('textAlign', v)}
              />
              <SelectField
                label="굵기"
                value={selected.props.fontWeight as string}
                options={['normal', 'bold']}
                onChange={(v) => updateProp('fontWeight', v)}
              />
              <ColorField
                label="색상"
                value={selected.props.fill as string}
                onChange={(v) => updateProp('fill', v)}
              />
            </Section>
          </>
        )}

        {/* Shape props */}
        {selected.type === 'shape' && (
          <Section title="도형">
            <SelectField
              label="유형"
              value={selected.props.shapeType as string}
              options={['rect', 'circle', 'triangle', 'line']}
              labels={['사각형', '원', '삼각형', '선']}
              onChange={(v) => updateProp('shapeType', v)}
            />
            <ColorField
              label="채우기"
              value={selected.props.fill as string}
              onChange={(v) => updateProp('fill', v)}
            />
            <ColorField
              label="테두리"
              value={selected.props.stroke as string}
              onChange={(v) => updateProp('stroke', v)}
            />
            <NumberField
              label="테두리 굵기"
              value={selected.props.strokeWidth as number}
              onChange={(v) => updateProp('strokeWidth', v)}
            />
            <NumberField
              label="모서리 둥글기"
              value={selected.props.rx as number}
              onChange={(v) => {
                updateProp('rx', v);
                updateProp('ry', v);
              }}
            />
          </Section>
        )}

        {/* Cell props */}
        {selected.type === 'cell' && (
          <Section title="입력 셀">
            <TextField
              label="라벨"
              value={selected.props.label as string}
              onChange={(v) => updateProp('label', v)}
            />
            <TextField
              label="값"
              value={selected.props.value as string}
              onChange={(v) => updateProp('value', v)}
            />
            <NumberField
              label="크기"
              value={selected.props.fontSize as number}
              onChange={(v) => updateProp('fontSize', v)}
            />
            <ColorField
              label="글자색"
              value={selected.props.fill as string}
              onChange={(v) => updateProp('fill', v)}
            />
            <ColorField
              label="배경색"
              value={selected.props.backgroundColor as string}
              onChange={(v) => updateProp('backgroundColor', v)}
            />
            <ColorField
              label="테두리색"
              value={selected.props.borderColor as string}
              onChange={(v) => updateProp('borderColor', v)}
            />
          </Section>
        )}

        {/* Table props */}
        {selected.type === 'table' && (
          <Section title="테이블">
            <NumberField
              label="행"
              value={selected.props.rows as number}
              onChange={(v) => {
                const oldData = selected.props.data as string[][];
                const cols = selected.props.cols as number;
                const newData = Array.from({ length: v }, (_, r) =>
                  Array.from({ length: cols }, (_, c) =>
                    oldData[r]?.[c] ?? ''
                  )
                );
                updateProp('rows', v);
                updateProp('data', newData);
              }}
            />
            <NumberField
              label="열"
              value={selected.props.cols as number}
              onChange={(v) => {
                const oldData = selected.props.data as string[][];
                const rows = selected.props.rows as number;
                const newData = Array.from({ length: rows }, (_, r) =>
                  Array.from({ length: v }, (_, c) =>
                    oldData[r]?.[c] ?? ''
                  )
                );
                updateProp('cols', v);
                updateProp('data', newData);
              }}
            />
            <NumberField
              label="셀 너비"
              value={selected.props.cellWidth as number}
              onChange={(v) => updateProp('cellWidth', v)}
            />
            <NumberField
              label="셀 높이"
              value={selected.props.cellHeight as number}
              onChange={(v) => updateProp('cellHeight', v)}
            />
            <NumberField
              label="글꼴 크기"
              value={selected.props.fontSize as number}
              onChange={(v) => updateProp('fontSize', v)}
            />
            <ColorField
              label="테두리색"
              value={selected.props.borderColor as string}
              onChange={(v) => updateProp('borderColor', v)}
            />
            <ColorField
              label="헤더 배경"
              value={selected.props.headerBg as string}
              onChange={(v) => updateProp('headerBg', v)}
            />
          </Section>
        )}

        {/* Image props */}
        {selected.type === 'image' && (
          <Section title="이미지">
            <label className="block mb-2">
              <span className="text-gray-600 text-xs">파일 업로드</span>
              <input
                type="file"
                accept="image/*"
                className="block w-full text-xs mt-1"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    updateProp('src', reader.result as string);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </Section>
        )}
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-medium">
        {title}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-gray-600 text-xs w-12 shrink-0">{label}</span>
      <input
        type="number"
        className="flex-1 border rounded px-2 py-1 text-xs w-full"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-gray-600 text-xs w-12 shrink-0">{label}</span>
      <input
        type="text"
        className="flex-1 border rounded px-2 py-1 text-xs w-full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-gray-600 text-xs w-12 shrink-0">{label}</span>
      <input
        type="color"
        className="w-8 h-6 border rounded cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="text-xs text-gray-400">{value}</span>
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  labels?: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-gray-600 text-xs w-12 shrink-0">{label}</span>
      <select
        className="flex-1 border rounded px-2 py-1 text-xs"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt, i) => (
          <option key={opt} value={opt}>
            {labels ? labels[i] : opt}
          </option>
        ))}
      </select>
    </label>
  );
}
