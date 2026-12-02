import React from 'react';
import { Globe } from 'lucide-react';

/**
 * Architectural 3D pixelated/voxel composition replicating Section /01 Hero artwork.
 * Pure SVG + hairline gridlines using strictly #FFFFFF, #F7F7F7, #E5E5E5, #888888, #111111, #8655FF, #D7FF38.
 */
export const CyberCubeHero: React.FC = () => {
  // Deterministic 10x11 isometric-feel voxel mosaic blocks
  const voxels: Array<{ x: number; y: number; w: number; h: number; fill: string; opacity?: number }> = [
    // Wireframe outer shell highlights
    { x: 110, y: 34, w: 120, h: 110, fill: '#F7F7F7', opacity: 0.9 },
    { x: 150, y: 50, w: 125, h: 125, fill: '#E5E5E5', opacity: 0.6 },
    // Dark & mid grey dense architectural mass
    { x: 125, y: 78, w: 32, h: 32, fill: '#D4D4D4' },
    { x: 157, y: 78, w: 32, h: 32, fill: '#888888' },
    { x: 189, y: 78, w: 32, h: 32, fill: '#555555' },
    { x: 221, y: 78, w: 32, h: 32, fill: '#333333' },
    { x: 253, y: 78, w: 28, h: 28, fill: '#111111' },

    { x: 105, y: 110, w: 32, h: 32, fill: '#A3A3A3' },
    { x: 137, y: 110, w: 32, h: 32, fill: '#666666' },
    { x: 169, y: 110, w: 32, h: 32, fill: '#222222' },
    { x: 201, y: 110, w: 32, h: 32, fill: '#111111' },
    { x: 233, y: 110, w: 32, h: 32, fill: '#444444' },
    { x: 265, y: 110, w: 26, h: 32, fill: '#777777' },

    { x: 118, y: 142, w: 34, h: 34, fill: '#333333' },
    { x: 152, y: 142, w: 34, h: 34, fill: '#111111' },
    { x: 186, y: 142, w: 34, h: 34, fill: '#111111' },
    { x: 220, y: 142, w: 34, h: 34, fill: '#2E2E2E' },
    { x: 254, y: 142, w: 34, h: 34, fill: '#525252' },

    { x: 128, y: 176, w: 32, h: 32, fill: '#111111' },
    { x: 160, y: 176, w: 32, h: 32, fill: '#1A1A1A' },
    { x: 192, y: 176, w: 32, h: 32, fill: '#3D3D3D' },
    { x: 224, y: 176, w: 32, h: 32, fill: '#111111' },
    { x: 256, y: 176, w: 30, h: 30, fill: '#6B6B6B' },

    { x: 144, y: 208, w: 32, h: 32, fill: '#262626' },
    { x: 176, y: 208, w: 32, h: 32, fill: '#111111' },
    { x: 208, y: 208, w: 32, h: 32, fill: '#111111' },
    { x: 240, y: 208, w: 30, h: 28, fill: '#4A4A4A' },

    { x: 162, y: 240, w: 28, h: 28, fill: '#444444' },
    { x: 190, y: 240, w: 32, h: 28, fill: '#111111' },
    { x: 222, y: 240, w: 28, h: 28, fill: '#262626' },

    // Electric Purple floating voxel accents (#8655FF)
    { x: 86, y: 120, w: 18, h: 18, fill: '#8655FF', opacity: 0.9 },
    { x: 102, y: 138, w: 14, h: 14, fill: '#8655FF', opacity: 0.7 },
    { x: 246, y: 128, w: 20, h: 20, fill: '#8655FF', opacity: 0.9 },
    { x: 266, y: 146, w: 14, h: 14, fill: '#8655FF', opacity: 0.75 },
    { x: 154, y: 266, w: 16, h: 16, fill: '#8655FF', opacity: 0.9 },
    { x: 222, y: 264, w: 18, h: 18, fill: '#8655FF', opacity: 0.85 },

    // Neon Lime tiny highlight voxels (#D7FF38)
    { x: 96, y: 188, w: 10, h: 10, fill: '#D7FF38' },
    { x: 182, y: 196, w: 12, h: 12, fill: '#D7FF38' },
    { x: 238, y: 222, w: 10, h: 10, fill: '#D7FF38' },
    { x: 284, y: 160, w: 8, h: 8, fill: '#D7FF38' },
  ];

  return (
    <div className="relative w-full min-h-[340px] sm:min-h-[420px] cyber-grid-bg border-t lg:border-t-0 lg:border-l border-[#E5E5E5] overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Top Left Telemetry Status Box */}
      <div className="absolute top-4 left-4 z-10 bg-[#FFFFFF] border border-[#E5E5E5] px-3 py-1.5 font-mono text-[10px] text-[#111111] space-y-0.5">
        <div className="flex items-center gap-2 font-bold">
          <span className="w-1.5 h-1.5 bg-[#111111]" />
          <span>&gt; RENDERING</span>
        </div>
        <div className="flex items-center gap-2 text-[#888888]">
          <span className="w-1.5 h-1.5 bg-[#8655FF]" />
          <span>83%</span>
        </div>
      </div>

      {/* Top Right Wireframe Globe */}
      <div className="absolute top-4 right-5 z-10 text-[#111111]/80">
        <Globe className="w-7 h-7 stroke-[1.2]" />
      </div>

      {/* Main 3D Architectural SVG Composition */}
      <svg
        viewBox="0 0 380 310"
        className="w-full max-w-[420px] h-auto select-none"
        aria-label="Cyber Brutalism 3D voxel geometry"
      >
        {/* Fine architectural frame & axis lines */}
        <line x1="20" y1="78" x2="355" y2="78" stroke="#E5E5E5" strokeWidth="1" />
        <line x1="20" y1="240" x2="355" y2="240" stroke="#E5E5E5" strokeWidth="1" />
        <line x1="118" y1="16" x2="118" y2="294" stroke="#E5E5E5" strokeWidth="1" />
        <line x1="254" y1="16" x2="254" y2="294" stroke="#E5E5E5" strokeWidth="1" />

        {/* Wireframe projection box */}
        <rect x="106" y="34" width="168" height="168" fill="none" stroke="#CCCCCC" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="132" y="60" width="160" height="160" fill="none" stroke="#888888" strokeWidth="0.9" />
        <line x1="106" y1="34" x2="132" y2="60" stroke="#CCCCCC" strokeWidth="1" />
        <line x1="274" y1="34" x2="292" y2="60" stroke="#CCCCCC" strokeWidth="1" />
        <line x1="106" y1="202" x2="132" y2="220" stroke="#CCCCCC" strokeWidth="1" />

        {/* Pixelated Voxel Blocks */}
        {voxels.map((v, i) => (
          <rect
            key={i}
            x={v.x}
            y={v.y}
            width={v.w}
            height={v.h}
            fill={v.fill}
            fillOpacity={v.opacity ?? 1}
            stroke={v.fill === '#F7F7F7' ? '#E5E5E5' : 'none'}
            strokeWidth="0.75"
          />
        ))}

        {/* Precision technical crosshair ticks (+) */}
        <text x="58" y="81" fontSize="10" fill="#888888" fontFamily="Space Mono">+</text>
        <text x="310" y="244" fontSize="10" fill="#8655FF" fontFamily="Space Mono">+</text>
        <text x="64" y="244" fontSize="10" fill="#111111" fontFamily="Space Mono">+</text>
      </svg>

      {/* Neon Lime Coordinate Readout Box */}
      <div className="absolute right-4 bottom-12 z-10 bg-[#D7FF38]/90 border border-[#111111]/25 px-3 py-2 font-mono text-[10px] leading-relaxed text-[#111111]">
        <div>X_36.1749</div>
        <div>Y_-86.7676</div>
        <div>Z_46.6827</div>
      </div>

      {/* Bottom Right Scene Tag */}
      <span className="absolute bottom-3 right-4 font-mono text-[10px] font-bold tracking-widest text-[#111111]">
        //SCN_01
      </span>
    </div>
  );
};
