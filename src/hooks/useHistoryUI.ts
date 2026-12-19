import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index.js';
import { useAppDispatch } from '../store/hooks.js';
import { setPresentation } from '../store/slices/presentationSlice.js';
import { undo, redo } from '../store/slices/historySlice.js';
import { getCanUndo, getCanRedo, getPresentation } from '../store/slices/selectors.js';

function useHistoryUI() {
  const dispatch = useAppDispatch();
  const presentation = useSelector(getPresentation);
  const past = useSelector((state: RootState) => state.history.past);
  const future = useSelector((state: RootState) => state.history.future);
  const canUndo = useSelector(getCanUndo);
  const canRedo = useSelector(getCanRedo);

  const onUndo = useCallback(() => {
    if (!presentation || past.length === 0) return;
    const previous = past[past.length - 1];
    dispatch(undo(presentation));
    dispatch(setPresentation(previous));
  }, [dispatch, presentation, past]);

  const onRedo = useCallback(() => {
    if (!presentation || future.length === 0) return;
    const next = future[0];
    dispatch(redo(presentation));
    dispatch(setPresentation(next));
  }, [dispatch, presentation, future]);

  return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };