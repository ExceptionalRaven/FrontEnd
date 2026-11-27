import { useRef } from 'react';
import type { SlideObject } from '../types/objects.js';
import type { Slide } from '../types/slide.js';
import { useObjectSelection } from '../hooks/useObjectSelection.js';
import { useObjectDrag } from '../hooks/useObjectDrag.js';
import { useObjectResize } from '../hooks/useObjectResize.js';
import styles from './InteractiveCanvas.module.css';

type InteractiveCanvasProps = {
  currentSlideId: string;
  objects: SlideObject[];
  background: Slide['background'];
  selectedObjectIds: string[];
  onSelectionChange: React.Dispatch<React.SetStateAction<string[]>>;
};

const getBackgroundStyle = (background: Slide['background']): React.CSSProperties => {
  if (background.type === 'color') {
    return { backgroundColor: background.value };
  }
  if (background.type === 'image') {
    return {
      backgroundImage: `url(${background.url})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  return { backgroundColor: '#ffffff' };
};

const InteractiveCanvas = ({
  currentSlideId,
  objects,
  background,
  selectedObjectIds,
  onSelectionChange,
}: InteractiveCanvasProps) => {
  const slideRef = useRef<HTMLDivElement>(null);

  const {
    wasDraggedRef,
    startedOnObjectRef,
    handleObjectClick,
    handleBackgroundClick,
  } = useObjectSelection({ selectedObjectIds, onSelectionChange });

  const { isDragging, handleObjectMouseDown } = useObjectDrag({
    currentSlideId,
    objects,
    selectedObjectIds,
    onSelectionChange,
    slideRef,
    wasDraggedRef,
    startedOnObjectRef,
  });

  const { handleResizeMouseDown } = useObjectResize({
    currentSlideId,
    wasDraggedRef,
  });

  return (
    <div
      ref={slideRef}
      className={styles.slideWorkspace}
      onClick={handleBackgroundClick}
      style={getBackgroundStyle(background)}
    >
      {objects.map((obj) => {
        const isSelected = selectedObjectIds.includes(obj.id);
        const objectClassNames = [
          styles.slideObject,
          isDragging && isSelected ? styles.slideObjectDragging : '',
          isSelected ? styles.slideObjectSelected : '',
          isSelected && obj.type === 'text' ? styles.textObjectSelected : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div
            key={obj.id}
            className={objectClassNames}
            onMouseDown={(e) => handleObjectMouseDown(e, obj.id)}
            onClick={(e) => handleObjectClick(e, obj.id)}
            style={{
              top: `${obj.position.y}px`,
              left: `${obj.position.x}px`,
              width: `${obj.size.width}px`,
              height: `${obj.size.height}px`,
            }}
          >
            {obj.type === 'text' && (
              <span
                className={styles.textContent}
                style={{
                  fontFamily: obj.fontFamily,
                  fontSize: `${obj.fontSize}px`,
                  color: obj.fontColor,
                }}
              >
                {obj.content}
              </span>
            )}

            {obj.type === 'image' && (
              <img src={obj.url} alt="Слайд" className={styles.imageContent} />
            )}

            {isSelected && (
              <div
                className={styles.resizeHandle}
                onMouseDown={(e) => handleResizeMouseDown(e, obj)}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export { InteractiveCanvas };