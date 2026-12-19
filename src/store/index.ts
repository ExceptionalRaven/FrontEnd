import { configureStore, type Middleware } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice.js';
import historyReducer, { pushHistory } from './slices/historySlice.js';

const HISTORY_ACTIONS = new Set([
  'presentation/setTitle',
  'presentation/addSlide',
  'presentation/removeSlides',
  'presentation/moveSlide',
  'presentation/duplicateSlide',
  'presentation/setSlideBackgroundColor',
  'presentation/setSlideBackgroundImage',
  'presentation/setSlideBackgroundGradient',
  'presentation/clearSlideBackground',
  'presentation/addTextObject',
  'presentation/addImageObject',
  'presentation/updateTextObjectStyle',
]);

const historyMiddleware: Middleware = (storeApi) => (next) => (action: any) => {
  if (action && typeof action.type === 'string' && HISTORY_ACTIONS.has(action.type)) {
    const prevPresentation = storeApi.getState().presentation.presentation;
    if (prevPresentation) {
      storeApi.dispatch(pushHistory(prevPresentation));
    }
  }
  return next(action);
};

export const store = configureStore({
  reducer: {
    presentation: presentationReducer,
    history: historyReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(historyMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;