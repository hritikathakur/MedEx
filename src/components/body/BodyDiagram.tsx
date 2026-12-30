import React, { useState } from 'react';
import type { OrganInfo } from '../../data/bodySystems';

interface BodyDiagramProps {
  organs: OrganInfo[];
  selectedOrganId: string;
  onSelectOrgan: (organId: string) => void;
  systemName: string;
}

/* ── Pixel-accurate interactive SVG hotspot maps for Digestive & Respiratory (864×1152) ── */

interface AtlasHotspot {
  id: string;
  d: string;
  labelX: number;
  labelY: number;
}

const SVG_ATLAS_SYSTEMS: Record<string, { src: string; hotspots: AtlasHotspot[] }> = {
  'Digestive System': {
    src: '/anatomy/digestive.jpg',
    hotspots: [
      {
        id: 'mouth',
        labelX: 432,
        labelY: 196,
        d: 'M378 122 C374 176 382 248 432 260 C482 248 490 176 486 122 C464 114 400 114 378 122 Z',
      },
      {
        id: 'esophagus',
        labelX: 446,
        labelY: 486,
        d: 'M424 416 L450 416 L466 566 L440 568 Z',
      },
      {
        id: 'liver',
        labelX: 372,
        labelY: 590,
        d: 'M268 588 C272 528 345 508 424 522 C472 530 515 538 522 552 C518 576 456 592 406 616 C355 642 308 696 284 684 C264 674 265 628 268 588 Z',
      },
      {
        id: 'stomach',
        labelX: 500,
        labelY: 636,
        d: 'M454 576 C474 552 524 556 548 594 C576 638 564 692 508 708 C456 720 402 708 386 680 C374 656 410 648 436 628 C454 614 446 590 454 576 Z',
      },
      {
        id: 'pancreas-digestive',
        labelX: 482,
        labelY: 716,
        d: 'M384 748 C382 720 422 708 470 704 C518 700 568 666 582 678 C588 694 552 722 514 734 C466 748 410 762 384 748 Z',
      },
      {
        id: 'small-intestine',
        labelX: 440,
        labelY: 868,
        d: 'M348 800 C370 784 498 784 524 804 C548 824 542 938 518 956 C488 972 368 968 344 948 C326 930 330 818 348 800 Z',
      },
      {
        id: 'large-intestine',
        labelX: 300,
        labelY: 840,
        d: 'M270 960 L274 756 C276 722 310 708 354 714 L512 728 C552 720 582 710 590 744 L594 948 C592 982 558 1002 520 1006 L486 998 L484 952 L530 944 L530 784 L336 780 L334 960 C332 986 272 992 270 960 Z',
      },
      {
        id: 'rectum',
        labelX: 444,
        labelY: 1038,
        d: 'M418 986 L468 986 L466 1086 L422 1088 Z',
      },
    ],
  },
  'Respiratory System': {
    src: '/anatomy/respiratory.jpg',
    hotspots: [
      {
        id: 'nasal',
        labelX: 432,
        labelY: 252,
        d: 'M356 268 C354 226 392 184 432 182 C472 184 510 226 508 268 C504 304 468 318 432 308 C396 318 360 304 356 268 Z',
      },
      {
        id: 'trachea',
        labelX: 432,
        labelY: 492,
        d: 'M394 374 L470 374 L468 584 L484 606 L460 622 L432 594 L404 622 L380 606 L396 584 Z',
      },
      {
        id: 'lungs',
        labelX: 318,
        labelY: 690,
        d: 'M376 520 C320 518 258 582 238 698 C222 790 224 854 244 868 C276 878 346 842 396 812 C412 800 412 534 376 520 Z M488 520 C544 518 606 582 626 698 C642 790 640 854 620 868 C588 878 518 842 468 812 C452 800 452 534 488 520 Z',
      },
      {
        id: 'diaphragm',
        labelX: 432,
        labelY: 882,
        d: 'M242 868 C288 830 372 808 432 820 C492 808 576 830 622 868 C628 920 624 966 606 978 C580 960 516 868 432 856 C348 868 284 960 258 978 C240 966 236 920 242 868 Z',
      },
    ],
  },
};

/* ── OpenStax Anatomy & Physiology 2e (CC BY 4.0) Clinical Atlas Plates ── */

interface PinHotspot {
  id: string;
  x: number; // % from left
  y: number; // % from top
}

interface AtlasView {
  key: string;
  label: string;
  src: string;
  attribution: string;
  pins: PinHotspot[];
}

