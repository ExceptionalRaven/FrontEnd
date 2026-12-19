import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { setPreviewMode } from '../store/slices/presentationSlice.js';
import { getPresentation, getIsPreviewMode } from '../store/slices/selectors.js';
import { useAppDispatch } from '../store/hooks.js';
import { useHistoryUI } from '../hooks/useHistoryUI.js';
import { Toolbar } from './Toolbar.js';
import { SlideList } from './SlideList.js';
import { Workspace } from './Workspace.js';
import { PreviewOverlay } from './PreviewOverlay.js';
import styles from './App.module.css';

function App() {
  const presentation = useSelector(getPresentation);
  const isPreviewMode = useSelector(getIsPreviewMode);
  const dispatch = useAppDispatch();
  const { onUndo, onRedo } = useHistoryUI();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (isEditingField) return;

      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          onUndo();
        } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
          e.preventDefault();
          onRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);

  if (!presentation) {
    return <div>Загрузка...</div>;
  }

  if (isPreviewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => dispatch(setPreviewMode(false))}
      />
    );
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar presentation={presentation} />
      <div className={styles.mainArea}>
        <SlideList presentation={presentation} />
        <Workspace presentation={presentation} />
      </div>
    </div>
  );
}

export { App };