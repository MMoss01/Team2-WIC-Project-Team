import type { RegionId } from './regions';

export type DiseaseId = 'ad' | 'pd' | 'als' | 'hd';

export interface Stage {
  /** Label from the staging scheme the disease is usually described with. */
  label: string;
  summary: string;
  regions: RegionId[];
}

export interface Disease {
  id: DiseaseId;
  name: string;
  /** Everyday name, for buttons and tables. */
  shortName: string;
  protein: string;
  stagingSystem: string;
  description: string;
  symptoms: string[];
  stages: Stage[];
  caveat: string;
}

// Each sequence is a simplified reading of the cited staging scheme. See the
// Methods page for sources and limitations.
export const DISEASES: Disease[] = [
  {
    id: 'ad',
    name: "Alzheimer's disease",
    shortName: "Alzheimer's",
    protein: 'Tau tangles and amyloid-β plaques',
    stagingSystem: 'Braak neurofibrillary stages (1991)',
    description:
      'The most common cause of dementia. Tau tangles appear first in the entorhinal cortex, then spread through limbic memory circuits before reaching the wider cortex.',
    symptoms: ['Short-term memory loss', 'Getting lost in familiar places', 'Language and planning difficulty', 'Personality change in later stages'],
    stages: [
      { label: 'Braak I–II', summary: 'Starts in a small memory gateway, usually before symptoms show.', regions: ['entorhinal'] },
      { label: 'Braak III–IV', summary: 'Moves into areas for memory and emotion.', regions: ['hippocampus', 'amygdala', 'temporal'] },
      { label: 'Braak V–VI', summary: 'Spreads across the outer brain, reaching movement and vision areas last.', regions: ['frontal', 'parietal', 'occipital', 'motor'] },
    ],
    caveat: 'Amyloid follows a different pattern (Thal phases). This view shows tau, which tracks symptoms more closely.',
  },
  {
    id: 'pd',
    name: "Parkinson's disease",
    shortName: "Parkinson's",
    protein: 'α-synuclein (Lewy bodies)',
    stagingSystem: 'Braak α-synuclein stages (2003)',
    description:
      'Best known for tremor and slowed movement, which appear once dopamine neurons in the substantia nigra are lost. Lewy pathology is thought to start lower, in the medulla and olfactory bulb.',
    symptoms: ['Loss of smell and sleep changes (often years earlier)', 'Resting tremor', 'Slowed movement and rigidity', 'Cognitive change in later stages'],
    stages: [
      { label: 'Braak I–II', summary: 'Starts low in the brainstem and in the smell pathway.', regions: ['medulla', 'olfactory', 'pons'] },
      { label: 'Braak III–IV', summary: 'Reaches dopamine cells, and movement symptoms appear.', regions: ['nigra', 'amygdala', 'entorhinal', 'hippocampus'] },
      { label: 'Braak V–VI', summary: 'Spreads across the outer brain.', regions: ['temporal', 'frontal', 'parietal', 'motor'] },
    ],
    caveat:
      'Not every patient follows this bottom-up route. The striatum is hit functionally (it loses dopamine input) but is not a main site of Lewy pathology.',
  },
  {
    id: 'als',
    name: 'Amyotrophic lateral sclerosis',
    shortName: 'ALS',
    protein: 'TDP-43',
    stagingSystem: 'Brettschneider pTDP-43 stages (2013)',
    description:
      'Degenerates the neurons that control voluntary muscles, in both the motor cortex and the brainstem and spinal cord. In some patients it spreads into frontal and temporal regions.',
    symptoms: ['Muscle weakness and twitching', 'Trouble speaking or swallowing', 'Breathing difficulty', 'Behavior or language change in some patients'],
    stages: [
      { label: 'Stage 1', summary: 'Starts in areas that control movement.', regions: ['motor', 'medulla', 'pons'] },
      { label: 'Stage 2', summary: 'Moves into areas for planning and behavior.', regions: ['frontal'] },
      { label: 'Stage 3', summary: 'Reaches areas for touch and starting movements.', regions: ['parietal', 'striatum'] },
      { label: 'Stage 4', summary: 'Reaches areas for memory and language.', regions: ['temporal', 'hippocampus'] },
    ],
    caveat: 'Spinal cord involvement is central to ALS but sits outside this brain view.',
  },
  {
    id: 'hd',
    name: "Huntington's disease",
    shortName: "Huntington's",
    protein: 'Mutant huntingtin',
    stagingSystem: 'Vonsattel striatal grades (1985) plus imaging',
    description:
      'An inherited disorder that destroys the striatum first, which disrupts movement control and mood. Cortical thinning follows as the disease advances.',
    symptoms: ['Involuntary jerking movements (chorea)', 'Irritability and depression', 'Trouble with planning and focus', 'Difficulty walking and swallowing later'],
    stages: [
      { label: 'Grades 1–2', summary: 'Starts in the striatum, which helps begin movements.', regions: ['striatum'] },
      { label: 'Grade 3', summary: 'Striatal loss is severe, and the frontal and motor areas thin.', regions: ['frontal', 'motor', 'thalamus'] },
      { label: 'Grade 4', summary: 'Thinning spreads across the outer brain.', regions: ['parietal', 'occipital'] },
    ],
    caveat:
      'Vonsattel grades describe the striatum only. The cortical spread here comes from MRI studies and varies between patients.',
  },
];

export const DISEASE_BY_ID = Object.fromEntries(DISEASES.map((d) => [d.id, d])) as Record<DiseaseId, Disease>;

/** 0-based stage index at which a region first becomes involved, or -1. */
export function onsetStage(disease: Disease, region: RegionId): number {
  return disease.stages.findIndex((s) => s.regions.includes(region));
}

/** Plain name for a stage. Schemes that already number their stages keep their own label. */
export function stageName(disease: Disease, i: number): string {
  return disease.stages.length === 3 ? ['Early', 'Middle', 'Late'][i] : disease.stages[i].label;
}

/**
 * How many stages a region has been involved for, as a fraction of the disease's
 * full sequence (0..1). 0 means not involved yet. A newly involved region is always
 * 1/stages (the peach end of the ramp); only a region involved since the first stage,
 * viewed at the last stage, reaches 1 (rose). So the same color always means the same
 * number of stages involved, matching the "Newly affected → Affected longest" legend.
 */
export function burden(disease: Disease, region: RegionId, currentStage: number): number {
  const onset = onsetStage(disease, region);
  if (onset < 0 || onset > currentStage) return 0;
  return (currentStage - onset + 1) / disease.stages.length;
}

/** Soft peach (newly involved) deepening to rose (involved longest). */
export function heatColor(t: number): string {
  const stops: [number, [number, number, number]][] = [
    [0, [247, 205, 172]],
    [0.4, [238, 156, 120]],
    [0.7, [216, 100, 90]],
    [1, [168, 54, 76]],
  ];
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i];
    const [p0, c0] = stops[i - 1];
    if (t <= p1) {
      const k = (t - p0) / (p1 - p0);
      const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
      return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
  }
  return 'rgb(168, 54, 76)';
}
