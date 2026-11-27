import { useState, useEffect } from 'react';
import type { TextObject } from '../types/objects.js';
import { dispatch } from '../editor.js';
import { updateTextObjectStyleOnPresentation } from '../functions/objects.js';

const FONT_FAMILIES = [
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
  const [fontFamily, setFontFamily] = useState<string>(textObject.fontFamily);
  const [fontSize, setFontSize] = useState<number>(textObject.fontSize);
  const [fontColor, setFontColor] = useState<string>(textObject.fontColor);

  useEffect(() => {
    setFontFamily(textObject.fontFamily);
    setFontSize(textObject.fontSize);
    setFontColor(textObject.fontColor);
  }, [textObject.id, textObject.fontFamily, textObject.fontSize, textObject.fontColor]);

  const applyStyle = (nextFamily: string, nextSize: number, nextColor: string) => {
    dispatch(updateTextObjectStyleOnPresentation, {
      id: textObject.id,
      fontFamily: nextFamily,
      fontSize: nextSize,
      fontColor: nextColor,
    });
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newFont = e.target.value;
    setFontFamily(newFont);
    applyStyle(newFont, fontSize, fontColor);
  };

  const updateFontSize = (rawSize: number) => {
    if (Number.isNaN(rawSize)) return;
    const clampedSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rawSize));
    setFontSize(clampedSize);
    applyStyle(fontFamily, clampedSize, fontColor);
  };

  const handleFontSizeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value, 10);
    if (!Number.isNaN(parsed)) {
      updateFontSize(parsed);
    }
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setFontColor(newColor);
    applyStyle(fontFamily, fontSize, newColor);
  };

  const availableFonts = FONT_FAMILIES.includes(fontFamily)
    ? FONT_FAMILIES
    : [fontFamily, ...FONT_FAMILIES];

  return {
    fontFamily,
    fontSize,
    fontColor,
    availableFonts,
    handleFontFamilyChange,
    updateFontSize,
    handleFontSizeInput,
    handleColorChange,
  };
}

export {FONT_FAMILIES, MIN_FONT_SIZE, MAX_FONT_SIZE, useTextStyleEditor}