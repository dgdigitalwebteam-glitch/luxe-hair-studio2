import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { StudioMedia } from './StudioMedia';

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E8DCD0] bg-[#E8DCD0] select-none">
        {/* After image (full base layer) */}
        <div className="absolute inset-0">
          <StudioMedia
            imageKey="trans_after"
            alt="After bespoke champagne balayage color correction"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Before image (clipped left side) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <StudioMedia
            imageKey="trans_before"
            alt="Before color correction showing uneven brassy mid-lengths"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Subtle editorial corner labels */}
        <div className="absolute bottom-4 left-4 pointer-events-none bg-[#211B1B]/80 text-[#F8F4EE] px-3 py-1.5 text-xs tracking-[0.08em] uppercase">
          Before
        </div>
        <div className="absolute bottom-4 right-4 pointer-events-none bg-[#70243C]/90 text-[#F8F4EE] px-3 py-1.5 text-xs tracking-[0.08em] uppercase">
          After
        </div>

        {/* Divider handle line */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-0.5 bg-[#F8F4EE] shadow-[0_0_12px_rgba(33,27,27,0.4)] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-[#F8F4EE] border border-[#C39A70] text-[#211B1B] flex items-center justify-center shadow-md">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Accessible full-surface range input */}
        <input
          type="range"
          min={8}
          max={92}
          value={position}
          aria-label="Drag to compare before and after hair color transformation"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#786E68]">
        <span>Drag slider or use arrow keys to inspect cuticle tone &amp; dimension</span>
        <span className="font-mono tabular-nums text-[#211B1B]">{position}% / {100 - position}%</span>
      </div>
    </div>
  );
}