const PIN_ATLAS_SYSTEMS: Record<string, AtlasView[]> = {
  'Circulatory System': [
    {
      key: 'vessels',
      label: 'Full Body Vessels',
      src: '/anatomy/circulatory.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'heart', x: 48, y: 26 },
        { id: 'pulmonary-vessels', x: 52, y: 23 },
        { id: 'arteries', x: 44, y: 40 },
        { id: 'veins', x: 53, y: 44 },
      ],
    },
    {
      key: 'heart',
      label: 'Heart Anatomy',
      src: '/anatomy/circulatory-heart.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'heart', x: 48, y: 30 },
        { id: 'pulmonary-vessels', x: 58, y: 22 },
        { id: 'arteries', x: 42, y: 18 },
        { id: 'veins', x: 38, y: 25 },
      ],
    },
  ],
  'Excretory System': [
    {
      key: 'kidney',
      label: 'Kidney Cross-Section',
      src: '/anatomy/excretory-kidney.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'kidneys', x: 64, y: 45 },
        { id: 'ureters', x: 45, y: 69 },
        { id: 'bladder', x: 14, y: 28 },
        { id: 'urethra', x: 14, y: 32 },
      ],
    },
    {
      key: 'tract',
      label: 'Bladder & Urethra',
      src: '/anatomy/excretory.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'kidneys', x: 29, y: 22 },
        { id: 'ureters', x: 78, y: 34 },
        { id: 'bladder', x: 21, y: 55 },
        { id: 'urethra', x: 22, y: 66 },
      ],
    },
  ],
  'Nervous System': [
    {
      key: 'overview',
      label: 'CNS & PNS Atlas',
      src: '/anatomy/nervous.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'brain', x: 49, y: 10 },
        { id: 'spinal-cord', x: 50, y: 34 },
        { id: 'peripheral-nerves', x: 37, y: 50 },
      ],
    },
  ],
  'Endocrine System': [
    {
      key: 'overview',
      label: 'Endocrine Glands',
      src: '/anatomy/endocrine.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'pituitary', x: 62, y: 14 },
        { id: 'thyroid', x: 70, y: 34 },
        { id: 'pancreas', x: 31, y: 61 },
        { id: 'adrenals', x: 33, y: 56 },
      ],
    },
  ],
  'Skeletal System': [
    {
      key: 'overview',
      label: 'Anterior & Posterior',
      src: '/anatomy/skeletal.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'skull', x: 25, y: 8 },
        { id: 'ribcage', x: 25, y: 26 },
        { id: 'spine', x: 25, y: 36 },
        { id: 'long-bones', x: 21, y: 60 },
      ],
    },
  ],
  'Muscular System': [
    {
      key: 'overview',
      label: 'Anterior & Posterior',
      src: '/anatomy/muscular.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'upper-muscles', x: 44, y: 12 },
        { id: 'core', x: 49, y: 19 },
        { id: 'leg-muscles', x: 44, y: 34 },
      ],
    },
  ],
  'Reproductive System': [
    {
      key: 'female',
      label: 'Female Anatomy',
      src: '/anatomy/reproductive-female.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'pelvic-reproductive', x: 46, y: 26 },
        { id: 'hypothalamus-pituitary', x: 47, y: 74 },
      ],
    },
    {
      key: 'male',
      label: 'Male Anatomy',
      src: '/anatomy/reproductive-male.webp',
      attribution: 'OpenStax Anatomy & Physiology 2e (CC BY 4.0)',
      pins: [
        { id: 'pelvic-reproductive', x: 48, y: 68 },
        { id: 'hypothalamus-pituitary', x: 46, y: 58 },
      ],
    },
  ],
};

