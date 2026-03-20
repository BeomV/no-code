import { create } from 'zustand';
import { TemplateElement } from '@/types/template';

interface TemplateState {
  elements: TemplateElement[];
  selectedId: string | null;
  canvasSize: { width: number; height: number };

  addElement: (element: TemplateElement) => void;
  updateElement: (id: string, updates: Partial<TemplateElement>) => void;
  removeElement: (id: string) => void;
  setSelectedId: (id: string | null) => void;
  setCanvasSize: (size: { width: number; height: number }) => void;
  clearAll: () => void;
}

export const useTemplateStore = create<TemplateState>((set) => ({
  elements: [],
  selectedId: null,
  canvasSize: { width: 794, height: 1123 }, // A4 at 96dpi

  addElement: (element) =>
    set((state) => ({ elements: [...state.elements, element] })),

  updateElement: (id, updates) =>
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, ...updates } : el
      ),
    })),

  removeElement: (id) =>
    set((state) => ({
      elements: state.elements.filter((el) => el.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  setSelectedId: (id) => set({ selectedId: id }),

  setCanvasSize: (size) => set({ canvasSize: size }),

  clearAll: () => set({ elements: [], selectedId: null }),
}));
