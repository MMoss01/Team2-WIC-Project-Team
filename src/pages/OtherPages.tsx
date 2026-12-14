import type { ReactNode } from 'react';
import { PageHeading } from '../components/Page';

const SOURCES = [
  'Braak H, Braak E. Neuropathological stageing of Alzheimer-related changes. Acta Neuropathologica. 1991;82:239–259.',
  "Braak H, et al. Staging of brain pathology related to sporadic Parkinson's disease. Neurobiology of Aging. 2003;24:197–211.",
  'Brettschneider J, et al. Stages of pTDP-43 pathology in amyotrophic lateral sclerosis. Annals of Neurology. 2013;74:20–38.',
  "Vonsattel JP, et al. Neuropathological classification of Huntington's disease. J Neuropathol Exp Neurol. 1985;44:559–577.",
];

const MODEL_SOURCES = [
  'Fischl B, et al. High-resolution intersubject averaging and a coordinate system for the cortical surface. Human Brain Mapping. 1999;8:272–284. (fsaverage template)',
  'Desikan RS, et al. An automated labeling system for subdividing the human cerebral cortex on MRI scans into gyral based regions of interest. NeuroImage. 2006;31:968–980. (cortical regions)',
  'Fischl B, et al. Whole brain segmentation: automated labeling of neuroanatomical structures in the human brain. Neuron. 2002;33:341–355. (subcortical structures)',
  'Winkler AM. Importing FreeSurfer cortical meshes into Blender. brainder.org, 2012. (mesh conversion approach)',
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-3 border-t border-tide/25 py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 className="font-display text-3xl leading-tight">{title}</h2>
      <div className="max-w-prose space-y-4">{children}</div>
    </section>
  );
}

function Sources({ items }: { items: string[] }) {
  return (
    <ul className="space-y-4">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

export function MethodsPage() {
  return (
    <div className="max-w-5xl">
      <PageHeading sub="Where the model comes from, and what it simplifies.">How the atlas works</PageHeading>
      <Section title="3D brain">
        <p>
          This is an average brain, built from many people's MRI scans (FreeSurfer's fsaverage template). Most regions sit in their true
          positions.
        </p>
        <p>
          The substantia nigra and olfactory bulb are markers in approximate positions. The brainstem is divided into midbrain, pons and
          medulla by height.
        </p>
      </Section>
      <Section title="2D brain">
        <p>This is a hand-drawn side view. Deep regions are dashed and moved to the surface so you can select them.</p>
      </Section>
      <Section title="Color and stages">
        <p>
          Each condition follows a published staging scheme based on postmortem studies. A region gains color at the stage where the scheme
          first describes it, then deepens from peach to rose the longer it is involved.
        </p>
        <p>Color shows the order of spread, not severity. Real patients vary.</p>
      </Section>
      <Section title="Staging sources">
        <Sources items={SOURCES} />
      </Section>
      <Section title="Model sources">
        <Sources items={MODEL_SOURCES} />
      </Section>
    </div>
  );
}

const PLANNED: { title: string; sub: string; plan: string[] }[] = [
  {
    title: 'MRI classifier',
    sub: "A model that learns to tell Alzheimer's from healthy brains using MRI scans.",
    plan: ['Prepare and align the MRI scans', 'Train and compare models', 'Show which regions shaped each result, on the atlas'],
  },
  {
    title: 'Connectome',
    sub: "A model that identifies types of brain cells from how they connect, using a fruit fly's wiring map.",
    plan: ['Select a few thousand neurons from FlyWire', 'Train a model on their connections', 'Explore the network in an interactive view'],
  },
];

/** Both planned modules on one page, so unbuilt work doesn't take up the navbar. */
export function RoadmapPage() {
  return (
    <div className="max-w-3xl">
      <PageHeading sub="The atlas is the first part. Here's what we're building next.">What's next</PageHeading>
      <div className="space-y-6">
        {PLANNED.map(({ title, sub, plan }) => (
          <section key={title} className="glass rounded-3xl p-6 sm:p-8">
            <p className="text-base font-medium text-ink-soft">Still in progress</p>
            <h2 className="mt-1 font-display text-3xl leading-tight">{title}</h2>
            <p className="mt-2">{sub}</p>
            <ol className="mt-4 list-decimal space-y-3 pl-7 text-xl marker:text-tide">
              {plan.map((p) => (
                <li key={p} className="pl-2">
                  {p}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
