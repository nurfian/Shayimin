import React, { useRef, useState } from 'react';

/** Organic wavy SVG border divider matching the scalloped ribbon look */
export const WavyDivider: React.FC<{
  topColor?: string;
  bottomColor?: string;
  strokeColor?: string;
  flip?: boolean;
  className?: string;
}> = ({
  topColor = '#E6DEF7',
  bottomColor = '#C7BBE8',
  strokeColor = '#392B58',
  flip = false,
  className = '',
}) => (
  <div
    className={`w-full overflow-hidden leading-none select-none pointer-events-none ${flip ? 'rotate-180' : ''} ${className}`}
    style={{ backgroundColor: topColor }}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1440 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      className="w-full h-8 sm:h-11 block"
    >
      <path
        d="M0,28 C120,56 240,0 360,28 C480,56 600,0 720,28 C840,56 960,0 1080,28 C1200,56 1320,0 1440,28 L1440,56 L0,56 Z"
        fill={bottomColor}
      />
      {strokeColor && (
        <path
          d="M0,28 C120,56 240,0 360,28 C480,56 600,0 720,28 C840,56 960,0 1080,28 C1200,56 1320,0 1440,28"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  </div>
);

/** Charming retro daisy flower with optional smiley face */
export const DaisyIcon: React.FC<{
  className?: string;
  petalColor?: string;
  centerColor?: string;
  strokeColor?: string;
  smiley?: boolean;
}> = ({
  className = 'w-8 h-8',
  petalColor = '#F3C7E4',
  centerColor = '#8B74C9',
  strokeColor = '#392B58',
  smiley = false,
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <g fill={petalColor} stroke={strokeColor} strokeWidth={smiley ? '1.8' : '2.2'}>
      <ellipse cx="32" cy="14" rx="9" ry="12" />
      <ellipse cx="32" cy="50" rx="9" ry="12" />
      <ellipse cx="14" cy="32" rx="12" ry="9" />
      <ellipse cx="50" cy="32" rx="12" ry="9" />
      <ellipse cx="19" cy="19" rx="9" ry="11" transform="rotate(-45 19 19)" />
      <ellipse cx="45" cy="45" rx="9" ry="11" transform="rotate(-45 45 45)" />
      <ellipse cx="45" cy="19" rx="9" ry="11" transform="rotate(45 45 19)" />
      <ellipse cx="19" cy="45" rx="9" ry="11" transform="rotate(45 19 45)" />
    </g>
    <circle cx="32" cy="32" r="10.5" fill={centerColor} stroke={strokeColor} strokeWidth="2" />
    {smiley && (
      <g>
        <circle cx="28.5" cy="30" r="1.5" fill="#281D42" />
        <circle cx="35.5" cy="30" r="1.5" fill="#281D42" />
        <path
          d="M27.5 34.5C29 37 35 37 36.5 34.5"
          stroke="#281D42"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    )}
  </svg>
);

/** Soft 5-point pastel star */
export const StarAccent: React.FC<{ className?: string; fill?: string }> = ({
  className = 'w-5 h-5',
  fill = '#F4EEFF',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 2.2l2.8 6.1 6.7.7-5 4.5 1.4 6.6-5.9-3.4-5.9 3.4 1.4-6.6-5-4.5 6.7-.7L12 2.2z"
      fill={fill}
      stroke="#392B58"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

/** Interactive GPU-accelerated 3D mouse-tracking tilt card */
export const TiltCard3D: React.FC<{
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}> = ({ children, className = '', maxTilt = 10 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setTransform(`perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.22 });
  };

  const handleLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative will-change-transform ${className}`}
      style={{
        transform,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.85), transparent 60%)`,
        }}
      />
    </div>
  );
};

/** Deep plum 3D planner cover matching the "SHOP the sale!" mockup */
export const FeaturedPlumPlanner: React.FC<{
  label?: string;
  subLabel?: string;
  className?: string;
  compact?: boolean;
}> = ({
  label = 'DIGITAL PLANNER',
  subLabel = 'StudyKit Edition',
  className = '',
  compact = false,
}) => (
  <div className={`w-full h-full bg-gingham-lilac p-4 sm:p-6 flex items-center justify-center relative overflow-hidden ${className}`}>
    {/* Side vertical ribbon text */}
    <span
      className="hidden sm:block absolute left-1.5 top-1/2 -translate-y-1/2 font-chunky font-bold tracking-[0.14em] text-[#392B58] uppercase text-[10px] opacity-85"
      style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
    >
      PRODUK PILIHAN
    </span>

    {/* Main 3D Plum Notebook */}
    <div
      className={`relative w-[78%] aspect-[3/4] rounded-2xl bg-[#392B58] border-[2.5px] border-[#281D42] flex flex-col justify-between p-4 sm:p-5 text-white ${
        compact ? 'shadow-[5px_6px_0_#281D42]' : 'shadow-[8px_10px_0_#281D42,14px_18px_28px_rgba(40,29,66,0.28)]'
      }`}
    >
      {/* Top 3 daisies */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 pt-2 sm:pt-4">
        <DaisyIcon
          className={compact ? 'w-5 h-5' : 'w-8 h-8'}
          petalColor="#8E79D1"
          centerColor="#F4EEFF"
          strokeColor="#281D42"
        />
        <DaisyIcon
          className={compact ? 'w-6 h-6 -translate-y-1' : 'w-11 h-11 -translate-y-2'}
          petalColor="#A996E6"
          centerColor="#F3C7E4"
          strokeColor="#281D42"
        />
        <DaisyIcon
          className={compact ? 'w-5 h-5' : 'w-8 h-8'}
          petalColor="#F3C7E4"
          centerColor="#8E79D1"
          strokeColor="#281D42"
        />
      </div>

      {/* Bottom pastel ribbon + label box */}
      <div className="flex items-end justify-between gap-2 pb-1">
        {/* Cute pastel bow */}
        <svg viewBox="0 0 64 56" className={compact ? 'w-9 h-8 -ml-1' : 'w-14 h-12 -ml-2'} aria-hidden="true">
          <path d="M30 22 C12 4, 2 18, 12 30 C20 38, 28 28, 30 24" fill="#F3C7E4" stroke="#281D42" strokeWidth="2" />
          <path d="M34 22 C52 4, 62 18, 52 30 C44 38, 36 28, 34 24" fill="#F3C7E4" stroke="#281D42" strokeWidth="2" />
          <path d="M28 26 L18 52 L28 45 L32 30" fill="#E8B4D7" stroke="#281D42" strokeWidth="2" strokeLinejoin="round" />
          <path d="M36 26 L46 52 L36 45 L32 30" fill="#E8B4D7" stroke="#281D42" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="23" r="5" fill="#FBEAF5" stroke="#281D42" strokeWidth="2" />
        </svg>

        <div className="bg-[#DFD2F8] border-[1.5px] border-[#281D42] rounded-lg px-2.5 py-2 text-center shadow-[2px_2px_0_#281D42]">
          <p className={`font-chunky font-bold text-[#392B58] leading-tight uppercase ${compact ? 'text-[9px]' : 'text-xs sm:text-sm'}`}>
            {label}
          </p>
          {!compact && <p className="text-[9px] text-[#594780] font-medium mt-0.5">{subLabel}</p>}
        </div>
      </div>
    </div>

    {/* Floating stars */}
    <StarAccent className={`absolute top-4 right-5 ${compact ? 'w-4 h-4' : 'w-7 h-7 animate-float-gentle'}`} fill="#EFE9FD" />
    <StarAccent className={`absolute bottom-5 right-3 ${compact ? 'w-3.5 h-3.5' : 'w-6 h-6 animate-float-gentle'}`} fill="#F6CFE7" />
  </div>
);

/** Two floating 3D patterned digital planner tablets for Hero section */
export const HeroPlannerStack: React.FC<{ onExplore: () => void }> = ({ onExplore }) => (
  <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] flex items-center justify-center perspective-1000">
    {/* Back Right Pink Circle Pattern Tablet */}
    <button
      onClick={onExplore}
      className="animate-float-right absolute right-2 sm:right-6 top-6 sm:top-4 w-[160px] sm:w-[205px] aspect-[3/4] rounded-[24px] bg-[#F5D0E6] border-[3px] border-[#392B58] shadow-[10px_12px_0_#392B58] p-2.5 cursor-pointer hover:z-20 transition-shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#392B58]/30"
      aria-label="Lihat koleksi Planner Mahasiswa"
    >
      <div
        className="w-full h-full rounded-[16px] border-2 border-[#392B58] flex items-center justify-center relative overflow-hidden"
        style={{
          backgroundColor: '#FCEBF5',
          backgroundImage: 'radial-gradient(circle, transparent 4px, #D590BE 4px, #D590BE 7.5px, transparent 7.5px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div className="bg-[#DFD4F8] border-2 border-[#392B58] rounded-xl px-4 py-3 shadow-[3px_3px_0_#392B58] -rotate-3">
          <p className="font-chunky font-bold text-[#392B58] text-xs sm:text-sm leading-tight uppercase">
            Template<br />PPT &amp; CV
          </p>
        </div>
      </div>
    </button>

    {/* Front Left Daisy Pattern Tablet */}
    <button
      onClick={onExplore}
      className="animate-float-left relative -left-6 sm:-left-10 top-6 z-10 w-[172px] sm:w-[218px] aspect-[3/4] rounded-[24px] bg-[#F3EFFF] border-[3px] border-[#392B58] shadow-[10px_12px_0_#392B58] p-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#392B58]/30"
      aria-label="Lihat koleksi Digital Planner StudyKit"
    >
      <div
        className="w-full h-full rounded-[16px] border-2 border-[#392B58] flex items-center justify-center relative overflow-hidden"
        style={{
          backgroundColor: '#FAF7FF',
          backgroundImage: `radial-gradient(#53427E 3px, transparent 3px), radial-gradient(#8A79BD 4px, transparent 4px)`,
          backgroundSize: '30px 30px',
          backgroundPosition: '0 0, 15px 15px',
        }}
      >
        <div className="bg-[#E5DCFA] border-2 border-[#392B58] rounded-xl px-4 py-3.5 shadow-[3px_3px_0_#392B58] rotate-2">
          <p className="font-chunky font-bold text-[#392B58] text-sm sm:text-base leading-tight uppercase tracking-wide">
            Digital<br />Planner
          </p>
          <p className="text-[10px] font-medium text-[#594780] mt-1">StudyKit 2026</p>
        </div>
      </div>
    </button>

    {/* Floating Accent Stars & Daisy */}
    <DaisyIcon className="w-11 h-11 absolute top-2 left-6 sm:left-16 animate-spin-slow drop-shadow-[2px_2px_0_#392B58]" petalColor="#F6CFE7" centerColor="#7B62B8" />
    <StarAccent className="w-7 h-7 absolute bottom-4 right-12 animate-float-gentle" fill="#EFE9FD" />
  </div>
);
