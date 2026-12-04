import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onSiteReady } from '../../lib/site-ready';

gsap.registerPlugin(ScrollTrigger);

interface GalleryProps {
  imgData: { src: string }[];
  setImgI: (i: number) => void;
  setShowImg: (show: boolean) => void;
}

export default function Gallery({ imgData, setImgI, setShowImg }: GalleryProps) {
  const [numCol, setNumCol] = useState(2);
  const containerRef = useRef<HTMLDivElement>(null);
  const animated = useRef(false);
  const [ready, setReady] = useState(false);

  // Start revealing once the site loading screen has lifted
  useEffect(() => {
    onSiteReady(() => setReady(true));
  }, []);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth > 1280) setNumCol(4);
      else if (window.innerWidth > 1024) setNumCol(3);
      else setNumCol(2);
    }
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Reveal items on scroll — runs once, after the loading screen has lifted
  useEffect(() => {
    if (!ready || animated.current) return;
    animated.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setTimeout(() => {
      const items = containerRef.current?.querySelectorAll('.gallery-item');
      if (!items || items.length === 0) return;

      // Wipe each photo up from the bottom through a clip-path mask, staggered per batch
      if (prefersReduced) {
        gsap.set(items, { clipPath: 'inset(0% 0 0 0)' });
      } else {
        ScrollTrigger.batch(Array.from(items), {
          start: 'top 92%',
          once: true,
          onEnter: (batch) => {
            const reveal = (els: Element[]) =>
              gsap.to(els, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'power2.inOut', stagger: 0.12 });
            // Don't wipe in a photo that hasn't loaded yet (it would reveal an empty box)
            const loadedNow: Element[] = [];
            batch.forEach((el) => {
              const img = el.querySelector('img');
              if (!img || img.complete) loadedNow.push(el);
              else img.addEventListener('load', () => reveal([el]), { once: true });
            });
            if (loadedNow.length) reveal(loadedNow);
          },
        });
      }
      ScrollTrigger.refresh();
    }, 400);
  }, [ready]);

  const openImage = (i: number) => {
    setImgI(i);
    setShowImg(true);
    document.body.style.overflow = 'hidden';
  };

  return (
    <div className="relative">
      <div className="px-[5%] md:px-[12%] mb-8">
        <p className="font-anonymous-pro text-[11px] text-warm-gray/50 tracking-[0.15em]">
          {imgData.length} photographs
        </p>
      </div>

      <div
        ref={containerRef}
        style={{ columnCount: numCol, columnGap: '16px' }}
        className="w-full px-[5%] md:px-[12%]"
      >
        {imgData.map((pic, i) => (
          <button
            key={i}
            type="button"
            className="gallery-item group cursor-pointer overflow-hidden mb-4 break-inside-avoid block w-full text-left relative"
            onClick={() => openImage(i)}
            aria-label={`View portfolio image ${i + 1}`}
            style={{ clipPath: 'inset(100% 0 0 0)' }}
          >
            <div className="overflow-hidden">
              <div className="relative h-auto">
                <img
                  height={500}
                  width={500}
                  src={pic.src}
                  loading="eager"
                  decoding="async"
                  alt=""
                  className="w-full transition-transform duration-[2500ms] ease-out group-hover:scale-[1.04]"
                  style={{ filter: 'grayscale(0.2)' }}
                />
                <div className="absolute inset-0 flex items-end p-4 pointer-events-none">
                  <span className="font-anonymous-pro text-[10px] text-white/0 group-hover:text-white transition-colors duration-500 tracking-[0.1em] [text-shadow:0_0_6px_rgba(0,0,0,0.6)]">
                    {String(i + 1).padStart(2, '0')} / {String(imgData.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
