import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CardNews, CardSlide, SidebarTab, HistoryState } from '../../types';

const MAX_HISTORY = 50;

interface EditorState {
  cardNews: CardNews | null;
  slides: CardSlide[];
  activeSlideId: string | null;
  activeSlideIndex: number;
  selectedElementIds: string[];
  sidebarTab: SidebarTab;
  isSidebarOpen: boolean;
  isLoading: boolean;
  isDirty: boolean;
  isAutoSaving: boolean;
  lastSavedAt: string | null;
  canvasScale: number;
  history: HistoryState[];
  historyIndex: number;
  showGrid: boolean;
  showGuides: boolean;
  snapToGrid: boolean;
  isCroppingMode: boolean;
}

const initialState: EditorState = {
  cardNews: null,
  slides: [],
  activeSlideId: null,
  activeSlideIndex: 0,
  selectedElementIds: [],
  sidebarTab: 'text',
  isSidebarOpen: true,
  isLoading: false,
  isDirty: false,
  isAutoSaving: false,
  lastSavedAt: null,
  canvasScale: 0.5,
  history: [],
  historyIndex: -1,
  showGrid: false,
  showGuides: true,
  snapToGrid: false,
  isCroppingMode: false,
};

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setCardNews(state, action: PayloadAction<CardNews>) {
      state.cardNews = action.payload;
      state.slides = action.payload.slides ?? [];
      if (state.slides.length > 0 && !state.activeSlideId) {
        state.activeSlideId = state.slides[0].id;
        state.activeSlideIndex = 0;
      }
    },
    setSlides(state, action: PayloadAction<CardSlide[]>) {
      state.slides = action.payload;
    },
    setActiveSlide(state, action: PayloadAction<string>) {
      state.activeSlideId = action.payload;
      state.activeSlideIndex = state.slides.findIndex((s) => s.id === action.payload);
      state.selectedElementIds = [];
    },
    addSlide(state, action: PayloadAction<CardSlide>) {
      state.slides.push(action.payload);
      state.activeSlideId = action.payload.id;
      state.activeSlideIndex = state.slides.length - 1;
    },
    updateSlide(state, action: PayloadAction<Partial<CardSlide> & { id: string }>) {
      const idx = state.slides.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.slides[idx] = { ...state.slides[idx], ...action.payload };
        state.isDirty = true;
      }
    },
    updateSlideJson(state, action: PayloadAction<{ id: string; canvasJson: string }>) {
      const idx = state.slides.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.slides[idx] = { ...state.slides[idx], canvasJson: action.payload.canvasJson };
      }
    },
    removeSlide(state, action: PayloadAction<string>) {
      state.slides = state.slides.filter((s) => s.id !== action.payload);
      if (state.activeSlideId === action.payload) {
        const newIdx = Math.min(state.activeSlideIndex, state.slides.length - 1);
        state.activeSlideId = state.slides[newIdx]?.id ?? null;
        state.activeSlideIndex = newIdx >= 0 ? newIdx : 0;
      }
    },
    reorderSlides(state, action: PayloadAction<CardSlide[]>) {
      state.slides = action.payload;
      state.isDirty = true;
    },
    setSelectedElements(state, action: PayloadAction<string[]>) {
      state.selectedElementIds = action.payload;
    },
    setSidebarTab(state, action: PayloadAction<SidebarTab>) {
      state.sidebarTab = action.payload;
      state.isSidebarOpen = true;
    },
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setCanvasScale(state, action: PayloadAction<number>) {
      state.canvasScale = Math.max(0.1, Math.min(3, action.payload));
    },
    pushHistory(state, action: PayloadAction<HistoryState>) {
      const trimmed = state.history.slice(0, state.historyIndex + 1);
      trimmed.push(action.payload);
      if (trimmed.length > MAX_HISTORY) trimmed.shift();
      state.history = trimmed;
      state.historyIndex = trimmed.length - 1;
      state.isDirty = true;
    },
    undo(state) {
      if (state.historyIndex > 0) {
        state.historyIndex -= 1;
      }
    },
    redo(state) {
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex += 1;
      }
    },
    setAutoSaving(state, action: PayloadAction<boolean>) {
      state.isAutoSaving = action.payload;
    },
    setLastSaved(state, action: PayloadAction<string>) {
      state.lastSavedAt = action.payload;
      state.isDirty = false;
    },
    setDirty(state, action: PayloadAction<boolean>) {
      state.isDirty = action.payload;
    },
    toggleGrid(state) {
      state.showGrid = !state.showGrid;
    },
    toggleGuides(state) {
      state.showGuides = !state.showGuides;
    },
    toggleSnap(state) {
      state.snapToGrid = !state.snapToGrid;
    },
    setCroppingMode(state, action: PayloadAction<boolean>) {
      state.isCroppingMode = action.payload;
    },
    resetEditor() {
      return initialState;
    },
  },
});

export const {
  setCardNews,
  setSlides,
  setActiveSlide,
  addSlide,
  updateSlide,
  updateSlideJson,
  removeSlide,
  reorderSlides,
  setSelectedElements,
  setSidebarTab,
  toggleSidebar,
  setCanvasScale,
  pushHistory,
  undo,
  redo,
  setAutoSaving,
  setLastSaved,
  setDirty,
  toggleGrid,
  toggleGuides,
  toggleSnap,
  setCroppingMode,
  resetEditor,
} = editorSlice.actions;

export default editorSlice.reducer;
