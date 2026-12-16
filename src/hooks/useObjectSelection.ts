import { useEffect, useRef, useCallback } from 'react';
import { dispatch } from '../editor.js';
import { removeObjectFromPresentation } from '../functions/objects.js';

type UseObjectSelectionParams = {
  selectedObjectIds: string[];
  onSelectionChange: React.Dispatch<React.SetStateAction<string[]>>;
};

function useObjectSelection( { selectedObjectIds, onSelectionChange }: UseObjectSelectionParams) {
  const wasDraggedRef = useRef(false);
  const startedOnObjectRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      if ( !isInput && (e.key === 'Delete' || e.key === 'Backspace') && selectedObjectIds.length > 0 ) {
        selectedObjectIds.forEach((id) => {
          dispatch(removeObjectFromPresentation, id);
        });
        onSelectionChange([]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedObjectIds, onSelectionChange]);

  const handleObjectClick = useCallback(
    (e: React.MouseEvent, objectId: string) => {

    e.stopPropagation();
    startedOnObjectRef.current = false;

    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }

    if (e.shiftKey) {
      onSelectionChange((prev) =>
        prev.includes(objectId)
          ? prev.filter((id) => id !== objectId)
          : [...prev, objectId]
      );
    } else {
      onSelectionChange([objectId]);
    }
  }, [onSelectionChange]);

  const handleBackgroundClick = useCallback(() => {
    if (startedOnObjectRef.current || wasDraggedRef.current) {
      startedOnObjectRef.current = false;
      wasDraggedRef.current = false;
      return;
    }
    onSelectionChange([]);
  }, [onSelectionChange]);

  return {
    wasDraggedRef,
    startedOnObjectRef,
    handleObjectClick,
    handleBackgroundClick,
  };
}

export {useObjectSelection}