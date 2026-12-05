import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onSiteReady } from '../../lib/site-ready';

gsap.registerPlugin(ScrollTrigger);

interface GalleryProps {
  imgData: { src: string }[];
  label?: string;
  setImgI: (i: number) => void;
  setShowImg: (show: boolean) => void;
}

export default function Gallery({ imgData, setImgI, setShowImg, label = 'Photograph' }: GalleryProps) {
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

  // One clip-path wipe on the whole grid (not per photo on scroll), after the loading screen has lifted.
  // Top-down so the part you're looking at appears first, even on a very tall page.
  useEffect(() => {
    if (!ready || animated.current) return;
    animated.current = true;
    const grid = containerRef.current;
    if (!grid) return;
    gsap.to(grid, {
      clipPath: 'inset(0% 0% 0% 0%)',
      // Ease-in: slow start, then it drops and accelerates like a curtain falling
      duration: 1.6,
      ease: 'power3.in',
      onComplete: () => {
        gsap.set(grid, { clearProps: 'clipPath' });
        ScrollTrigger.refresh();
      },
    });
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
        style={{ columnCount: numCol, columnGap: '16px', clipPath: 'inset(0% 0% 100% 0%)' }}
        className="gallery-grid w-full px-[5%] md:px-[12%]"
      >
        {imgData.map((pic, i) => (
          <button
            key={i}
            type="button"
            className="gallery-item group cursor-pointer overflow-hidden mb-4 break-inside-avoid block w-full text-left relative"
            onClick={() => openImage(i)}
            aria-label={`View portfolio image ${i + 1}`}
          >
            <div className="overflow-hidden">
              <div className="relative h-auto">
                <img
                  height={500}
                  width={500}
                  src={pic.src}
                  loading={i < 8 ? 'eager' : 'lazy'}
                  decoding="async"
                  alt={`${label} ${i + 1} by Ryuichi Oshimoto`}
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
