'use client';

import {
  Type,
  Table,
  Image,
  Square,
  TextCursorInput,
  Trash2,
  Download,
  FileSpreadsheet,
  FileImage,
  FileText,
} from 'lucide-react';
import { ElementType } from '@/types/template';
import { useTemplateStore } from '@/store/useTemplateStore';

interface PaletteItem {
  type: ElementType;
  label: string;
  icon: React.ReactNode;
}

const paletteItems: PaletteItem[] = [
  { type: 'text', label: '텍스트', icon: <Type size={20} /> },
  { type: 'cell', label: '입력 셀', icon: <TextCursorInput size={20} /> },
  { type: 'table', label: '테이블', icon: <Table size={20} /> },
  { type: 'image', label: '이미지', icon: <Image size={20} /> },
  { type: 'shape', label: '도형', icon: <Square size={20} /> },
];

interface SidebarProps {
  onAddElement: (type: ElementType) => void;
  onExportPdf: () => void;
  onExportExcel: () => void;
  onExportPng: () => void;
  onLoadSample: () => void;
}

export default function Sidebar({
  onAddElement,
  onExportPdf,
  onExportExcel,
  onExportPng,
  onLoadSample,
}: SidebarProps) {
  const clearAll = useTemplateStore((s) => s.clearAll);

  return (
    <aside className="w-56 bg-gray-900 text-white flex flex-col h-full select-none">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-lg font-bold tracking-tight">NoCode Builder</h1>
        <p className="text-xs text-gray-400 mt-1">템플릿 빌더</p>
      </div>

      {/* Sample Template */}
      <div className="p-3 border-b border-gray-700">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">
          샘플 템플릿
        </p>
        <button
          onClick={onLoadSample}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 transition-colors text-sm font-medium"
        >
          <FileText size={18} />
          거래명세표 불러오기
        </button>
      </div>

      {/* Element Palette */}
      <div className="p-3 flex-1 overflow-y-auto">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">
          요소 추가
        </p>
        <div className="space-y-1">
          {paletteItems.map((item) => (
            <button
              key={item.type}
              onClick={() => onAddElement(item.type)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm"
            >
              <span className="text-blue-400">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-gray-700 space-y-1">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">
          내보내기
        </p>
        <button
          onClick={onExportPdf}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
        >
          <Download size={16} className="text-red-400" />
          PDF 다운로드
        </button>
        <button
          onClick={onExportExcel}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
        >
          <FileSpreadsheet size={16} className="text-green-400" />
          Excel 다운로드
        </button>
        <button
          onClick={onExportPng}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
        >
          <FileImage size={16} className="text-purple-400" />
          PNG 다운로드
        </button>
        <button
          onClick={clearAll}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-900/50 transition-colors text-sm text-red-400 mt-2"
        >
          <Trash2 size={16} />
          전체 삭제
        </button>
      </div>
    </aside>
  );
}
