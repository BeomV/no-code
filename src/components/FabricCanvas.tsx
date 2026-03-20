'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Canvas, Rect, Circle, Triangle, Line, Textbox, Group, FabricText, IText } from 'fabric';
import { useTemplateStore } from '@/store/useTemplateStore';
import { TemplateElement } from '@/types/template';

interface FabricCanvasProps {
  canvasRef: React.MutableRefObject<Canvas | null>;
  children?: React.ReactNode;
}

export default function FabricCanvas({ canvasRef, children }: FabricCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const htmlCanvasRef = useRef<HTMLCanvasElement>(null);
  const isInternalUpdate = useRef(false);

  const elements = useTemplateStore((s) => s.elements);
  const selectedId = useTemplateStore((s) => s.selectedId);
  const canvasSize = useTemplateStore((s) => s.canvasSize);
  const setSelectedId = useTemplateStore((s) => s.setSelectedId);
  const updateElement = useTemplateStore((s) => s.updateElement);

  // Initialize canvas
  useEffect(() => {
    if (!htmlCanvasRef.current) return;

    const canvas = new Canvas(htmlCanvasRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: '#ffffff',
      selection: true,
    });

    canvasRef.current = canvas;

    // Expose for debugging/testing
    (window as any).__fabricCanvas = canvas;

    // Selection events
    canvas.on('selection:created', (e) => {
      const obj = e.selected?.[0];
      if (obj?.data?.id) {
        setSelectedId(obj.data.id);
      }
    });

    canvas.on('selection:updated', (e) => {
      const obj = e.selected?.[0];
      if (obj?.data?.id) {
        setSelectedId(obj.data.id);
      }
    });

    canvas.on('selection:cleared', () => {
      setSelectedId(null);
    });

    // Object modified (move, resize, rotate)
    canvas.on('object:modified', (e) => {
      const obj = e.target;
      if (!obj?.data?.id) return;
      isInternalUpdate.current = true;
      updateElement(obj.data.id, {
        position: { x: obj.left ?? 0, y: obj.top ?? 0 },
        size: {
          width: (obj.width ?? 0) * (obj.scaleX ?? 1),
          height: (obj.height ?? 0) * (obj.scaleY ?? 1),
        },
      });
      isInternalUpdate.current = false;
    });

    // Text editing
    canvas.on('text:changed', (e) => {
      const obj = e.target as any;
      if (!obj?.data?.id) return;
      isInternalUpdate.current = true;
      if (obj.text !== undefined) {
        updateElement(obj.data.id, {
          props: {
            ...useTemplateStore.getState().elements.find(
              (el: any) => el.id === obj.data.id
            )?.props,
            text: obj.text,
          },
        });
      }
      isInternalUpdate.current = false;
    });

    return () => {
      canvas.dispose();
      canvasRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync elements to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isInternalUpdate.current) return;

    syncCanvasObjects(canvas, elements);
  }, [elements]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync selection
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!selectedId) {
      canvas.discardActiveObject();
      canvas.renderAll();
      return;
    }

    const obj = canvas.getObjects().find((o) => o.data?.id === selectedId);
    if (obj) {
      canvas.setActiveObject(obj);
      canvas.renderAll();
    }
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-gray-200 overflow-auto flex items-start justify-center p-8"
    >
      <div
        className="shadow-2xl relative"
        style={{ width: canvasSize.width, height: canvasSize.height }}
      >
        <canvas ref={htmlCanvasRef} />
        {children}
      </div>
    </div>
  );
}

