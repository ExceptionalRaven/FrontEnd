import { useState, useEffect, useRef, useCallback } from 'react';
import type { Position, Size, SlideObject } from '../types/objects.js';
import { useAppDispatch } from '../store/hooks.js';
import { resizeObject } from '../store/slices/presentationSlice.js';
import { useStore } from 'react-redux';
import type { RootState } from '../store/index.js';
import { pushHistory } from '../store/slices/historySlice.js';

type ResizeInfo = {
  id: string;
  startMouse: Position;
  initialSize: Size;
};

type UseObjectResizeParams = {
  currentSlideId: string;
  wasDraggedRef: React.MutableRefObject<boolean>;
};

function useObjectResize({
  currentSlideId,
  wasDraggedRef,
}: UseObjectResizeParams) {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const [isResizing, setIsResizing] = useState(false);
  const resizeInfoRef = useRef<ResizeInfo | null>(null);
  const hasSavedSnapshotRef = useRef(false);

  useEffect(() => {
    resizeInfoRef.current = null;
    setIsResizing(false);
  }, [currentSlideId]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const resizeInfo = resizeInfoRef.current;
      if (!resizeInfo) return;

      const deltaX = e.clientX - resizeInfo.startMouse.x;
      const deltaY = e.clientY - resizeInfo.startMouse.y;

      if (deltaX === 0 && deltaY === 0) return;

      const newWidth = Math.max(30, Math.round(resizeInfo.initialSize.width + deltaX));
      const newHeight = Math.max(30, Math.round(resizeInfo.initialSize.height + deltaY));
      
      if (!hasSavedSnapshotRef.current) {
        const currentPresentation = store.getState().presentation.presentation;
        if (currentPresentation) {
          dispatch(pushHistory(currentPresentation));
        }
        hasSavedSnapshotRef.current = true;
      }

      dispatch(
        resizeObject({
          id: resizeInfo.id,
          size: { width: newWidth, height: newHeight },
        })
      );
    };

    const handleMouseUp = () => {
      resizeInfoRef.current = null;
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, dispatch, store]);

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent, obj: SlideObject) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      wasDraggedRef.current = true;

      resizeInfoRef.current = {
        id: obj.id,
        startMouse: { x: e.clientX, y: e.clientY },
        initialSize: { width: obj.size.width, height: obj.size.height },
      };

      setIsResizing(true);
    },
    [wasDraggedRef]
  );

  return {
    isResizing,
    handleResizeMouseDown,
  };
}

export { useObjectResize };