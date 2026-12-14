import { REGION_BY_ID, type RegionId } from '../data/regions';
import { DISEASES, onsetStage, stageName, type Disease, type DiseaseId } from '../data/diseases';

export function RegionPanel({ regionId, activeDisease }: { regionId: RegionId; activeDisease: DiseaseId | null }) {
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