function syncCanvasObjects(canvas: Canvas, elements: TemplateElement[]) {
  const existingIds = new Set(
    canvas.getObjects().map((o) => o.data?.id).filter(Boolean)
  );
  const newIds = new Set(elements.map((el) => el.id));

  // Remove deleted
  const toRemove = canvas.getObjects().filter(
    (o) => o.data?.id && !newIds.has(o.data.id)
  );
  toRemove.forEach((o) => canvas.remove(o));

  // Add or update
  for (const el of elements) {
    const existing = canvas.getObjects().find((o) => o.data?.id === el.id);

    if (existing) {
      updateFabricObject(existing, el);
    } else {
      const obj = createFabricObject(el);
      if (obj) {
        canvas.add(obj);
      }
    }
  }

  canvas.renderAll();
}

function createFabricObject(el: TemplateElement) {
  let obj: any = null;

  switch (el.type) {
    case 'text': {
      obj = new Textbox(el.props.text as string, {
        left: el.position.x,
        top: el.position.y,
        width: el.size.width,
        fontSize: el.props.fontSize as number,
        fontFamily: el.props.fontFamily as string,
        fontWeight: el.props.fontWeight as string,
        fontStyle: el.props.fontStyle as string,
        fill: el.props.fill as string,
        textAlign: el.props.textAlign as string,
        underline: el.props.underline as boolean,
        editable: true,
      });
      break;
    }

    case 'shape': {
      const shapeType = el.props.shapeType as string;
      const common = {
        left: el.position.x,
        top: el.position.y,
        fill: el.props.fill as string,
        stroke: el.props.stroke as string,
        strokeWidth: el.props.strokeWidth as number,
        opacity: el.props.opacity as number,
      };

      if (shapeType === 'rect') {
        obj = new Rect({
          ...common,
          width: el.size.width,
          height: el.size.height,
          rx: el.props.rx as number,
          ry: el.props.ry as number,
        });
      } else if (shapeType === 'circle') {
        const radius = Math.min(el.size.width, el.size.height) / 2;
        obj = new Circle({
          ...common,
          radius,
        });
      } else if (shapeType === 'triangle') {
        obj = new Triangle({
          ...common,
          width: el.size.width,
          height: el.size.height,
        });
      } else if (shapeType === 'line') {
        obj = new Line([0, 0, el.size.width, 0], {
          ...common,
          strokeWidth: (el.props.strokeWidth as number) || 2,
        });
      }
      break;
    }

    case 'table': {
      obj = createTableGroup(el);
      break;
    }

    case 'cell': {
      obj = createCellGroup(el);
      break;
    }

    case 'image': {
      const src = el.props.src as string;
      if (src) {
        const imgEl = new Image();
        imgEl.src = src;
        imgEl.onload = () => {
          import('fabric').then(({ FabricImage }) => {
            const fabricImg = new FabricImage(imgEl, {
              left: el.position.x,
              top: el.position.y,
              scaleX: el.size.width / imgEl.width,
              scaleY: el.size.height / imgEl.height,
              opacity: el.props.opacity as number,
            });
            fabricImg.data = { id: el.id, type: el.type };
            const canvas = (fabricImg as any).canvas;
            // We'll add it in sync
          });
        };
        // Placeholder rect
        obj = new Rect({
          left: el.position.x,
          top: el.position.y,
          width: el.size.width,
          height: el.size.height,
          fill: '#f3f4f6',
          stroke: '#d1d5db',
          strokeWidth: 1,
          strokeDashArray: [5, 5],
        });
      } else {
        obj = new Rect({
          left: el.position.x,
          top: el.position.y,
          width: el.size.width,
          height: el.size.height,
          fill: '#f9fafb',
          stroke: '#d1d5db',
          strokeWidth: 1,
          strokeDashArray: [5, 5],
        });
      }
      break;
    }
  }

  if (obj) {
    obj.data = { id: el.id, type: el.type };
    obj.set({ hasControls: true, hasBorders: true });
  }

  return obj;
}

