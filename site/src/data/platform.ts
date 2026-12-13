// The Discovery Engine: scales, the closed-loop circuit and the four research tracks.
// Wording follows the group's own description (December 2026).

import type { Track } from './publications';

export type ScaleStop = { exponent: number; label: string; title: string; items: string[] };

export const scaleStops: ScaleStop[] = [
  {
    exponent: -10,
    label: '10⁻¹⁰ m',
    title: 'Small molecules',
    items: ['Natural product-derived and synthetic small molecules', 'ADMET prediction'],
  },
  {
    exponent: -9,
    label: '10⁻⁹ m',
    title: 'Protein–protein interactions',
    items: ['KEAP1–NRF2 and PIN1–NRF2 interfaces', 'Molecular docking and molecular dynamics'],
  },
  {
    exponent: -6,
    label: '10⁻⁶ m',
    title: 'Cell states',
    items: ['Ferroptosis: GPX4/GSH and lipid ROS', 'Microglial NLRP3 activation', 'Endothelial senescence'],
  },
  {
    exponent: -3,
    label: '10⁻³ m',
    title: 'Tissue models',
    items: ['TNBC and CRPC 3D spheroids', 'T-cell and anti-PD-1 bioassays', 'Xenograft and fermentation models'],
  },
];

export type NodeId =
  | 'ppi'
  | 'dock'
  | 'admet'
  | 'omics'
  | 'spheroid'
  | 'assay'
  | 'flow'
  | 'preclinical';

export type CircuitNode = { id: NodeId; rail: 'silico' | 'wet'; label: string; lines: [string, string?] };

export const circuitNodes: CircuitNode[] = [
  { id: 'ppi', rail: 'silico', label: 'PPI & target mapping', lines: ['PPI & target', 'mapping'] },
  { id: 'dock', rail: 'silico', label: 'Docking & MD', lines: ['Docking', '& MD'] },
  { id: 'admet', rail: 'silico', label: 'ADMET & repositioning', lines: ['ADMET &', 'repositioning'] },
  { id: 'omics', rail: 'silico', label: 'Transcriptomics', lines: ['Transcriptomics'] },
  { id: 'spheroid', rail: 'wet', label: '2D/3D spheroids & co-culture', lines: ['2D/3D spheroids', '& co-culture'] },
  { id: 'assay', rail: 'wet', label: 'Ferroptosis & NLRP3 assays', lines: ['Ferroptosis &', 'NLRP3 assays'] },
  { id: 'flow', rail: 'wet', label: 'Flow cytometry & biophysics', lines: ['Flow cytometry', '& biophysics'] },
  { id: 'preclinical', rail: 'wet', label: 'Preclinical & fermentation', lines: ['Preclinical &', 'fermentation'] },
];

/** Feedback loops between the rails: each pairs an in silico step with a wet-lab step. */
export const loops: { id: string; from: NodeId; to: NodeId }[] = [
  { id: 'l1', from: 'dock', to: 'spheroid' },
  { id: 'l2', from: 'admet', to: 'assay' },
  { id: 'l3', from: 'omics', to: 'flow' },
  { id: 'l4', from: 'preclinical', to: 'ppi' },
];

export type TrackDef = {
  id: Track;
  label: string;
  summary: string;
  nodes: NodeId[];
  loops: string[];
  plots: PlotId[];
};

export type PlotId = 'rmsd' | 'dose' | 'ros' | 'penetration';

export const tracks: TrackDef[] = [
  {
    id: 'ferroptosis',
    label: 'Cancer & ferroptosis',
    summary:
      'Lead compounds against prostate cancer and its castration-resistant forms, including ferroptosis-inducing leads and dual PARP-1/PDE4D2 inhibitors.',
    nodes: ['dock', 'admet', 'spheroid', 'assay', 'flow', 'preclinical'],
    loops: ['l1', 'l2'],
    plots: ['dose', 'ros'],
  },
  {
    id: 'immuno',
    label: 'Immuno-oncology & 3D spheroids',
    summary: 'PIN1 inhibition with anti-PD-1 in 3D triple-negative breast cancer spheroids, and PIN1 in T-cell activation and exhaustion.',
    nodes: ['ppi', 'dock', 'spheroid', 'flow', 'preclinical'],
    loops: ['l1', 'l4'],
    plots: ['penetration'],
  },
  {
    id: 'neuro',
    label: 'Neuroinflammation & NLRP3',
    summary:
      'Microglial NLRP3 inflammasome activation, nitrosative stress and NRF2 responses, with KEAP1–NRF2 modulation by drug repositioning in multiple sclerosis.',
    nodes: ['ppi', 'dock', 'admet', 'assay', 'omics'],
    loops: ['l2', 'l3'],
    plots: ['dose'],
  },
  {
    id: 'vascular',
    label: 'Vascular aging & PPI',
    summary: 'PIN1 and the NRF2/KEAP1 axis in endothelial senescence, and protein–protein interactions as drug targets.',
    nodes: ['ppi', 'dock', 'omics', 'flow'],
    loops: ['l3', 'l4'],
    plots: ['rmsd'],
  },
];

export const plots: { id: PlotId; title: string; x: string; y: string }[] = [
  { id: 'rmsd', title: 'MD trajectory RMSD', x: 'Simulation time', y: 'RMSD' },
  { id: 'dose', title: 'Dose–response, IC₅₀', x: 'log [compound]', y: 'Response' },
  { id: 'ros', title: 'Lipid ROS histogram', x: 'Probe intensity', y: 'Events' },
  { id: 'penetration', title: 'Spheroid penetration profile', x: 'Distance from rim', y: 'Signal' },
];
