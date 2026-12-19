import { useState, useEffect, useRef, useCallback } from 'react';
import type { SlideObject, Position } from '../types/objects.js';
import { useAppDispatch } from '../store/hooks.js';
import { moveObjects } from '../store/slices/presentationSlice.js';
import { useStore } from 'react-redux';
import type { RootState } from '../store/index.js';
import { pushHistory } from '../store/slices/historySlice.js';

type DragInfo = {
  ids: string[];
  startMouse: Position;
  initialPositions: Record<string, Position>;
};

type UseObjectDragParams = {
  currentSlideId: string;
  objects: SlideObject[];
  selectedObjectIds: string[];
  onSelectionChange: React.Dispatch<React.SetStateAction<string[]>>;
  slideRef: React.RefObject<HTMLDivElement | null>;
  wasDraggedRef: React.MutableRefObject<boolean>;
  startedOnObjectRef: React.MutableRefObject<boolean>;
};

function useObjectDrag({
  currentSlideId,
  objects,
  selectedObjectIds,
  onSelectionChange,
  slideRef,
  wasDraggedRef,
  startedOnObjectRef,
}: UseObjectDragParams) {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const [isDragging, setIsDragging] = useState(false);
  const dragInfoRef = useRef<DragInfo | null>(null);
  const hasSavedSnapshotRef = useRef(false);

  useEffect(() => {
    dragInfoRef.current = null;
    setIsDragging(false);
  }, [currentSlideId]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dragInfo = dragInfoRef.current;
      const slideRect = slideRef.current?.getBoundingClientRect();
      if (!dragInfo || !slideRect) return;

      const currentMouseX = e.clientX - slideRect.left;
      const currentMouseY = e.clientY - slideRect.top;

      const deltaX = currentMouseX - dragInfo.startMouse.x;
      const deltaY = currentMouseY - dragInfo.startMouse.y;

      const movedPastThreshold = Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2;
      if (!movedPastThreshold) return;

      wasDraggedRef.current = true;

      const updates = dragInfo.ids
        .filter((id) => dragInfo.initialPositions[id])
        .map((id) => ({
          id,
          position: {
            x: Math.round(dragInfo.initialPositions[id].x + deltaX),
            y: Math.round(dragInfo.initialPositions[id].y + deltaY),
          },
        }));

      if (updates.length > 0) {
        if (!hasSavedSnapshotRef.current) {
          const currentPresentation = store.getState().presentation.presentation;
          if (currentPresentation) {
            dispatch(pushHistory(currentPresentation));
          }
          hasSavedSnapshotRef.current = true;
        }
      dispatch(moveObjects(updates));
    }
  };

    const handleMouseUp = () => {
      dragInfoRef.current = null;
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, slideRef, wasDraggedRef, dispatch, store]);

  const handleObjectMouseDown = useCallback(
    (e: React.MouseEvent, objectId: string) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      startedOnObjectRef.current = true;
      wasDraggedRef.current = false;

      if (e.shiftKey) return;

      const slideRect = slideRef.current?.getBoundingClientRect();
      if (!slideRect) return;

      const idsToMove = selectedObjectIds.includes(objectId)
        ? selectedObjectIds
        : [objectId];

      if (!selectedObjectIds.includes(objectId)) {
        onSelectionChange([objectId]);
      }

      const initialPositions: Record<string, Position> = {};
      objects.forEach((obj) => {
        if (idsToMove.includes(obj.id)) {
          initialPositions[obj.id] = { x: obj.position.x, y: obj.position.y };
        }
      });

      dragInfoRef.current = {
        ids: idsToMove,
        startMouse: {
          x: e.clientX - slideRect.left,
          y: e.clientY - slideRect.top,
        },
        initialPositions,
      };

      setIsDragging(true);
    },
    [objects, selectedObjectIds, onSelectionChange, slideRef, wasDraggedRef, startedOnObjectRef]
  );

  return {
    isDragging,
    handleObjectMouseDown,
  };
}

export { useObjectDrag };