import { useState, useEffect, useCallback, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { Presentation } from '../types/presentation.js';
import { SlidePreview } from '../components/SlidePreview.js';

const SLIDE_WIDTH = 800;
const SLIDE_HEIGHT = 450;

function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll('img'));
  return Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    })
  ).then(() => undefined);
}

function usePdfExport() {
  const [isExporting, setIsExporting] = useState(false);
  const isMountedRef = useRef(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (containerRef.current) {
        containerRef.current.remove();
        containerRef.current = null;
      }
    };
  }, []);

  const exportToPdf = useCallback(async (presentation: Presentation) => {
    if (presentation.slides.length === 0) return;

    setIsExporting(true);

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = `${SLIDE_WIDTH}px`;
    container.style.height = `${SLIDE_HEIGHT}px`;
    container.style.pointerEvents = 'none';
    container.style.overflow = 'hidden';
    document.body.appendChild(container);
    containerRef.current = container;

    const root = createRoot(container);

    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [SLIDE_WIDTH, SLIDE_HEIGHT],
        hotfixes: ['px_scaling'],
      });

      for (let i = 0; i < presentation.slides.length; i++) {
        if (!isMountedRef.current) break;

        if (i > 0) {
          pdf.addPage([SLIDE_WIDTH, SLIDE_HEIGHT], 'landscape');
        }

        const slide = presentation.slides[i];

        root.render(
          createElement(SlidePreview, {
            slide,
            width: SLIDE_WIDTH,
            height: SLIDE_HEIGHT,
          })
        );

        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await waitForImages(container);

        const canvas = await html2canvas(container, {
          width: SLIDE_WIDTH,
          height: SLIDE_HEIGHT,
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });

        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, SLIDE_WIDTH, SLIDE_HEIGHT);
      }

      const fileName = presentation.name.trim() || 'presentation';
      pdf.save(`${fileName}.pdf`);
    } catch (error) {
      console.error('Ошибка при экспорте в PDF:', error);
    } finally {
      root.unmount();
      container.remove();
      containerRef.current = null;
      if (isMountedRef.current) {
        setIsExporting(false);
      }
    }
  }, []);

  return { exportToPdf, isExporting };
}

export { usePdfExport };