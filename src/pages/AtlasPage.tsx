import { lazy, Suspense, useState } from 'react';
import { ScanViewport } from '../components/ScanViewport';
import { DiseaseSelector, HeatLegend, pill, StageTimeline } from '../components/Controls';
import { DiseaseBrief, RegionPanel } from '../components/Panels';
import { PageHeading } from '../components/Page';
import { DISEASE_BY_ID, type DiseaseId } from '../data/diseases';
import type { RegionId } from '../data/regions';

// three.js is large, so the 3D view loads only when it's first shown.
const Brain3D = lazy(() => import('../components/Brain3D'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function AtlasPage() {
  const [diseaseId, setDiseaseId] = useState<DiseaseId | null>('ad');
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<RegionId>('entorhinal');
  const [webgl] = useState(hasWebGL);
  const [view, setView] = useState<'2d' | '3d'>(webgl ? '3d' : '2d');

  const disease = diseaseId ? DISEASE_BY_ID[diseaseId] : null;

  const changeDisease = (id: DiseaseId | null) => {
    setDiseaseId(id);
    setStage(0);
    setPlaying(false);
    if (id) setSelected(DISEASE_BY_ID[id].stages[0].regions[0]);
  };

  const viewSwitch = (
    <div className="flex gap-2" role="group" aria-label="View">
      <button
        className={`${pill(view === '3d')} disabled:cursor-not-allowed disabled:opacity-60`}
        onClick={() => setView('3d')}
        aria-pressed={view === '3d'}
        disabled={!webgl}
        title={webgl ? undefined : '3D needs WebGL, which this browser has turned off'}
      >
        3D
      </button>
      <button className={pill(view === '2d')} onClick={() => setView('2d')} aria-pressed={view === '2d'}>
        2D
      </button>
    </div>
  );

  return (
    <>
      <PageHeading>See how disease moves through the brain</PageHeading>
      <DiseaseSelector value={diseaseId} onChange={changeDisease} />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="lg:sticky lg:top-24">
          {view === '3d' ? (
            <Suspense fallback={<div className="flex h-[clamp(320px,54svh,600px)] items-center justify-center text-xl">Loading the brain…</div>}>
              <Brain3D disease={disease} stage={stage} selected={selected} onSelect={setSelected} viewSwitch={viewSwitch} />
            </Suspense>
          ) : (
            <ScanViewport disease={disease} stage={stage} selected={selected} onSelect={setSelected} viewSwitch={viewSwitch} />
          )}
          {disease && (
            <div className="mt-4">
              <HeatLegend />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {disease && (
            <StageTimeline
              disease={disease}
              stage={stage}
              onStage={setStage}
              playing={playing}
              onPlaying={setPlaying}
              selected={selected}
              onSelectRegion={setSelected}
            />
          )}
          <RegionPanel regionId={selected} activeDisease={diseaseId} />
        </div>
      </div>

      {disease && <DiseaseBrief disease={disease} />}
    </>
  );
}