export const BodyDiagram: React.FC<BodyDiagramProps> = ({
  organs,
  selectedOrganId,
  onSelectOrgan,
  systemName,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [viewIndex, setViewIndex] = useState(0);

  const hoveredOrgan = hoveredId
    ? organs.find((o) => o.id === hoveredId) ?? null
    : null;

  /* ── Mode 1: Digestive & Respiratory Netter-style atlas plates (preserved untouched) ── */
  const svgAtlas = SVG_ATLAS_SYSTEMS[systemName];
  if (svgAtlas) {
    return (
      <div className="relative flex flex-col items-center">
        <div className="mb-1.5 flex h-6 items-center justify-center">
          {hoveredOrgan ? (
            <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11.5px] font-medium text-brand-800 shadow-sm">
              {hoveredOrgan.name}
            </span>
          ) : (
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Clinical Anatomy Atlas
            </span>
          )}
        </div>

        <div className="relative w-full max-w-[340px] overflow-hidden rounded-xl border border-surface-border/70 bg-white">
          <svg
            viewBox="0 0 864 1152"
            className="block h-auto w-full select-none"
            role="img"
            aria-label={`Interactive clinical anatomy atlas for the ${systemName}`}
          >
            <image
              href={svgAtlas.src}
              x="0"
              y="0"
              width="864"
              height="1152"
              preserveAspectRatio="xMidYMid meet"
            />

            {svgAtlas.hotspots.map((spot) => {
              const organ = organs.find((o) => o.id === spot.id);
              if (!organ) return null;
              const isSelected = spot.id === selectedOrganId;
              const isHovered = spot.id === hoveredId;

              return (
                <g
                  key={spot.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${organ.name}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectOrgan(spot.id)}
                  onMouseEnter={() => setHoveredId(spot.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(spot.id)}
                  onBlur={() => setHoveredId(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectOrgan(spot.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <path
                    d={spot.d}
                    fill={
                      isSelected
                        ? '#0F766E'
                        : isHovered
                        ? '#14B8A6'
                        : 'transparent'
                    }
                    fillOpacity={isSelected ? 0.22 : isHovered ? 0.14 : 0}
                    stroke={
                      isSelected
                        ? '#0F766E'
                        : isHovered
                        ? '#0D9488'
                        : 'transparent'
                    }
                    strokeWidth={isSelected ? 6 : isHovered ? 4 : 0}
                    strokeLinejoin="round"
                    className="transition-all duration-150"
                  />
                  <circle
                    cx={spot.labelX}
                    cy={spot.labelY}
                    r={isSelected ? 11 : isHovered ? 9 : 6.5}
                    fill={isSelected ? '#0F766E' : '#FFFFFF'}
                    fillOpacity={isSelected ? 0.95 : 0.85}
                    stroke="#0F766E"
                    strokeWidth={isSelected ? 3.5 : 2.5}
                    className="transition-all duration-150"
                  />
                  {isSelected && (
                    <circle
                      cx={spot.labelX}
                      cy={spot.labelY}
                      r={4}
                      fill="#FFFFFF"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <p className="mt-2.5 text-center text-[11.5px] text-slate-400">
          Click any anatomical region or marker pin to inspect the structure.
        </p>
      </div>
    );
  }

  /* ── Mode 2: OpenStax Clinical Anatomy Atlas Plates with Interactive Organ Pins ── */
  const views = PIN_ATLAS_SYSTEMS[systemName] ?? [];
  const safeIndex = viewIndex < views.length ? viewIndex : 0;
  const activeView = views[safeIndex];

  if (!activeView) return null;

  return (
    <div className="relative flex flex-col items-center">
      {/* Sub-view switcher when a system has multiple anatomical plates */}
      {views.length > 1 && (
        <div className="mb-2.5 inline-flex rounded-lg border border-surface-border bg-surface-canvas p-0.5">
          {views.map((view, idx) => (
            <button
              key={view.key}
              type="button"
              onClick={() => setViewIndex(idx)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                idx === safeIndex
                  ? 'bg-white text-brand-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      )}

      <div className="mb-1.5 flex h-6 items-center justify-center">
        {hoveredOrgan ? (
          <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11.5px] font-medium text-brand-800 shadow-sm">
            {hoveredOrgan.name}
          </span>
        ) : (
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Clinical Anatomy Atlas · {activeView.label}
          </span>
        )}
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-surface-border bg-surface-bluegrey">
        <img
          src={activeView.src}
          alt={`Clinical anatomy atlas illustration: ${systemName} — ${activeView.label}`}
          className="block h-auto w-full select-none object-contain"
          loading="lazy"
        />

        {/* Interactive anatomical pin overlay */}
        {activeView.pins.map((pin) => {
          const organ = organs.find((o) => o.id === pin.id);
          if (!organ) return null;
          const isSelected = pin.id === selectedOrganId;
          const isHovered = pin.id === hoveredId;

          return (
            <button
              key={pin.id}
              type="button"
              aria-label={`Select ${organ.name}`}
              aria-pressed={isSelected}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              onClick={() => onSelectOrgan(pin.id)}
              onMouseEnter={() => setHoveredId(pin.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(pin.id)}
              onBlur={() => setHoveredId(null)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 focus:outline-none ${
                isSelected
                  ? 'h-6 w-6 bg-brand-700 ring-4 ring-brand-500/35 shadow-md'
                  : isHovered
                  ? 'h-5 w-5 bg-brand-500 ring-4 ring-brand-400/30 shadow-sm'
                  : 'h-4 w-4 bg-white/90 border-2 border-brand-700 shadow-sm hover:scale-110'
              }`}
            >
              {isSelected && (
                <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-400">
        Click any marker pin on the atlas plate or structure pill below. Source:{' '}
        {activeView.attribution}
      </p>
    </div>
  );
};
