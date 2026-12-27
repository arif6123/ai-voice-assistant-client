import { memo } from 'react';

/**
 * Precision mirrored curved orange light-beam wedges flanking the hero headline,
 * with layered volumetric fill, internal vertical crease shading, glowing rims,
 * and subtle dark edge vignette shading matching the obsidian hero canvas.
 */
function HeroBeamsComponent() {
  return (
    <div className="hm-hero-beams" aria-hidden="true">
      {/* Left curved orange funnel/triangle beam */}
      <svg
        className="hm-hero-beam hm-hero-beam--left"
        viewBox="0 0 640 440"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="beamFillL"
            x1="0"
            y1="220"
            x2="610"
            y2="220"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.92" />
            <stop offset="28%" stopColor="#C2410C" stopOpacity="0.65" />
            <stop offset="64%" stopColor="#7C2D12" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0" />
          </linearGradient>

          {/* Vertical crease shading: darker ember near inner upper/lower edges so core glows warmly */}
          <linearGradient
            id="beamShadeVertL"
            x1="0"
            y1="58"
            x2="0"
            y2="382"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0A0A0B" stopOpacity="0.62" />
            <stop offset="26%" stopColor="#1C0A03" stopOpacity="0.24" />
            <stop offset="50%" stopColor="#F97316" stopOpacity="0" />
            <stop offset="74%" stopColor="#1C0A03" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0.62" />
          </linearGradient>

          <radialGradient
            id="beamCoreL"
            cx="0"
            cy="220"
            r="500"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF9642" stopOpacity="0.54" />
            <stop offset="46%" stopColor="#EA580C" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="beamRimL"
            x1="0"
            y1="0"
            x2="580"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFF4E8" stopOpacity="0.96" />
            <stop offset="26%" stopColor="#FDBA74" stopOpacity="0.82" />
            <stop offset="62%" stopColor="#F97316" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id="beamRimGlowL"
            x1="0"
            y1="0"
            x2="560"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#EA580C" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>

          <filter
            id="beamBlurL"
            x="-20%"
            y="-25%"
            width="140%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="28" />
          </filter>

          <filter
            id="rimBlurL"
            x="-10%"
            y="-40%"
            width="120%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Pass 1: Soft orange ambient bloom */}
        <path
          d="M -24 44 C 155 130, 355 182, 610 220 C 355 258, 155 310, -24 396 Z"
          fill="url(#beamCoreL)"
          filter="url(#beamBlurL)"
        />

        {/* Pass 2: Rich volumetric orange-to-obsidian horizontal fill */}
        <path
          d="M 0 58 C 165 138, 360 186, 610 220 C 360 254, 165 302, 0 382 Z"
          fill="url(#beamFillL)"
        />

        {/* Pass 3: Subtle vertical dark shading overlay inside the wedge */}
        <path
          d="M 0 58 C 165 138, 360 186, 610 220 C 360 254, 165 302, 0 382 Z"
          fill="url(#beamShadeVertL)"
        />

        {/* Pass 4: Soft orange rim glow halo */}
        <path
          d="M 0 58 C 165 138, 360 186, 588 218"
          stroke="url(#beamRimGlowL)"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#rimBlurL)"
        />
        <path
          d="M 0 382 C 165 302, 360 254, 588 222"
          stroke="url(#beamRimGlowL)"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#rimBlurL)"
        />

        {/* Pass 5: Crisp bright cream-to-amber-to-orange curved rim strokes */}
        <path
          d="M 0 58 C 165 138, 360 186, 588 218"
          stroke="url(#beamRimL)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M 0 382 C 165 302, 360 254, 588 222"
          stroke="url(#beamRimL)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>

      {/* Right mirrored curved orange funnel/triangle beam */}
      <svg
        className="hm-hero-beam hm-hero-beam--right"
        viewBox="0 0 640 440"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="beamFillR"
            x1="640"
            y1="220"
            x2="30"
            y2="220"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.92" />
            <stop offset="28%" stopColor="#C2410C" stopOpacity="0.65" />
            <stop offset="64%" stopColor="#7C2D12" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id="beamShadeVertR"
            x1="0"
            y1="58"
            x2="0"
            y2="382"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0A0A0B" stopOpacity="0.62" />
            <stop offset="26%" stopColor="#1C0A03" stopOpacity="0.24" />
            <stop offset="50%" stopColor="#F97316" stopOpacity="0" />
            <stop offset="74%" stopColor="#1C0A03" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0.62" />
          </linearGradient>

          <radialGradient
            id="beamCoreR"
            cx="640"
            cy="220"
            r="500"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF9642" stopOpacity="0.54" />
            <stop offset="46%" stopColor="#EA580C" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="beamRimR"
            x1="640"
            y1="0"
            x2="60"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFF4E8" stopOpacity="0.96" />
            <stop offset="26%" stopColor="#FDBA74" stopOpacity="0.82" />
            <stop offset="62%" stopColor="#F97316" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id="beamRimGlowR"
            x1="640"
            y1="0"
            x2="80"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#EA580C" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>

          <filter
            id="beamBlurR"
            x="-20%"
            y="-25%"
            width="140%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="28" />
          </filter>

          <filter
            id="rimBlurR"
            x="-10%"
            y="-40%"
            width="120%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        <path
          d="M 664 44 C 485 130, 285 182, 30 220 C 285 258, 485 310, 664 396 Z"
          fill="url(#beamCoreR)"
          filter="url(#beamBlurR)"
        />

        <path
          d="M 640 58 C 475 138, 280 186, 30 220 C 280 254, 475 302, 640 382 Z"
          fill="url(#beamFillR)"
        />

        <path
          d="M 640 58 C 475 138, 280 186, 30 220 C 280 254, 475 302, 640 382 Z"
          fill="url(#beamShadeVertR)"
        />

        <path
          d="M 640 58 C 475 138, 280 186, 52 218"
          stroke="url(#beamRimGlowR)"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#rimBlurR)"
        />
        <path
          d="M 640 382 C 475 302, 280 254, 52 222"
          stroke="url(#beamRimGlowR)"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#rimBlurR)"
        />

        <path
          d="M 640 58 C 475 138, 280 186, 52 218"
          stroke="url(#beamRimR)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M 640 382 C 475 302, 280 254, 52 222"
          stroke="url(#beamRimR)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>

      {/* Subtle dark left & right margin edge-shade vignettes */}
      <div className="hm-hero-shade hm-hero-shade--left" />
      <div className="hm-hero-shade hm-hero-shade--right" />
    </div>
  );
}

const HeroBeams = memo(HeroBeamsComponent);
export default HeroBeams;
