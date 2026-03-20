export type ElementType = 'text' | 'table' | 'image' | 'shape' | 'cell';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface TemplateElement {
  id: string;
  type: ElementType;
  position: Position;
  size: Size;
  props: Record<string, unknown>;
}

export interface TextProps {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  fontStyle: string;
  fill: string;
  textAlign: string;
  underline: boolean;
}

export interface ShapeProps {
  shapeType: 'rect' | 'circle' | 'triangle' | 'line';
  fill: string;
  stroke: string;
  strokeWidth: number;
  rx: number;
  ry: number;
  opacity: number;
}

export interface TableProps {
  rows: number;
  cols: number;
  data: string[][];
  cellWidth: number;
  cellHeight: number;
  borderColor: string;
  headerBg: string;
  fontSize: number;
}

export interface ImageProps {
  src: string;
  opacity: number;
}

export interface CellProps {
  label: string;
  value: string;
  fontSize: number;
  fill: string;
  borderColor: string;
  backgroundColor: string;
}

export interface DragItem {
  type: ElementType;
  label: string;
}

/** 템플릿 위에 오버레이되는 편집 가능 필드 */
export interface EditableField {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  placeholder?: string;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
}
