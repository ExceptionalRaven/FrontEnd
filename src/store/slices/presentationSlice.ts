import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { Position, Size } from '../../types/objects.js';
import { setTitle as setTitleFn } from '../../functions/presentation.js';
import {
  addSlide as addSlideFn,
  removeSlides as removeSlidesFn,
  moveSlide as moveSlideFn,
  duplicateSlide as duplicateSlideFn,
  setSlideBackgroundColor as setBgColorFn,
  setSlideBackgroundImage as setBgImageFn,
  setSlideBackgroundGradient as setBgGradientFn,
  clearSlideBackground as clearBgFn,
  updateActiveSlideBackground,
} from '../../functions/slide.js';
import {
  addTextObject as addTextObjectFn,
  addImageObjectOnPresentation as addImageObjectOnPresentationFn,
  moveObjectsOnPresentation as moveObjectsOnPresentationFn,
  resizeObjectOnPresentation as resizeObjectOnPresentationFn,
  updateTextObjectStyleOnPresentation as updateTextObjectStyleOnPresentationFn,
} from '../../functions/objects.js';

export interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  selectedObjectIds: string[];
  canUndo: boolean;
  canRedo: boolean;
  isPreviewMode: boolean;
}

const initialState: PresentationState = {
  presentation: null,
  activeSlideId: null,
  selectedObjectIds: [],
  canUndo: false,
  canRedo: false,
  isPreviewMode: false,
};

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    updateTextObjectStyle: (
      state,
      action: PayloadAction<{
        id: string;
        fontFamily: string;
        fontSize: number;
        fontColor: string;
      }>
    ) => {
      if (!state.presentation) return;
      state.presentation = updateTextObjectStyleOnPresentationFn(
        state.presentation,
        action.payload
      );
    },

    addImageObject: (
      state,
      action: PayloadAction<{
        url: string;
        position: Position;
        size: Size;
      }>
    ) => {
      if (!state.presentation) return;
      state.presentation = addImageObjectOnPresentationFn(
        state.presentation,
        action.payload
      );
    },
    
    setPresentation: (state, action: PayloadAction<Presentation>) => {
      state.presentation = action.payload;
      state.activeSlideId =
        action.payload.activeSlideId || action.payload.slides[0]?.id || null;
      state.selectedObjectIds = [];
    },

    setActiveSlide: (state, action: PayloadAction<string>) => {
      state.activeSlideId = action.payload;
      if (state.presentation) {
        state.presentation.activeSlideId = action.payload;
      }
      state.selectedObjectIds = [];
    },

    setSelectedObjectIds: (state, action: PayloadAction<string[]>) => {
      state.selectedObjectIds = action.payload;
    },

    toggleSelectObject: (state, action: PayloadAction<string>) => {
      const index = state.selectedObjectIds.indexOf(action.payload);
      if (index === -1) {
        state.selectedObjectIds.push(action.payload);
      } else {
        state.selectedObjectIds.splice(index, 1);
      }
    },

    clearSelection: (state) => {
      state.selectedObjectIds = [];
    },

    setCanUndo: (state, action: PayloadAction<boolean>) => {
      state.canUndo = action.payload;
    },

    setCanRedo: (state, action: PayloadAction<boolean>) => {
      state.canRedo = action.payload;
    },

    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
    },

    setTitle: (state, action: PayloadAction<string>) => {
      if (!state.presentation) return;
      state.presentation = setTitleFn(state.presentation, action.payload);
    },

    addSlide: (state, action: PayloadAction<{ slideName?: string } | undefined>) => {
      if (!state.presentation) return;
      const updated = addSlideFn(state.presentation, action.payload?.slideName);
      state.presentation = updated;
      state.activeSlideId = updated.activeSlideId ?? null;
      state.selectedObjectIds = [];
    },

    removeSlides: (state, action: PayloadAction<{ slideIds: string[] }>) => {
      if (!state.presentation) return;
      const updated = removeSlidesFn(state.presentation, action.payload.slideIds);
      state.presentation = updated;
      if (
        state.activeSlideId &&
        action.payload.slideIds.includes(state.activeSlideId)
      ) {
        state.activeSlideId = updated.slides[0]?.id || null;
        state.presentation.activeSlideId = state.activeSlideId ?? '';
        state.selectedObjectIds = [];
      }
    },

    moveSlide: (
      state,
      action: PayloadAction<{ slideId: string; newIndex: number }>
    ) => {
      if (!state.presentation) return;
      state.presentation = moveSlideFn(
        state.presentation,
        action.payload.slideId,
        action.payload.newIndex
      );
    },

    duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
      if (!state.presentation) return;
      state.presentation = duplicateSlideFn(
        state.presentation,
        action.payload.slideId
      );
    },

    setSlideBackgroundColor: (state, action: PayloadAction<string>) => {
      if (!state.presentation) return;
      state.presentation = updateActiveSlideBackground(
        state.presentation,
        (slide) => setBgColorFn(slide, action.payload)
      );
    },

    setSlideBackgroundImage: (state, action: PayloadAction<string>) => {
      if (!state.presentation) return;
      state.presentation = updateActiveSlideBackground(
        state.presentation,
        (slide) => setBgImageFn(slide, action.payload)
      );
    },

    setSlideBackgroundGradient: (
      state,
      action: PayloadAction<{
        colors: string[];
        angle?: number;
        kind?: 'linear' | 'radial';
      }>
    ) => {
      if (!state.presentation) return;
      const { colors, angle, kind } = action.payload;
      state.presentation = updateActiveSlideBackground(
        state.presentation,
        (slide) => setBgGradientFn(slide, colors, angle, kind)
      );
    },

    clearSlideBackground: (state) => {
      if (!state.presentation) return;
      state.presentation = updateActiveSlideBackground(
        state.presentation,
        (slide) => clearBgFn(slide)
      );
    },

    addTextObject: (
      state,
      action: PayloadAction<{
        content?: string;
        x?: number;
        y?: number;
        width?: number;
        height?: number;
        fontFamily?: string;
        fontSize?: number;
        fontColor?: string;
      } | undefined>
    ) => {
      if (!state.presentation || !state.activeSlideId) return;
      const p = action.payload ?? {};
      state.presentation = {
        ...state.presentation,
        slides: state.presentation.slides.map((slide) =>
          slide.id === state.activeSlideId
            ? addTextObjectFn(
                slide,
                p.content ?? 'Новый текст',
                p.x ?? 50,
                p.y ?? 50,
                p.width ?? 200,
                p.height ?? 50,
                p.fontFamily ?? 'Arial',
                p.fontSize ?? 18,
                p.fontColor ?? '#000000'
              )
            : slide
        ),
      };
    },

    moveObjects: (
      state,
      action: PayloadAction<Array<{ id: string; position: Position }>>
    ) => {
      if (!state.presentation) return;
      state.presentation = moveObjectsOnPresentationFn(
        state.presentation,
        action.payload
      );
    },

    resizeObject: (
      state,
      action: PayloadAction<{ id: string; size: Size }>
    ) => {
      if (!state.presentation) return;
      state.presentation = resizeObjectOnPresentationFn(
        state.presentation,
        action.payload
      );
    },
  },
});

export const {
  setPresentation,
  setActiveSlide,
  setSelectedObjectIds,
  toggleSelectObject,
  clearSelection,
  setCanUndo,
  setCanRedo,
  setPreviewMode,
  setTitle,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  addTextObject,
  moveObjects,
  resizeObject,
  addImageObject,
  updateTextObjectStyle
} = presentationSlice.actions;

export default presentationSlice.reducer;