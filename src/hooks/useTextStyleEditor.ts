import { useState, useEffect, useCallback } from 'react';
import type { TextObject } from '../types/objects.js';
import { useAppDispatch } from '../store/hooks.js';
import { updateTextObjectStyle } from '../store/slices/presentationSlice.js';

const AVAILABLE_FONTS = [
  'Arial',
  'Times New Roman',
  'Courier New',
  'Georgia',
  'Verdana',
  'Tahoma',
  'Trebuchet MS',
  'Impact',
];

const MIN_FONT_SIZE = 8;
const MAX_FONT_SIZE = 200;

function useTextStyleEditor(textObject: TextObject) {
  const dispatch = useAppDispatch();
  const [fontFamily, setFontFamily] = useState<string>(textObject.fontFamily);
  const [fontSize, setFontSize] = useState<number>(textObject.fontSize);
  const [fontColor, setFontColor] = useState<string>(textObject.fontColor);

  useEffect(() => {
    setFontFamily(textObject.fontFamily);
    setFontSize(textObject.fontSize);
    setFontColor(textObject.fontColor);
  }, [textObject.id, textObject.fontFamily, textObject.fontSize, textObject.fontColor]);

  const applyStyle = useCallback(
    (nextFamily: string, nextSize: number, nextColor: string) => {
      dispatch(
        updateTextObjectStyle({
          id: textObject.id,
          fontFamily: nextFamily,
          fontSize: nextSize,
          fontColor: nextColor,
        })
      );
    },
    [dispatch, textObject.id]
  );

  const handleFontFamilyChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newFont = e.target.value;
      setFontFamily(newFont);
      applyStyle(newFont, fontSize, fontColor);
    },
    [fontColor, fontSize, applyStyle]
  );

  const updateFontSize = useCallback(
    (rawSize: number) => {
      if (Number.isNaN(rawSize)) return;
      const clampedSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rawSize));
      setFontSize(clampedSize);
      applyStyle(fontFamily, clampedSize, fontColor);
    },
    [applyStyle, fontFamily, fontColor]
  );

  const handleFontSizeInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const parsed = parseInt(e.target.value, 10);
      if (!Number.isNaN(parsed)) {
        updateFontSize(parsed);
      }
    },
    [updateFontSize]
  );

  const handleColorChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newColor = e.target.value;
      setFontColor(newColor);
      applyStyle(fontFamily, fontSize, newColor);
    },
    [applyStyle, fontFamily, fontSize]
  );

  const availableFonts = AVAILABLE_FONTS.includes(fontFamily)
    ? AVAILABLE_FONTS
    : [fontFamily, ...AVAILABLE_FONTS];

  return {
    fontFamily,
    fontSize,
    fontColor,
    availableFonts,
    applyStyle,
    updateFontSize,
    handleFontFamilyChange,
    handleFontSizeInput,
    handleColorChange,
  };
}

export { AVAILABLE_FONTS, MIN_FONT_SIZE, MAX_FONT_SIZE, useTextStyleEditor };