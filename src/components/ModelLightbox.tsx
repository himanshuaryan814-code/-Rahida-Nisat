'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { models } from '../data/models';

type ModelLightboxProps = {
  activeModelId: string | null;
  onSelect: (id: string) => void;
};

export function ModelLightbox({ activeModelId, onSelect }: ModelLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef(0);
  const closeTimer = useRef<number | undefined>(undefined);
  const closeRequested = useRef(false);
  const [closing, setClosing] = useState(false);
  const activeIndex = activeModelId ? models.findIndex((model) => model.id === activeModelId) : -1;
  const model = models[activeIndex];
  const isOpen = Boolean(model);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    closeRequested.current = false;
    setClosing(false);
    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousScrollBehavior = root.style.scrollBehavior;
    const previousStyles = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    };

    if (!dialog.open) dialog.showModal();
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;

    return () => {
      if (dialog.open) dialog.close();
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.width = previousStyles.width;
      body.style.overflow = previousStyles.overflow;
      body.style.paddingRight = previousStyles.paddingRight;
      opener?.focus({ preventScroll: true });
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, [isOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function move(direction: number) {
    const nextIndex = (activeIndex + direction + models.length) % models.length;
    onSelect(models[nextIndex].id);
  }

  function requestClose() {
    if (closeRequested.current) return;
    closeRequested.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => onSelect(''), 220);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      requestClose();
    }
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 55) move(distance < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialogRef}
      className="modelLightbox"
      data-closing={closing}
      aria-label="Model portrait viewer"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      {model && (
        <div
          className="modelLightboxPanel"
          onTouchStart={(event) => {
            touchStart.current = event.changedTouches[0].clientX;
          }}
          onTouchEnd={handleTouchEnd}
        >
          <div className="modelLightboxTop">
            <span className="modelLightboxCount">{model.id} / 06</span>
            <button className="modelLightboxClose" autoFocus onClick={requestClose} aria-label="Close portrait viewer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div className="modelLightboxStage">
            <button className="modelLightboxArrow modelLightboxPrev" onClick={() => move(-1)} aria-label="Previous portrait">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
            </button>
            <Image
              key={model.id}
              className="modelLightboxImage"
              src={model.src}
              alt={model.alt}
              width={model.width}
              height={model.height}
              sizes="(max-width: 740px) 92vw, 78vw"
              style={{ objectFit: 'contain' }}
              priority
            />
            <button className="modelLightboxArrow modelLightboxNext" onClick={() => move(1)} aria-label="Next portrait">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
            </button>
          </div>
          <div className="modelLightboxCaption" aria-live="polite">
            <div>
              <small>{model.category}</small>
              <h2>{model.title}</h2>
            </div>
            <span>{String(activeIndex + 1).padStart(2, '0')} <i>/</i> 06</span>
          </div>
        </div>
      )}
    </dialog>
  );
}
