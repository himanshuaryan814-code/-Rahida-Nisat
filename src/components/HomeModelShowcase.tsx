'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, TouchEvent, TransitionEvent } from 'react';
import { models } from '../data/models';
import { ModelLightbox } from './ModelLightbox';

const slides = [
  { model: models[4], key: 'before-05', isClone: true },
  { model: models[5], key: 'before-06', isClone: true },
  ...models.map((model) => ({ model, key: `model-${model.id}`, isClone: false })),
  { model: models[0], key: 'after-01', isClone: true },
  { model: models[1], key: 'after-02', isClone: true },
  { model: models[2], key: 'after-03', isClone: true },
];

const description =
  'A curated collection of captivating faces, distinctive expressions and timeless beauty, exploring the creative possibilities of modern visual storytelling.';

export function HomeModelShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const ignoreClick = useRef(false);
  const touchTimer = useRef<number | undefined>(undefined);
  const [position, setPosition] = useState(1);
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [inView, setInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [motionRequested, setMotionRequested] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [progressCycle, setProgressCycle] = useState(0);

  const activeIndex = (position + models.length - 1) % models.length;
  const activeModel = models[activeIndex];
  const isPaused =
    !inView ||
    !pageVisible ||
    isHovered ||
    manuallyPaused ||
    activeModelId !== null ||
    (prefersReducedMotion && !motionRequested);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setRevealed(true);
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState === 'visible');
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setPrefersReducedMotion(preference.matches);
      if (preference.matches) {
        setMotionRequested(false);
        setIsMoving(false);
        setTransitionEnabled(false);
        setPosition((current) => (current === 0 ? 6 : current === 7 ? 1 : current));
      }
    };
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (transitionEnabled) return;
    trackRef.current?.getBoundingClientRect();
    setTransitionEnabled(true);
    setIsMoving(false);
  }, [transitionEnabled]);

  useEffect(() => {
    if (position !== 0 && position !== 7) return;
    const boundary = position;
    const timer = window.setTimeout(() => {
      setTransitionEnabled(false);
      setPosition(boundary === 0 ? 6 : 1);
      setIsMoving(false);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [position]);

  useEffect(() => {
    if (isPaused) return;
    setProgressCycle((cycle) => cycle + 1);
    const timer = window.setTimeout(() => {
      setIsMoving(true);
      setPosition((current) => Math.min(current + 1, 7));
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [isPaused, position]);

  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  function chooseModel(index: number) {
    setManuallyPaused(true);
    if (index === activeIndex) return;

    const forward = (index - activeIndex + models.length) % models.length;
    let distance = forward <= 3 ? forward : forward - models.length;
    let nextPosition = position + distance;
    if (nextPosition < 0 || nextPosition > 7) {
      distance = distance < 0 ? forward : forward - models.length;
      nextPosition = position + distance;
    }
    if (nextPosition < 0 || nextPosition > 7) return;

    if (prefersReducedMotion) {
      setTransitionEnabled(false);
      setPosition(index + 1);
      setIsMoving(false);
      return;
    }
    setIsMoving(true);
    setPosition(nextPosition);
  }

  function move(direction: number) {
    chooseModel((activeIndex + direction + models.length) % models.length);
  }

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    if (position === 0 || position === 7) {
      setTransitionEnabled(false);
      setPosition(position === 0 ? 6 : 1);
    }
    setIsMoving(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (activeModelId !== null) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const distanceX = event.changedTouches[0].clientX - start.x;
    const distanceY = event.changedTouches[0].clientY - start.y;
    if (Math.abs(distanceX) <= 55 || Math.abs(distanceX) <= Math.abs(distanceY)) return;
    ignoreClick.current = true;
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => {
      ignoreClick.current = false;
    }, 450);
    move(distanceX < 0 ? 1 : -1);
  }

  function openModel(modelId: string) {
    if (ignoreClick.current) {
      ignoreClick.current = false;
      return;
    }
    setManuallyPaused(true);
    setActiveModelId(modelId);
  }

  function toggleAutoplay() {
    if (isPaused) {
      setManuallyPaused(false);
      if (prefersReducedMotion) setMotionRequested(true);
    } else {
      setManuallyPaused(true);
    }
  }

  const trackStyle = {
    '--home-model-desktop-shift': `-${(position * 100) / 9}%`,
    '--home-model-mobile-shift': `calc(-${((position + 1) * 100) / 9}% + 0.9259%)`,
    transition: transitionEnabled ? undefined : 'none',
  } as CSSProperties;

  return (
    <section
      className="homeModelShowcase"
      ref={sectionRef}
      data-revealed={revealed}
      aria-labelledby="home-model-showcase-title"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setIsHovered(false);
      }}
    >
      <div className="wrap homeModelShowcaseHead">
        <div className="heading">
          <span className="label"><b /> VISUAL PORTFOLIO</span>
          <h2 id="home-model-showcase-title">Our Models.<br /><em>Endless Possibilities.</em></h2>
          <p>{description}</p>
        </div>
      </div>

      <div
        className="homeModelViewport"
        role="group"
        aria-label="Model photography carousel"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={(event) => {
          touchStart.current = {
            x: event.changedTouches[0].clientX,
            y: event.changedTouches[0].clientY,
          };
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >
        <div
          className="homeModelTrack"
          ref={trackRef}
          style={trackStyle}
          onTransitionEnd={handleTransitionEnd}
        >
          {slides.map((slide, slideIndex) => {
            const relativeIndex = slideIndex - (position + 1);
            const isVisible = Math.abs(relativeIndex) <= 1;
            const isCenter = relativeIndex === 0;
            const isHidden = !isVisible || (slide.isClone && !isCenter);
            const positionClass = isCenter
              ? 'is-center'
              : relativeIndex === -1
                ? 'is-left'
                : relativeIndex === 1
                  ? 'is-right'
                  : 'is-outside';

            return (
              <div className="homeModelSlide" key={slide.key}>
                <article
                  className={`homeModelCard ${positionClass}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${slide.model.id} of 06: ${slide.model.title}`}
                  aria-hidden={isHidden || undefined}
                >
                  <button
                    className="homeModelFrame"
                    onClick={() => openModel(slide.model.id)}
                    aria-label={`View ${slide.model.title} full screen`}
                    tabIndex={isHidden ? -1 : 0}
                  >
                    <Image
                      src={slide.model.src}
                      alt={slide.model.alt}
                      fill
                      sizes="(max-width: 740px) 84vw, (max-width: 1100px) 30vw, 25vw"
                      loading={isVisible ? 'eager' : 'lazy'}
                      style={{
                        objectFit: slide.model.imageFit,
                        objectPosition: slide.model.objectPosition,
                      }}
                    />
                    <span className="homeModelFrameIndex">{slide.model.id} / 06</span>
                    <span className="homeModelFrameArrow" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
                    </span>
                  </button>
                  <div className="homeModelCaption">
                    <div>
                      <small>{slide.model.category}</small>
                      <h3>{slide.model.title}</h3>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      <div className="homeModelControls" aria-label="Model gallery controls">
        <div className="homeModelTransport">
          <button
            className="homeModelControl"
            onClick={() => move(-1)}
            disabled={isMoving}
            aria-label="Previous model"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <span className="homeModelCount" aria-live="polite">
            {activeModel.id} <i>/</i> 06
          </span>
          <button
            className="homeModelControl"
            onClick={() => move(1)}
            disabled={isMoving}
            aria-label="Next model"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>

        <div className="homeModelDots" role="group" aria-label="Choose a model portrait">
          {models.map((model, index) => (
            <button
              className={index === activeIndex ? 'is-active' : ''}
              key={model.id}
              onClick={() => chooseModel(index)}
              disabled={isMoving}
              aria-label={`Show ${model.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
            />
          ))}
        </div>

        <div className="homeModelProgressControls">
          <div className="homeModelProgress" aria-hidden="true">
            <span key={progressCycle} className={isPaused ? 'is-paused' : ''} />
          </div>
          <button
            className="homeModelControl homeModelPause"
            onClick={toggleAutoplay}
            aria-label={isPaused ? 'Resume automatic slideshow' : 'Pause automatic slideshow'}
            aria-pressed={manuallyPaused}
          >
            {isPaused
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14" /></svg>}
          </button>
        </div>
      </div>

      <ModelLightbox
        activeModelId={activeModelId}
        onSelect={(id) => setActiveModelId(id || null)}
      />
    </section>
  );
}
