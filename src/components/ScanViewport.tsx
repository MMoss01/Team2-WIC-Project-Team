import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { OUTLINE, REGIONS, REGION_BY_ID, SULCI, type Region, type RegionId, type Shape } from '../data/regions';
import { burden, heatColor, type Disease } from '../data/diseases';
import { Callout, HoverLabel } from './Page';

const W = 600;
const TOP = -60; // headroom for the callout
const H = 490;

interface Props {
  disease: Disease | null;
  stage: number;
  selected: RegionId;
  onSelect: (id: RegionId) => void;
  viewSwitch: ReactNode;
}

function ShapeEl({ shape, ...rest }: { shape: Shape } & React.SVGProps<SVGPathElement & SVGEllipseElement>) {
  if (shape.kind === 'path') return <path d={shape.d} {...rest} />;
  const { cx, cy, rx, ry, rotate } = shape;
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined} {...rest} />;
}

function tissueFill(r: Region): string {
  if (r.deep) return 'rgba(255, 255, 255, 0.35)';
  if (r.group === 'Brainstem') return '#a9c6da';
  if (r.id === 'cerebellum') return '#b3cde0';
  return '#c9dde9';
}

export function ScanViewport({ disease, stage, selected, onSelect, viewSwitch }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState<RegionId | null>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const box = wrap.current?.getBoundingClientRect();
    if (box) setCursor({ x: e.clientX - box.left, y: e.clientY - box.top });
  };

  const ordered = [...REGIONS.filter((r) => !r.deep), ...REGIONS.filter((r) => r.deep)];
  const [ax, ay] = REGION_BY_ID[selected].anchor;

  return (
    <div>
      <div
        ref={wrap}
        onMouseMove={onMove}
        onMouseLeave={() => {
          setCursor(null);
          setHovered(null);
        }}
        className="relative mx-auto aspect-[600/490] w-full max-w-[calc(clamp(320px,54svh,600px)*600/490)]"
      >
        <svg
          viewBox={`0 ${TOP} ${W} ${H}`}
          className="absolute inset-0 h-full w-full"
          role="group"
          aria-label="Side view of the brain, front on the left"
        >
          <defs>
            <filter id="halo" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>

          <path d={OUTLINE} fill="#fff" fillOpacity="0.8" stroke="#fff" strokeWidth="18" filter="url(#halo)" />

          {ordered.map((r) => {
            const b = disease ? burden(disease, r.id, stage) : 0;
            const isSel = r.id === selected;
            const isHov = r.id === hovered;
            return (
              <ShapeEl
                key={r.id}
                shape={r.shape}
                role="button"
                tabIndex={0}
                aria-label={`${r.name}${b > 0 ? ', affected' : ''}`}
                aria-pressed={isSel}
                onMouseEnter={() => setHovered(r.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect(r.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(r.id);
                  }
                }}
                fill={b > 0 ? heatColor(b) : tissueFill(r)}
                stroke={isSel || isHov ? '#17324a' : r.deep && b === 0 ? '#4d7c9f' : '#ffffff'}
                strokeWidth={isSel ? 2.6 : isHov ? 2 : 1.4}
                strokeDasharray={r.deep ? '5 4' : undefined}
                className="cursor-pointer outline-none transition-[stroke,fill] duration-500 focus-visible:stroke-ink focus-visible:[stroke-width:4]"
              />
            );
          })}

          <g fill="none" stroke="#5d8cad" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" pointerEvents="none">
            {SULCI.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>

        <Callout name={REGION_BY_ID[selected].name} x={ax / W} y={(ay - TOP) / H} />
        {cursor && hovered && hovered !== selected && (
          <HoverLabel name={REGION_BY_ID[hovered].name} x={cursor.x} y={cursor.y} width={wrap.current?.clientWidth ?? 0} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {viewSwitch}
        <p className="text-base">Dashed shapes sit deep inside the brain.</p>
      </div>
    </div>
  );
}
