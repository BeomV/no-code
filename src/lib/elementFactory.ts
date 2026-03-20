import { nanoid } from 'nanoid';
import {
  ElementType,
  TemplateElement,
  TextProps,
  ShapeProps,
  TableProps,
  ImageProps,
  CellProps,
} from '@/types/template';

const defaultTextProps: TextProps = {
  text: '텍스트를 입력하세요',
  fontSize: 20,
  fontFamily: 'Arial',
  fontWeight: 'normal',
  fontStyle: 'normal',
  fill: '#000000',
  textAlign: 'left',
  underline: false,
};

const defaultShapeProps: ShapeProps = {
  shapeType: 'rect',
  fill: '#3b82f6',
  stroke: '#1e40af',
  strokeWidth: 1,
  rx: 0,
  ry: 0,
  opacity: 1,
};

const defaultTableProps: TableProps = {
  rows: 4,
  cols: 3,
  data: Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 3 }, (_, c) =>
      r === 0 ? `헤더 ${c + 1}` : ''
    )
  ),
  cellWidth: 100,
  cellHeight: 32,
  borderColor: '#d1d5db',
  headerBg: '#f3f4f6',
  fontSize: 13,
};

const defaultImageProps: ImageProps = {
  src: '',
  opacity: 1,
};

const defaultCellProps: CellProps = {
  label: '라벨',
  value: '',
  fontSize: 14,
  fill: '#000000',
  borderColor: '#d1d5db',
  backgroundColor: '#ffffff',
};

const sizeMap: Record<ElementType, { width: number; height: number }> = {
  text: { width: 200, height: 40 },
  table: { width: 300, height: 160 },
  image: { width: 200, height: 150 },
  shape: { width: 120, height: 120 },
  cell: { width: 200, height: 60 },
};

const propsMap: Record<ElementType, Record<string, unknown>> = {
  text: defaultTextProps as unknown as Record<string, unknown>,
  shape: defaultShapeProps as unknown as Record<string, unknown>,
  table: defaultTableProps as unknown as Record<string, unknown>,
  image: defaultImageProps as unknown as Record<string, unknown>,
  cell: defaultCellProps as unknown as Record<string, unknown>,
};

export function createElement(
  type: ElementType,
  x: number,
  y: number,
  overrides?: Partial<Record<string, unknown>>
): TemplateElement {
  return {
    id: nanoid(),
    type,
    position: { x, y },
    size: sizeMap[type],
    props: { ...propsMap[type], ...overrides },
  };
}
