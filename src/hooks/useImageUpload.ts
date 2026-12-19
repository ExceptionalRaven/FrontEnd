import { useCallback, useRef } from 'react';
import { useAppDispatch } from '../store/hooks.js';
import { addImageObject } from '../store/slices/presentationSlice.js';

function useImageUpload() {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          const maxWidth = 300;
          const maxHeight = 200;
          const scale = Math.min(
            maxWidth / img.naturalWidth,
            maxHeight / img.naturalHeight,
            1
          );
          const width = Math.max(30, Math.round(img.naturalWidth * scale));
          const height = Math.max(30, Math.round(img.naturalHeight * scale));

          dispatch(
            addImageObject({
              url: reader.result as string,
              position: { x: 200, y: 150 },
              size: { width, height },
            })
          );
          e.target.value = '';
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [dispatch]
  );

  return {
    fileInputRef,
    handleFileChange,
    handleOpenFileDialog,
  };
}

export { useImageUpload };