import type { TextObject } from '../types/objects.js';
import { useTextStyleEditor, MIN_FONT_SIZE, MAX_FONT_SIZE } from '../hooks/useTextStyleEditor.js';
import styles from './TextStylePanel.module.css';

type TextStylePanelProps = {
  textObject: TextObject;
};

function TextStylePanel({ textObject }: TextStylePanelProps) {
  const {
    fontFamily,
    fontSize,
    fontColor,
    availableFonts,
    handleFontFamilyChange,
    updateFontSize,
    handleFontSizeInput,
    handleColorChange,
  } = useTextStyleEditor(textObject);

  return (
    <div className={styles.panel}>
      <span className={styles.title}>Свойства текста:</span>

      <label className={styles.controlGroup}>
        <span>Шрифт</span>
        <select
          className={styles.select}
          value={fontFamily}
          onChange={handleFontFamilyChange}
        >
          {availableFonts.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.divider} />

      <div className={styles.controlGroup}>
        <span>Размер</span>
        <button
          type="button"
          className={styles.sizeButton}
          onClick={() => updateFontSize(fontSize - 1)}
          disabled={fontSize <= MIN_FONT_SIZE}
        >
          -
        </button>
        <input
          type="number"
          className={styles.sizeInput}
          min={MIN_FONT_SIZE}
          max={MAX_FONT_SIZE}
          value={fontSize}
          onChange={handleFontSizeInput}
        />
        <button
          type="button"
          className={styles.sizeButton}
          onClick={() => updateFontSize(fontSize + 1)}
          disabled={fontSize >= MAX_FONT_SIZE}
        >
          +
        </button>
      </div>

      <div className={styles.divider} />

      <label className={styles.controlGroup}>
        <span>Цвет</span>
        <input
          type="color"
          className={styles.colorInput}
          value={fontColor}
          onChange={handleColorChange}
        />
      </label>
    </div>
  );
}

export { TextStylePanel };