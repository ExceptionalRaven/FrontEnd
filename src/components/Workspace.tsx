import { useState, useEffect, useMemo } from 'react';
import type { Presentation } from '../types/presentation.js';
import { SlideProperties } from './SlideProperties.js';
import { InteractiveCanvas } from './InteractiveCanvas.js';
import { TextStylePanel } from './TextStylePanel.js';
import styles from './Workspace.module.css';

type WorkspaceProps = {
  presentation: Presentation;
};

function Workspace({ presentation }: WorkspaceProps) {
  const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);

  const activeSlide =
    presentation.slides.find((slide) => slide.id === presentation.activeSlideId) ||
    presentation.slides[0];

  useEffect(() => {
    setSelectedObjectIds([]);
  }, [activeSlide?.id]);

  if (!activeSlide) {
    return (
      <main className={styles.emptyState}>
        Слайд не выбран или отсутствует
      </main>
    );
  }

  const slideObjects = activeSlide.objects || [];
  const selectedObject = useMemo(
  () =>
    selectedObjectIds.length === 1
      ? slideObjects.find((obj) => obj.id === selectedObjectIds[0])
      : undefined,
  [slideObjects, selectedObjectIds]
);

  return (
  <main className={styles.workspaceContainer}>
    <SlideProperties
      slide={activeSlide}
      presentation={presentation}
      hasSelectedObject={selectedObjectIds.length > 0}
    />
    <div className={styles.previewWrapper}>
      <div className={styles.editorColumn}>
        <div className={styles.toolbarSlot}>
          {selectedObject?.type === 'text' && (
            <TextStylePanel textObject={selectedObject} />
          )}
        </div>
        <InteractiveCanvas
          currentSlideId={activeSlide.id}
          objects={slideObjects}
          background={activeSlide.background}
          selectedObjectIds={selectedObjectIds}
          onSelectionChange={setSelectedObjectIds}
        />
      </div>
    </div>
  </main>
);
}

export { Workspace };