import type { Presentation } from '../types/presentation.js';
import { useAppDispatch } from '../store/hooks.js';
import { setTitle, addSlide, setPreviewMode } from '../store/slices/presentationSlice.js';
import { useHistoryUI } from '../hooks/useHistoryUI.js';
import { usePdfExport } from '../hooks/usePdfExport.js';
import { Button } from './Button.js';
import { TextInput } from './TextInput.js';
import styles from './Toolbar.module.css';

type ToolbarProps = {
  presentation: Presentation;
};

function Toolbar({ presentation }: ToolbarProps) {
  const dispatch = useAppDispatch();
  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();
  const { exportToPdf, isExporting } = usePdfExport();

  return (
    <div className={styles.toolbarContainer}>
      <div className={styles.titleSection}>
        <label className={styles.label}>Название:</label>
        <TextInput
          value={presentation.name}
          onChange={(newName) => dispatch(setTitle(newName))}
        />
      </div>

      <div className={styles.actionsGroup}>
        <Button
          text="+ Новый слайд"
          onClick={() => dispatch(addSlide(undefined))}
        />
      </div>

      <Button
        text="▶ Запустить превью"
        onClick={() => dispatch(setPreviewMode(true))}
      />
      <Button
        text="< Отменить"
        onClick={onUndo}
        disabled={!canUndo}
      />
      <Button
        text="> Повторить"
        onClick={onRedo}
        disabled={!canRedo}
      />
      <Button
        text={isExporting ? 'Экспорт...' : 'Экспорт PDF'}
        onClick={() => exportToPdf(presentation)}
        disabled={isExporting || presentation.slides.length === 0}
      />
    </div>
  );
}

export { Toolbar };