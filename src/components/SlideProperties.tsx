import { useState, useRef, useCallback, useEffect } from 'react';
import type { Slide } from '../types/slide.js';
import type { Presentation } from '../types/presentation.js';
import { useAppDispatch } from '../store/hooks.js';
import {
  addTextObject,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
} from '../store/slices/presentationSlice.js';
import { Button } from './Button.js';
import { TextInput } from './TextInput.js';
import { useImageUpload } from '../hooks/useImageUpload.js';
import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
  slide: Slide;
  presentation: Presentation;
  hasSelectedObject?: boolean;
};

const DEFAULT_GRADIENT_TYPE: 'linear' | 'radial' = 'linear';
const DEFAULT_GRADIENT_COLOR_1 = '#ffffff';
const DEFAULT_GRADIENT_COLOR_2 = '#0b57d0';
const DEFAULT_GRADIENT_ANGLE = 90;

function SlideProperties({
  slide,
  hasSelectedObject = false,
}: SlidePropertiesProps) {
  const dispatch = useAppDispatch();
  const [isBackgroundPanelVisible, setIsBackgroundPanelVisible] = useState(false);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const [gradientType, setGradientType] = useState<'linear' | 'radial'>(DEFAULT_GRADIENT_TYPE);
  const [gradientColor1, setGradientColor1] = useState(DEFAULT_GRADIENT_COLOR_1);
  const [gradientColor2, setGradientColor2] = useState(DEFAULT_GRADIENT_COLOR_2);
  const [gradientAngle, setGradientAngle] = useState(DEFAULT_GRADIENT_ANGLE);

  useEffect(() => {
    if (slide.background.type === 'gradient') {
      const bg = slide.background as Extract<Slide['background'], { type: 'gradient' }> & {
        kind?: 'linear' | 'radial';
      };
      setGradientType(bg.kind ?? DEFAULT_GRADIENT_TYPE);
      setGradientColor1(bg.colors[0] ?? DEFAULT_GRADIENT_COLOR_1);
      setGradientColor2(bg.colors[1] ?? DEFAULT_GRADIENT_COLOR_2);
      setGradientAngle(bg.angle ?? DEFAULT_GRADIENT_ANGLE);
    } else {
      setGradientType(DEFAULT_GRADIENT_TYPE);
      setGradientColor1(DEFAULT_GRADIENT_COLOR_1);
      setGradientColor2(DEFAULT_GRADIENT_COLOR_2);
      setGradientAngle(DEFAULT_GRADIENT_ANGLE);
    }
  }, [slide.id, slide.background]);

  const currentColor =
    slide.background.type === 'color' ? slide.background.value : '#ffffff';

  const { fileInputRef, handleOpenFileDialog, handleFileChange } =
    useImageUpload();

  const handleAddText = () => {
    dispatch(addTextObject(undefined));
  };

  const handleColorChange = (color: string) => {
    dispatch(setSlideBackgroundColor(color));
  };

  const handleOpenBgImageDialog = useCallback(() => {
    bgFileInputRef.current?.click();
  }, []);

  const handleBgImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !file.type.startsWith('image/')) {
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          dispatch(setSlideBackgroundImage(reader.result));
        }
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    },
    [dispatch]
  );

  const handleApplyGradient = (
    nextType: 'linear' | 'radial',
    nextColor1: string,
    nextColor2: string,
    nextAngle: number
  ) => {
    const clampedAngle = ((nextAngle % 360) + 360) % 360;
    dispatch(
      setSlideBackgroundGradient({
        colors: [nextColor1, nextColor2],
        angle: clampedAngle,
        kind: nextType,
      })
    );
  };

  const handleClearBackground = () => {
    dispatch(clearSlideBackground());
  };

  return (
    <div className={styles.propertiesContainer}>
      <div className={styles.buttonsGroup}>
        <Button text="+ Добавить текст" onClick={handleAddText} />
        <Button text="+ Добавить картинку" onClick={handleOpenFileDialog} />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {!hasSelectedObject && (
        <>
          <div className={styles.divider} />
          <Button
            text={isBackgroundPanelVisible ? 'Скрыть фон' : 'Настроить фон'}
            onClick={() => setIsBackgroundPanelVisible((prev) => !prev)}
          />

          {isBackgroundPanelVisible && (
            <div className={styles.section}>
              <label className={styles.label}>
                Цвет фона:
                <TextInput
                  type="color"
                  value={currentColor}
                  onChange={handleColorChange}
                />
              </label>

              <Button
                text="Добавить фоновое изображение"
                onClick={handleOpenBgImageDialog}
              />
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleBgImageChange}
                style={{ display: 'none' }}
              />

              <div className={styles.section}>
                <span className={styles.label}>Градиент:</span>
                <select
                  value={gradientType}
                  onChange={(e) => {
                    const nextType = e.target.value as 'linear' | 'radial';
                    setGradientType(nextType);
                    handleApplyGradient(
                      nextType,
                      gradientColor1,
                      gradientColor2,
                      gradientAngle
                    );
                  }}
                >
                  <option value="linear">Линейный (linear)</option>
                  <option value="radial">Радиальный (radial)</option>
                </select>

                <input
                  type="color"
                  value={gradientColor1}
                  onChange={(e) => {
                    const nextC1 = e.target.value;
                    setGradientColor1(nextC1);
                    handleApplyGradient(
                      gradientType,
                      nextC1,
                      gradientColor2,
                      gradientAngle
                    );
                  }}
                />

                <input
                  type="color"
                  value={gradientColor2}
                  onChange={(e) => {
                    const nextC2 = e.target.value;
                    setGradientColor2(nextC2);
                    handleApplyGradient(
                      gradientType,
                      gradientColor1,
                      nextC2,
                      gradientAngle
                    );
                  }}
                />

                <input
                  type="number"
                  min={0}
                  max={360}
                  value={gradientAngle}
                  onChange={(e) => {
                    const nextAngle = Number(e.target.value);
                    if (Number.isNaN(nextAngle)) return;
                    setGradientAngle(nextAngle);
                    handleApplyGradient(
                      gradientType,
                      gradientColor1,
                      gradientColor2,
                      nextAngle
                    );
                  }}
                />
              </div>

              <Button text="Убрать фон" onClick={handleClearBackground} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export { SlideProperties };