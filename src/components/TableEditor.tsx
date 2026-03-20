'use client';

import { useTemplateStore } from '@/store/useTemplateStore';
import { TemplateElement } from '@/types/template';
import { useCallback } from 'react';

interface TableEditorProps {
  element: TemplateElement;
}

export default function TableEditor({ element }: TableEditorProps) {
  const updateElement = useTemplateStore((s) => s.updateElement);

  const data = element.props.data as string[][];
  const rows = element.props.rows as number;
  const cols = element.props.cols as number;

  const updateCell = useCallback(
    (r: number, c: number, value: string) => {
      const newData = data.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? value : cell))
      );
      updateElement(element.id, {
        props: { ...element.props, data: newData },
      });
    },
    [data, element.id, element.props, updateElement]
  );

  return (
    <div className="border-t border-gray-200 bg-white p-4 max-h-48 overflow-auto">
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-medium">
        테이블 데이터 편집
      </p>
      <table className="border-collapse text-sm">
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }, (_, c) => (
                <td key={c} className="p-0">
                  <input
                    className={`border border-gray-300 px-2 py-1 w-28 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 ${
                      r === 0 ? 'font-bold bg-gray-100' : ''
                    }`}
                    value={data[r]?.[c] ?? ''}
                    onChange={(e) => updateCell(r, c, e.target.value)}
                    placeholder={r === 0 ? `헤더 ${c + 1}` : ''}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
