'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { serviceModels } from '../data/models';
import { ModelLightbox } from './ModelLightbox';

export function ModelShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.16 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function updateActiveCard(event: React.UIEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    const gallery = rail.firstElementChild;
    if (!gallery) return;
    const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(gallery.children).forEach((child, index) => {
      const card = child as HTMLElement;
      const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex(closestIndex);
  }

  function scrollToCard(index: number) {
    const rail = railRef.current;
    const card = rail?.firstElementChild?.children[index] as HTMLElement | undefined;
    if (!rail || !card) return;
    const left = rail.scrollLeft + card.getBoundingClientRect().left - rail.getBoundingClientRect().left - rail.clientWidth * 0.05;
    rail.scrollTo({
      left,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  return (
    <section
      className="modelShowcase"
      ref={sectionRef}
      data-revealed={revealed}
      aria-labelledby="model-showcase-title"
    >
      <div className="wrap modelShowcaseHead">
        <span className="label"><b /> VISUAL COLLECTION <i>/</i> 01</span>
        <h2 id="model-showcase-title">The Faces of<br /><em>Imagination.</em></h2>
        <p>
          Explore a curated collection of model portraits where beauty, expression and visual direction
          come together to inspire distinctive brand storytelling.
        </p>
      </div>

      <div className="modelGalleryScroller" ref={railRef} onScroll={updateActiveCard}>
        <div className="modelGallery">
          {serviceModels.map((model, index) => (
            <article className={`modelCard modelCard-${index + 1}`} key={model.id}>
              <button
                className="modelFrame"
                onClick={() => setActiveModelId(model.id)}
                aria-label={`View ${model.title} full screen`}
              >
                <Image
                  src={model.src}
                  alt={model.alt}
                  fill
                  sizes="(max-width: 740px) 85vw, (max-width: 1100px) 30vw, 28vw"
                  loading="lazy"
                  style={{ objectFit: model.imageFit, objectPosition: model.objectPosition }}
                />
                <span className="modelFrameIndex">{model.id} / 06</span>
                <span className="modelFrameArrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
                </span>
                <span className="modelFrameLight" aria-hidden="true" />
              </button>
              <div className="modelCaption">
                <div>
                  <small>{model.category}</small>
                  <h3>{model.title}</h3>
                </div>
                <span>{model.id} <i>/</i> 06</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="wrap modelGalleryControls">
        <span className="modelGalleryCount">{String(activeIndex + 1).padStart(2, '0')} <i>/</i> 03</span>
        <div className="modelGalleryDots" aria-label="Choose a portrait">
          {serviceModels.map((model, index) => (
            <button
              key={model.id}
              className={index === activeIndex ? 'is-active' : ''}
              onClick={() => scrollToCard(index)}
              aria-label={`Show portrait ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
            />
          ))}
        </div>
        <a className="modelShowcaseLink" href="#service-list">Explore Creative Services <span>↗</span></a>
      </div>

      <ModelLightbox activeModelId={activeModelId} onSelect={(id) => setActiveModelId(id || null)} />
    </section>
  );
}
