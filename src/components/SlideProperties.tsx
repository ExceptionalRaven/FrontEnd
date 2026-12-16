import { useState, useRef, useCallback } from 'react';
import type { Slide } from '../types/slide';
import type { Presentation } from '../types/presentation';
import { dispatch } from '../editor.js';
import { Button } from './Button.js';
import { TextInput } from './TextInput.js';
import { addTextObject } from '../functions/objects';
import { useImageUpload } from '../hooks/useImageUpload.js';
import styles from './SlideProperties.module.css';
import {
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  updateActiveSlideBackground,
} from '../functions/slide.js';

type SlidePropertiesProps = {
  slide: Slide;
  presentation: Presentation;
  hasSelectedObject?: boolean;
};

function SlideProperties({
  slide,
  hasSelectedObject = false,
}: SlidePropertiesProps) {
  const [isBackgroundPanelVisible, setIsBackgroundPanelVisible] = useState(true);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear');
  const [gradientColor1, setGradientColor1] = useState('#ffffff');
  const [gradientColor2, setGradientColor2] = useState('#0b57d0');
  const [gradientAngle, setGradientAngle] = useState(90);

  const currentColor =
    slide.background.type === 'color' ? slide.background.value : '#ffffff';

  const { fileInputRef, handleOpenFileDialog, handleFileChange } =
    useImageUpload();

  const handleAddText = () => {
    dispatch((currPresentation: Presentation) => {
      const activeSlide = currPresentation.slides.find(
        (s) => s.id === currPresentation.activeSlideId
      );
      if (!activeSlide) return currPresentation;

      const updatedSlide = addTextObject(
        activeSlide,
        'Новый текст',
        50,
        50,
        200,
        50,
        'Arial',
        18,
        '#000000'
      );

      return {
        ...currPresentation,
        slides: currPresentation.slides.map((s) =>
          s.id === activeSlide.id ? updatedSlide : s
        ),
      };
    });
  };

  const handleColorChange = (color: string) => {
    dispatch((currPresentation: Presentation) => {
      const activeSlide = currPresentation.slides.find(
        (s) => s.id === currPresentation.activeSlideId
      );
      if (!activeSlide) return currPresentation;

      const updatedSlide: Slide = {
        ...activeSlide,
        background: { type: 'color', value: color },
      };

      return {
        ...currPresentation,
        slides: currPresentation.slides.map((s) =>
          s.id === activeSlide.id ? updatedSlide : s
        ),
      };
    });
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
          dispatch((currPresentation: Presentation) => {
            const activeSlide = currPresentation.slides.find(
              (s) => s.id === currPresentation.activeSlideId
            );
            if (!activeSlide) return currPresentation;

            // Здесь можно вызвать ваш setSlideBackgroundImage
            const updatedSlide: Slide = {
              ...activeSlide,
              background: { type: 'image', url: reader.result as string },
            };

            return {
              ...currPresentation,
              slides: currPresentation.slides.map((s) =>
                s.id === activeSlide.id ? updatedSlide : s
              ),
            };
          });
        }
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleApplyGradient = (
    nextType: 'linear' | 'radial',
    nextColor1: string,
    nextColor2: string,
    nextAngle: number
  ) => {
    const clampedAngle = ((nextAngle % 360) + 360) % 360;
    dispatch((currPresentation: Presentation) => {
      const activeSlide = currPresentation.slides.find(
        (s) => s.id === currPresentation.activeSlideId
      );
      if (!activeSlide) return currPresentation;

      // Здесь можно вызвать ваш setSlideBackgroundGradient
      const updatedSlide: Slide = {
        ...activeSlide,
        background: {
          type: 'gradient',
          colors: [nextColor1, nextColor2],
          angle: clampedAngle,
          ...(nextType === 'radial' ? ({ kind: 'radial' } as const) : {}),
        },
      };

      return {
        ...currPresentation,
        slides: currPresentation.slides.map((s) =>
          s.id === activeSlide.id ? updatedSlide : s
        ),
      };
    });
  };

  const handleClearBackground = () => {
    dispatch((currPresentation: Presentation) => {
      const activeSlide = currPresentation.slides.find(
        (s) => s.id === currPresentation.activeSlideId
      );
      if (!activeSlide) return currPresentation;

      // Здесь можно вызвать ваш clearSlideBackground
      const updatedSlide: Slide = {
        ...activeSlide,
        background: { type: 'none' },
      };

      return {
        ...currPresentation,
        slides: currPresentation.slides.map((s) =>
          s.id === activeSlide.id ? updatedSlide : s
        ),
      };
    });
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