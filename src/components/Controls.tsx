import { useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import { DISEASES, heatColor, stageName, type Disease, type DiseaseId } from '../data/diseases';
import { REGION_BY_ID, type RegionId } from '../data/regions';

/** Shared look for pill buttons: blue glass when on, clear glass when off. */
export const pill = (on: boolean) =>
  `glass min-h-11 rounded-full px-5 text-lg ${on ? 'glass-tint font-medium' : ''}`;

export function DiseaseSelector({ value, onChange }: { value: DiseaseId | null; onChange: (id: DiseaseId | null) => void }) {
  const options: { id: DiseaseId | null; name: string }[] = [
    ...DISEASES.map((d) => ({ id: d.id, name: d.shortName })),
    { id: null, name: 'Healthy brain' },
  ];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a condition">
      {options.map((o) => (
        <button key={o.name} aria-pressed={o.id === value} onClick={() => onChange(o.id)} className={pill(o.id === value)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

/** The stages as a vertical timeline. The current one opens to show what changes. */
export function StageTimeline({
  disease,
  stage,
  onStage,
  playing,
  onPlaying,
  selected,
  onSelectRegion,
}: {
  disease: Disease;
  stage: number;
  onStage: (s: number) => void;
  playing: boolean;
  onPlaying: (p: boolean) => void;
  selected: RegionId;
  onSelectRegion: (id: RegionId) => void;
}) {
  const max = disease.stages.length - 1;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (stage >= max) onPlaying(false);
      else onStage(stage + 1);
    }, 2200);
    return () => clearTimeout(t);
  }, [playing, stage, max, onStage, onPlaying]);

  const togglePlay = () => {
    if (!playing && stage >= max) onStage(0);
    onPlaying(!playing);
  };

  return (
    <section className="glass rounded-3xl p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl leading-tight">How it spreads</h2>
        <button onClick={togglePlay} className={`${pill(true)} glass-inner flex items-center gap-2`}>
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>

      <ol>
        {disease.stages.map((s, i) => {
          const reached = i <= stage;
          return (
            <li key={s.label} className="relative pl-9">
              {i < max && <span className={`absolute top-6 -bottom-5 left-[9px] w-0.5 ${i < stage ? 'bg-rose/60' : 'bg-sky'}`} />}
              <span
                className={`absolute top-3 left-0 h-5 w-5 rounded-full border-2 transition-colors duration-500 ${
                  reached ? 'border-rose bg-rose' : 'border-tide/50 bg-white'
                }`}
              />
              <button
                onClick={() => {
                  onPlaying(false);
                  onStage(i);
                }}
                aria-current={i === stage ? 'step' : undefined}
                className={`min-h-11 w-full text-left text-xl ${i === stage ? 'font-semibold' : 'text-ink-soft hover:text-ink'}`}
              >
                {stageName(disease, i)}
                {stageName(disease, i) !== s.label && <span className="ml-3 text-base font-normal text-ink-soft">{s.label}</span>}
              </button>
              {i === stage && (
                <div className="pb-4">
                  <p>{s.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {s.regions.map((id) => (
                      <button
                        key={id}
                        onClick={() => onSelectRegion(id)}
                        aria-pressed={id === selected}
                        className={`glass glass-inner min-h-10 rounded-full px-4 text-base ${
                          id === selected ? 'glass-tint' : ''
                        }`}
                      >
                        {REGION_BY_ID[id].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function HeatLegend() {
  const stops = Array.from({ length: 8 }, (_, i) => heatColor(i / 7));
  return (
    <div className="flex items-center gap-3 text-base">
      <span>Newly affected</span>
      <div className="h-3 w-24 rounded-full" style={{ background: `linear-gradient(to right, ${stops.join(',')})` }} />
      <span>Affected longest</span>
    </div>
  );
}
