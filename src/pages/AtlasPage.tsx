import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ScanViewport } from '../components/ScanViewport';
import { DiseaseSelector, HeatLegend, pill, StageTimeline } from '../components/Controls';
import { DiseaseBrief, RegionPanel } from '../components/Panels';
import { PageHeading } from '../components/Page';
import { DISEASE_BY_ID, type DiseaseId } from '../data/diseases';
import { REGION_BY_ID, type RegionId } from '../data/regions';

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

// The atlas view lives in the URL so any view can be shared as a link, e.g.
// #/?d=pd&s=2&r=nigra&v=2d. Defaults are left out, so a plain link stays clean.
const DEFAULT_DISEASE: DiseaseId = 'ad';

type View = '2d' | '3d';

interface AtlasState {
  diseaseId: DiseaseId | null;
  stage: number;
  selected: RegionId;
  view: View;
}

const firstRegion = (id: DiseaseId | null): RegionId => (id ? DISEASE_BY_ID[id].stages[0].regions[0] : 'entorhinal');

function readUrl(params: URLSearchParams, webgl: boolean): AtlasState {
  const d = params.get('d');
  const diseaseId: DiseaseId | null = d === 'none' ? null : d && d in DISEASE_BY_ID ? (d as DiseaseId) : DEFAULT_DISEASE;
  const maxStage = diseaseId ? DISEASE_BY_ID[diseaseId].stages.length - 1 : 0;
  const s = Number(params.get('s'));
  const stage = Number.isInteger(s) ? Math.min(Math.max(s, 0), maxStage) : 0;
  const r = params.get('r');
  const selected = r && r in REGION_BY_ID ? (r as RegionId) : firstRegion(diseaseId);
  const view: View = !webgl || params.get('v') === '2d' ? '2d' : '3d';
  return { diseaseId, stage, selected, view };
}

function writeUrl({ diseaseId, stage, selected, view }: AtlasState): string {
  const p = new URLSearchParams();
  if (diseaseId !== DEFAULT_DISEASE) p.set('d', diseaseId ?? 'none');
  if (stage > 0) p.set('s', String(stage));
  if (selected !== firstRegion(diseaseId)) p.set('r', selected);
  if (view === '2d') p.set('v', '2d');
  return p.toString();
}

export function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const [webgl] = useState(hasWebGL);
  const [initial] = useState(() => readUrl(params, webgl));

  const [diseaseId, setDiseaseId] = useState<DiseaseId | null>(initial.diseaseId);
  const [stage, setStage] = useState(initial.stage);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<RegionId>(initial.selected);
  const [view, setView] = useState<View>(initial.view);

  // Mirror the view into the URL. replace keeps each click out of the back-button history.
  useEffect(() => {
    const next = writeUrl({ diseaseId, stage, selected, view });
    if (next !== params.toString()) setParams(next, { replace: true });
  }, [diseaseId, stage, selected, view, params, setParams]);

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
          <RegionPanel regionId={selected} activeDisease={diseaseId} onSelect={setSelected} />
        </div>
      </div>

      {disease && <DiseaseBrief disease={disease} />}
    </>
  );
}
