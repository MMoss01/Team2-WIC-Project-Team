import { ChevronDown } from 'lucide-react';
import { REGIONS, REGION_BY_ID, type Region, type RegionId } from '../data/regions';
import { DISEASES, onsetStage, stageName, type Disease, type DiseaseId } from '../data/diseases';

const GROUPS: { group: Region['group']; label: string }[] = [
  { group: 'Cortex', label: 'Outer brain' },
  { group: 'Limbic', label: 'Memory and emotion' },
  { group: 'Deep', label: 'Deep inside' },
  { group: 'Brainstem', label: 'Brainstem' },
  { group: 'Other', label: 'Other' },
];

export function RegionPanel({
  regionId,
  activeDisease,
  onSelect,
}: {
  regionId: RegionId;
  activeDisease: DiseaseId | null;
  onSelect: (id: RegionId) => void;
}) {
  const r = REGION_BY_ID[regionId];
  return (
    <section className="glass rounded-3xl p-6">
      <div aria-live="polite">
        <h2 className="font-display text-3xl leading-tight">{r.name}</h2>
        <p className="mt-2">{r.function}</p>
      </div>

      <h3 className="mt-5 mb-1 font-semibold">When disease reaches it</h3>
      <dl>
        {DISEASES.map((d) => {
          const onset = onsetStage(d, r.id);
          return (
            <div
              key={d.id}
              className={`flex justify-between gap-4 border-t border-tide/25 py-2 ${d.id === activeDisease ? 'font-semibold' : ''}`}
            >
              <dt>{d.shortName}</dt>
              <dd className={onset < 0 ? 'text-ink-soft' : 'text-rose'}>{onset < 0 ? 'Not a main site' : stageName(d, onset)}</dd>
            </div>
          );
        })}
      </dl>

      {/* Reaches every region from the keyboard or a touch screen. The 3D meshes can't take focus. */}
      <label className="mt-5 flex flex-col gap-2 border-t border-tide/25 pt-4">
        <span className="font-semibold">Look at another region</span>
        <span className="relative">
          <select
            value={regionId}
            onChange={(e) => onSelect(e.target.value as RegionId)}
            className="glass glass-inner min-h-11 w-full appearance-none rounded-full px-5 pr-11 text-lg"
          >
            {GROUPS.map(({ group, label }) => (
              <optgroup key={group} label={label}>
                {REGIONS.filter((r) => r.group === group)
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2" aria-hidden="true" />
        </span>
      </label>
    </section>
  );
}

export function DiseaseBrief({ disease }: { disease: Disease }) {
  return (
    <section className="mt-16 grid gap-x-16 gap-y-8 lg:grid-cols-2">
      <div>
        <h2 className="font-display text-4xl leading-tight italic md:text-5xl">{disease.name}</h2>
        <p className="mt-4 max-w-prose text-xl">{disease.description}</p>
      </div>
      <div className="lg:pt-3">
        <h3 className="text-xl font-semibold">Common symptoms</h3>
        <ul className="mt-2 list-disc space-y-1 pl-6 marker:text-tide">
          {disease.symptoms.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <details className="mt-5">
          <summary className="min-h-11 py-2 font-semibold">About this model</summary>
          <p className="max-w-prose">
            Protein involved: {disease.protein}. Staging: {disease.stagingSystem}.
          </p>
          <p className="mt-2 max-w-prose">{disease.caveat}</p>
        </details>
      </div>
    </section>
  );
}