function updateFabricObject(obj: any, el: TemplateElement) {
  obj.set({
    left: el.position.x,
    top: el.position.y,
  });

  if (el.type === 'text' && obj instanceof Textbox) {
    obj.set({
      text: el.props.text as string,
      fontSize: el.props.fontSize as number,
      fontWeight: el.props.fontWeight as string,
      fontStyle: el.props.fontStyle as string,
      fill: el.props.fill as string,
      textAlign: el.props.textAlign as string,
      underline: el.props.underline as boolean,
    });
    obj.set({ width: el.size.width });
  } else if (el.type === 'shape') {
    obj.set({
      fill: el.props.fill as string,
      stroke: el.props.stroke as string,
      strokeWidth: el.props.strokeWidth as number,
      opacity: el.props.opacity as number,
    });
    if (obj instanceof Rect) {
      obj.set({
        rx: el.props.rx as number,
        ry: el.props.ry as number,
        width: el.size.width,
        height: el.size.height,
      });
    }
  } else if (el.type === 'table' || el.type === 'cell') {
    // For tables and cells, recreate the group
    const canvas = obj.canvas;
    if (canvas) {
      canvas.remove(obj);
      const newObj = el.type === 'table' ? createTableGroup(el) : createCellGroup(el);
      if (newObj) {
        newObj.data = { id: el.id, type: el.type };
        canvas.add(newObj);
      }
    }
  }

  obj.setCoords();
}

function createTableGroup(el: TemplateElement): Group {
  const data = el.props.data as string[][];
  const cols = el.props.cols as number;
  const rows = el.props.rows as number;
  const cellW = el.props.cellWidth as number;
  const cellH = el.props.cellHeight as number;
  const borderColor = el.props.borderColor as string;
  const headerBg = el.props.headerBg as string;
  const fontSize = el.props.fontSize as number;

  const objects: any[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellRect = new Rect({
        left: c * cellW,
        top: r * cellH,
        width: cellW,
        height: cellH,
        fill: r === 0 ? headerBg : '#ffffff',
        stroke: borderColor,
        strokeWidth: 1,
      });
      objects.push(cellRect);

      const cellText = new FabricText(data[r]?.[c] ?? '', {
        left: c * cellW + 6,
        top: r * cellH + (cellH - fontSize) / 2,
        fontSize,
        fontWeight: r === 0 ? 'bold' : 'normal',
        fill: '#111827',
        fontFamily: 'Arial',
      });
      objects.push(cellText);
    }
  }

  const group = new Group(objects, {
    left: el.position.x,
    top: el.position.y,
    subTargetCheck: false,
  });

  return group;
}

function createCellGroup(el: TemplateElement): Group {
  const label = el.props.label as string;
  const value = el.props.value as string;
  const fontSize = el.props.fontSize as number;
  const borderColor = el.props.borderColor as string;
  const backgroundColor = el.props.backgroundColor as string;

  const labelWidth = el.size.width * 0.35;
  const valueWidth = el.size.width - labelWidth;

  const objects: any[] = [];

  // Label bg
  objects.push(
    new Rect({
      left: 0,
      top: 0,
      width: labelWidth,
      height: el.size.height,
      fill: '#f3f4f6',
      stroke: borderColor,
      strokeWidth: 1,
    })
  );

  // Value bg
  objects.push(
    new Rect({
      left: labelWidth,
      top: 0,
      width: valueWidth,
      height: el.size.height,
      fill: backgroundColor,
      stroke: borderColor,
      strokeWidth: 1,
    })
  );

  // Label text
  objects.push(
    new FabricText(label, {
      left: 8,
      top: (el.size.height - fontSize) / 2,
      fontSize,
      fontWeight: 'bold',
      fill: '#374151',
      fontFamily: 'Arial',
    })
  );

  // Value text
  objects.push(
    new FabricText(value || '', {
      left: labelWidth + 8,
      top: (el.size.height - fontSize) / 2,
      fontSize,
      fill: el.props.fill as string,
      fontFamily: 'Arial',
    })
  );

  const group = new Group(objects, {
    left: el.position.x,
    top: el.position.y,
  });

  return group;
}
