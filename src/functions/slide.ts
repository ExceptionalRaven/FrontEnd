import type { Slide } from '../types/slide.js';
import type { Presentation } from '../types/presentation.js';
import { generateId } from './id.js';

function addSlide(presentation: Presentation, slideName: string = 'Новый слайд'): Presentation {
  const newSlide: Slide = {
    id: generateId(),
    name: slideName,
    background: { type: 'none' },
    objects: [],
  };

  return {
    ...presentation,
    slides: [...presentation.slides, newSlide],
    activeSlideId: newSlide.id,
  };
}

function removeSlides(presentation: Presentation, slideIds: string[]): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.filter(slide => !slideIds.includes(slide.id)),
  };
}

function moveSlide(presentation: Presentation, slideId: string, newIndex: number): Presentation {
  const slides = [...presentation.slides];
  const currentIndex = slides.findIndex(s => s.id === slideId);
  if (currentIndex === -1) return presentation;

  const [movedSlide] = slides.splice(currentIndex, 1);
  const targetIndex = Math.max(0, Math.min(newIndex - 1, slides.length));

  slides.splice(targetIndex, 0, movedSlide);

  return {
    ...presentation,
    slides,
  };
}

function setActiveSlide(presentation: Presentation, slideId: string): Presentation {
  return {
    ...presentation,
    activeSlideId: slideId,
  };
}

function duplicateSlide(presentation: Presentation, slideId: string): Presentation {
  const targetIndex = presentation.slides.findIndex(s => s.id === slideId);
  if (targetIndex === -1) return presentation;

  const targetSlide = presentation.slides[targetIndex];
  const duplicatedSlide: Slide = {
    ...targetSlide,
    id: generateId(),
    name: `Копия ${targetSlide.name}`,
    objects: targetSlide.objects.map(obj => ({ ...obj, id: generateId() })),
  };

  const slides = [...presentation.slides];
  slides.splice(targetIndex + 1, 0, duplicatedSlide);

  return {
    ...presentation,
    slides,
  };
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
  return {
    ...slide,
    background: { type: 'color', value: color },
  };
}

function setSlideBackgroundImage(slide: Slide, imageUrl: string): Slide {
  return {
    ...slide,
    background: { type: 'image', url: imageUrl },
  };
}

function setSlideBackgroundGradient(
  slide: Slide,
  colors: string[],
  angle?: number,
  kind: 'linear' | 'radial' = 'linear'
): Slide {
  return {
    ...slide,
    background: {
      type: 'gradient',
      colors,
      ...(angle !== undefined ? { angle } : {}),
      kind,
    } as Slide['background'],
  };
}

function clearSlideBackground(slide: Slide): Slide {
  return {
    ...slide,
    background: { type: 'none' },
  };
}

function updateActiveSlideBackground(
  presentation: Presentation,
  updater: (slide: Slide) => Slide
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((s) =>
      s.id === presentation.activeSlideId ? updater(s) : s
    ),
  };
}

export {
  addSlide,
  removeSlides,
  moveSlide,
  setActiveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  updateActiveSlideBackground,
};