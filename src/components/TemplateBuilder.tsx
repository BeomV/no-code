'use client';

import { useRef, useCallback, useState } from 'react';
import { Canvas, FabricText } from 'fabric';
import Sidebar from './Sidebar';
import FabricCanvas from './FabricCanvas';
import PropertiesPanel from './PropertiesPanel';
import TableEditor from './TableEditor';
import EditableOverlay from './EditableOverlay';
import { useTemplateStore } from '@/store/useTemplateStore';
import { createElement } from '@/lib/elementFactory';
import { exportToPdf, exportToPng, exportCanvasToExcel, exportToExcel } from '@/lib/exportUtils';
import { loadTransactionTemplate } from '@/lib/sampleTemplate';
import { ElementType, EditableField } from '@/types/template';

export default function TemplateBuilder() {
  const canvasRef = useRef<Canvas | null>(null);
  const addElement = useTemplateStore((s) => s.addElement);
  const elements = useTemplateStore((s) => s.elements);
  const selectedId = useTemplateStore((s) => s.selectedId);
  const canvasSize = useTemplateStore((s) => s.canvasSize);
  const clearAll = useTemplateStore((s) => s.clearAll);

  const selectedElement = elements.find((el) => el.id === selectedId);

  // ── 템플릿 오버레이 상태 ──
  const [templateFields, setTemplateFields] = useState<EditableField[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  const handleFieldChange = useCallback((label: string, value: string) => {
    setFieldValues((prev) => ({ ...prev, [label]: value }));
  }, []);

  const handleAddElement = useCallback(
    (type: ElementType) => {
      const x = canvasSize.width / 2 - 100;
      const y = canvasSize.height / 2 - 50;
      const el = createElement(type, x, y);
      addElement(el);
    },
    [addElement, canvasSize]
  );

  /** 캔버스에 입력값을 임시로 렌더링하고, 콜백 실행 후, 제거 */
  const withRenderedValues = useCallback(
    async (callback: (canvas: Canvas) => Promise<void>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.discardActiveObject();

      // 입력값을 텍스트로 캔버스에 임시 추가
      const tempObjects: FabricText[] = [];
      for (const field of templateFields) {
        const val = fieldValues[field.label];
        if (!val) continue;
        const t = new FabricText(val, {
          left: field.x + 4,
          top: field.y + (field.height - (field.fontSize || 12)) / 2,
          fontSize: field.fontSize || 12,
          fontFamily: "'Malgun Gothic', 'Noto Sans KR', sans-serif",
          fill: '#1a1a2e',
          selectable: false,
          evented: false,
          textAlign: field.textAlign || 'left',
        });
        // 우측 정렬 처리
        if (field.textAlign === 'right') {
          const textWidth = t.width || 0;
          t.set('left', field.x + field.width - textWidth - 6);
        } else if (field.textAlign === 'center') {
          const textWidth = t.width || 0;
          t.set('left', field.x + (field.width - textWidth) / 2);
        }
        canvas.add(t);
        tempObjects.push(t);
      }
      canvas.renderAll();

      await callback(canvas);

      // 임시 텍스트 제거
      tempObjects.forEach((t) => canvas.remove(t));
      canvas.renderAll();
    },
    [templateFields, fieldValues]
  );

  const handleExportPdf = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (templateFields.length > 0) {
      await withRenderedValues(async (c) => {
        await exportToPdf(c, '거래명세표.pdf');
      });
    } else {
      canvas.discardActiveObject();
      canvas.renderAll();
      await exportToPdf(canvas, '템플릿.pdf');
    }
  }, [templateFields, withRenderedValues]);

  const handleExportPng = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (templateFields.length > 0) {
      await withRenderedValues(async (c) => {
        await exportToPng(c, '거래명세표.png');
      });
    } else {
      canvas.discardActiveObject();
      canvas.renderAll();
      await exportToPng(canvas, '템플릿.png');
    }
  }, [templateFields, withRenderedValues]);

  const handleExportExcel = useCallback(async () => {
    if (templateFields.length > 0) {
      await exportCanvasToExcel(fieldValues, '거래명세표.xlsx');
    } else {
      await exportToExcel(elements, '템플릿.xlsx');
    }
  }, [templateFields, fieldValues, elements]);

  const handleLoadSample = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    clearAll();
    setFieldValues({});
    setTimeout(() => {
      const { fields } = loadTransactionTemplate(canvas);
      setTemplateFields(fields);
    }, 50);
  }, [clearAll]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        onAddElement={handleAddElement}
        onExportPdf={handleExportPdf}
        onExportExcel={handleExportExcel}
        onExportPng={handleExportPng}
        onLoadSample={handleLoadSample}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex flex-1 overflow-hidden">
          <FabricCanvas canvasRef={canvasRef}>
            <EditableOverlay
              fields={templateFields}
              values={fieldValues}
              onChange={handleFieldChange}
            />
          </FabricCanvas>
          <PropertiesPanel />
        </div>
        {selectedElement?.type === 'table' && (
          <TableEditor element={selectedElement} />
        )}
      </div>
    </div>
  );
}
