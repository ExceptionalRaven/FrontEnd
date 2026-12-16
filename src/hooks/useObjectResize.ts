import { useState, useEffect, useRef, useCallback } from 'react';
import type { Position, Size, SlideObject } from '../types/objects.js';
import { dispatch } from '../editor.js';
import { resizeObjectOnPresentation } from '../functions/objects.js';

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
  const [isResizing, setIsResizing] = useState(false);
  const resizeInfoRef = useRef<ResizeInfo | null>(null);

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

      const newWidth = Math.max(30, Math.round(resizeInfo.initialSize.width + deltaX));
      const newHeight = Math.max(30, Math.round(resizeInfo.initialSize.height + deltaY));

      dispatch(resizeObjectOnPresentation, {
        id: resizeInfo.id,
        size: { width: newWidth, height: newHeight },
      });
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
  }, [isResizing]);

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
  }, [wasDraggedRef]);

  return {
    isResizing,
    handleResizeMouseDown,
  };
}

export {useObjectResize}