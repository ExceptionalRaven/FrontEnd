import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';

export interface HistoryState {
  past: Presentation[];
  future: Presentation[];
  canUndo: boolean;
  canRedo: boolean;
}

const initialState: HistoryState = {
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    pushHistory: (state, action: PayloadAction<Presentation>) => {
      state.past.push(action.payload);
      state.future = [];
      state.canUndo = true;
      state.canRedo = false;
    },
    undo: (state, action: PayloadAction<Presentation>) => {
      if (state.past.length === 0) return;
      state.past.pop();
      state.future.unshift(action.payload);
      state.canUndo = state.past.length > 0;
      state.canRedo = true;
    },
    redo: (state, action: PayloadAction<Presentation>) => {
      if (state.future.length === 0) return;
      state.future.shift();
      state.past.push(action.payload);
      state.canUndo = true;
      state.canRedo = state.future.length > 0;
    },
    clearHistory: (state) => {
      state.past = [];
      state.future = [];
      state.canUndo = false;
      state.canRedo = false;
    },
  },
});

export const { pushHistory, undo, redo, clearHistory } = historySlice.actions;
export default historySlice.reducer;