import type { Slide } from '../types/slide.js';
import type { TextObject, ImageObject, ObjectMoveUpdate, ObjectResizeUpdate, TextStyleUpdate, Position, Size } from '../types/objects.js';
import { generateId } from './id.js';
import type { Presentation } from '../types/presentation.js';

function removeObjectFromPresentation(
  presentation: Presentation,
  objectId: string
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === presentation.activeSlideId
        ? removeObject(slide, objectId)
        : slide
    ),
  };
}

function addTextObject( slide: Slide, content: string, x: number, y: number, width: number, height: number, fontFamily: string, fontSize: number, fontColor: string): Slide {
  const newObject: 
  TextObject = {
    id: generateId(),
    type: 'text',
    content,
    position: { x, y },
    size: { width, height },
    fontFamily,
    fontSize,
    fontColor,
  };

  return {
    ...slide,
    objects: [...(slide.objects || []), newObject],
  };
}

function addImageObject(slide: Slide, imageUrl: string, x: number, y: number, width: number, height: number): Slide {
  const newObject: 
  ImageObject = {
    id: generateId(),
    type: 'image',
    position: { x, y },
    size: { width, height },
    url: imageUrl,
  };

  return {
    ...slide,
    objects: [...slide.objects, newObject],
  };
}

function removeObject(slide: Slide, objectId: string): Slide {
  return {
    ...slide,
    objects: slide.objects.filter(obj => obj.id !== objectId),
  };
}

function moveObject(slide: Slide, objectId: string, newX: number, newY: number): Slide {
  return {
    ...slide,
    objects: slide.objects.map(obj => {
      if (obj.id !== objectId) return obj;
      return {
        ...obj,
        position: { x: newX, y: newY },
      };
    }),
  };
}

function resizeObject(slide: Slide, objectId: string, newWidth: number, newHeight: number): Slide {
  return {
    ...slide,
    objects: slide.objects.map(obj => {
      if (obj.id !== objectId) return obj;
      return {
        ...obj,
        size: { width: newWidth, height: newHeight },
      };
    }),
  };
}

function updateTextObjectStyle( slide: Slide, objectId: string, fontFamily: string, fontSize: number, fontColor: string): Slide {
  return {
    ...slide,
    objects: slide.objects.map(obj => {
      if (obj.id !== objectId || obj.type !== 'text') {
        return obj;
      }
      return {
        ...obj,
        fontFamily,
        fontSize,
        fontColor,
      };
    }),
  };
}

function moveObjectsOnPresentation(
  presentation: Presentation,
  updates: ObjectMoveUpdate[]
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) => {
      if (slide.id !== presentation.activeSlideId) {
        return slide;
      }
      
      return updates.reduce(
        (updatedSlide, { id, position }) =>
          moveObject(updatedSlide, id, position.x, position.y),
        slide
      );
    }),
  };
}

function resizeObjectOnPresentation(
  presentation: Presentation,
  { id, size }: ObjectResizeUpdate
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) => {
      if (slide.id !== presentation.activeSlideId) {
        return slide;
      }
      return resizeObject(slide, id, size.width, size.height);
    }),
  };
}

function updateTextObjectStyleOnPresentation(
  presentation: Presentation,
  { id, fontFamily, fontSize, fontColor }: TextStyleUpdate
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) => {
      if (slide.id !== presentation.activeSlideId) {
        return slide;
      }
      return updateTextObjectStyle(slide, id, fontFamily, fontSize, fontColor);
    }),
  };
}

type AddImageParams = {
  url: string;
  position?: Position;
  size?: Size;
}

function addImageObjectOnPresentation(
  presentation: Presentation,
  {  url,
    position = { x: 200, y: 150 },
    size = { width: 300, height: 200 },
  }: AddImageParams): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) => {
      if (slide.id !== presentation.activeSlideId) {return slide}

      return addImageObject(
        slide,
        url,
        position.x,
        position.y,
        size.width,
        size.height
      );
    }),
  };
}


export {
  addTextObject,
  addImageObject,
  removeObject,
  moveObject,
  resizeObject,
  updateTextObjectStyle,
  removeObjectFromPresentation,
  moveObjectsOnPresentation,
  resizeObjectOnPresentation,
  updateTextObjectStyleOnPresentation,
  addImageObjectOnPresentation
};