'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { aboutModels } from '../data/models';
import { ModelLightbox } from './ModelLightbox';

export function EditorialPortraits() {
  const sectionRef = useRef<HTMLElement>(null);
  const touchStart = useRef(0);
  const ignoreClick = useRef(false);
  const touchTimer = useRef<number | undefined>(undefined);
  const [featuredId, setFeaturedId] = useState('06');
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const featuredIndex = aboutModels.findIndex((model) => model.id === featuredId);
  const featured = aboutModels[featuredIndex];
  const secondaryModels = aboutModels.filter((model) => model.id !== featured.id);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  function move(direction: number) {
    const nextIndex = (featuredIndex + direction + aboutModels.length) % aboutModels.length;
    setFeaturedId(aboutModels[nextIndex].id);
  }

  function finishTouch(event: React.TouchEvent<HTMLButtonElement>) {
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) <= 55) return;
    ignoreClick.current = true;
    touchTimer.current = window.setTimeout(() => {
      ignoreClick.current = false;
    }, 450);
    move(distance < 0 ? 1 : -1);
  }

  return (
    <section
      className="editorialPortraits"
      ref={sectionRef}
      data-revealed={revealed}
      aria-labelledby="editorial-portraits-title"
    >
      <div className="wrap editorialPortraitsLayout">
        <div className="editorialPortraitsCopy">
          <span className="label"><b /> VISUAL COLLECTION <i>/</i> 02</span>
          <h2 id="editorial-portraits-title">Beyond Human<br /><em>Imagination.</em></h2>
          <p>
            A closer look at beauty, character and expression through the lens of contemporary visual
            storytelling. Each portrait explores a different mood, aesthetic and creative possibility.
          </p>
        </div>

        <div className="editorialPortraitsVisual">
          <div className="editorialCollage">
            <button
              className="featuredPortrait"
              style={{ aspectRatio: `${featured.width} / ${featured.height}` }}
              onClick={() => {
                if (ignoreClick.current) {
                  ignoreClick.current = false;
                  return;
                }
                setActiveModelId(featured.id);
              }}
              onTouchStart={(event) => {
                touchStart.current = event.changedTouches[0].clientX;
              }}
              onTouchEnd={finishTouch}
              aria-label={`View ${featured.title} full screen`}
            >
              <Image
                key={featured.id}
                src={featured.src}
                alt={featured.alt}
                fill
                sizes="(max-width: 740px) 90vw, (max-width: 1100px) 52vw, 36vw"
                loading="lazy"
                style={{ objectFit: featured.imageFit, objectPosition: featured.objectPosition }}
              />
              <span className="featuredPortraitIndex">{featured.id} / 06</span>
              <span className="featuredPortraitHint">View portrait <i>↗</i></span>
            </button>

            <div className="editorialPortraitsThumbs">
              {secondaryModels.map((model) => (
                <article className="editorialPortraitThumb" key={model.id}>
                  <button
                    className="editorialPortraitThumbImage"
                    onClick={() => setActiveModelId(model.id)}
                    aria-label={`View ${model.title} full screen`}
                  >
                    <Image
                      src={model.src}
                      alt={model.alt}
                      fill
                      sizes="(max-width: 740px) 38vw, 18vw"
                      loading="lazy"
                      style={{ objectFit: model.imageFit, objectPosition: model.objectPosition }}
                    />
                    <span>{model.id} / 06</span>
                  </button>
                  <div className="editorialPortraitThumbMeta">
                    <small>{model.category}</small>
                    <button onClick={() => setFeaturedId(model.id)} aria-label={`Feature ${model.title}`}>
                      Feature <span>↗</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="editorialPortraitsMeta" aria-live="polite">
            <div>
              <small>{featured.category}</small>
              <h3 key={featured.id}>{featured.title}</h3>
            </div>
            <div className="editorialPortraitsControls">
              <span>{featured.id} <i>/</i> 06</span>
              <button className="editorialArrow" onClick={() => move(-1)} aria-label="Previous portrait">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
              </button>
              <button className="editorialArrow" onClick={() => move(1)} aria-label="Next portrait">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>

        <div className="editorialPortraitsEnd">
          <blockquote>“Every face has a story.<br />Every frame has a purpose.”</blockquote>
          <a className="btn primary" href="/contact/">
            Let&apos;s Create Together <span>↗</span>
          </a>
        </div>
      </div>

      <ModelLightbox activeModelId={activeModelId} onSelect={(id) => setActiveModelId(id || null)} />
    </section>
  );
}
