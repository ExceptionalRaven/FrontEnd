import type { Slide } from '../types/slide';
import { SlideObject } from './SlideObject.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = {
  slide: Slide;
  width?: number;
  height?: number;
};

function getBackgroundStyle(background: Slide['background']): React.CSSProperties {
  switch (background.type) {
    case 'none':
      return {
        backgroundColor: '#ffffff',
      };
    case 'color':
      return {
        backgroundColor: background.value,
      };
    case 'image':
      return {
        backgroundImage: `url(${background.url})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    case 'gradient': {
      const angle = background.angle ?? 90;
      const colors =
        background.colors.length > 0 ? background.colors : ['#ffffff', '#000000'];
      const kind = (background as { kind?: 'linear' | 'radial' }).kind ?? 'linear';

      if (kind === 'radial') {
        return {
          background: `radial-gradient(circle, ${colors.join(', ')})`,
        };
      }

      return {
        background: `linear-gradient(${angle}deg, ${colors.join(', ')})`,
      };
    }
  }
}

function SlidePreview({ slide, width = 800, height = 450 }: SlidePreviewProps) {
  const backgroundStyle = getBackgroundStyle(slide.background);

  return (
    <div
      className={styles.previewContainer}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        ...backgroundStyle,
      }}
    >
      {slide.objects.map((obj) => (
        <SlideObject key={obj.id} object={obj} />
      ))}
    </div>
  );
}

export { SlidePreview, getBackgroundStyle };