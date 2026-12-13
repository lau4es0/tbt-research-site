// Funded research, as the group described it (December 2026).
// Privacy: no budgets, internal timelines, draft or pending proposals,
// cell-line inventories or unpublished compound codes belong in this file.

import type { Track } from './publications';

export type Funder = 'tubitak' | 'tuseb' | 'cost-bap' | 'mentorship';

export type Grant = {
  id: string;
  programme: string;
  code?: string;
  title: string;
  /** Title with HTML italics for species names. */
  titleHtml?: string;
  funders: Funder[];
  tracks: Track[];
  targets: string[];
  status?: 'Active' | 'Concluded';
  note?: string;
};

export const grants: Grant[] = [
  {
    id: 'tubitak-1001',
    programme: 'TÜBİTAK 1001',
    code: '226S207',
    title:
      'Non-covalent modulation of the KEAP1–NRF2 protein–protein interaction through drug repositioning: a new molecular strategy in multiple sclerosis pathogenesis',
    funders: ['tubitak'],
    tracks: ['neuro', 'vascular'],
    targets: ['KEAP1', 'NRF2'],
    status: 'Active',
  },
  {
    id: 'tubitak-2515',
    programme: 'TÜBİTAK COST 2515',
    code: '125Z832',
    title: 'PIN1 in endothelial senescence and the NRF2/KEAP1 axis, within COST Action CA20121 BenBedPhar',
    funders: ['tubitak', 'cost-bap'],
    tracks: ['vascular'],
    targets: ['PIN1', 'NRF2', 'KEAP1'],
    status: 'Active',
    note: 'COST Action CA20121, BenBedPhar: bench to bedside transition for pharmacological regulation of NRF2 in noncommunicable diseases',
  },
  {
    id: 'tubitak-3501',
    programme: 'TÜBİTAK ARDEB 3501',
    code: '225S308',
    title: 'PIN1 inhibitors combined with anti-PD-1 in 3D triple-negative breast cancer spheroids',
    funders: ['tubitak'],
    tracks: ['immuno'],
    targets: ['PIN1', 'PD-1'],
  },
  {
    id: 'tubitak-1002',
    programme: 'TÜBİTAK 1002',
    code: '125S547',
    title: 'β-catenin-mediated modulation of microglial NLRP3 by novel fluorene compounds',
    funders: ['tubitak'],
    tracks: ['neuro'],
    targets: ['NLRP3', 'β-catenin'],
  },
  {
    id: 'tuseb-b',
    programme: 'TÜSEB B',
    code: '22842',
    title: 'Dual PARP-1/PDE4D2 inhibitors for castration-resistant prostate cancer',
    funders: ['tuseb'],
    tracks: ['ferroptosis'],
    targets: ['PARP-1', 'PDE4D2'],
  },
  {
    id: 'tuseb-a4',
    programme: 'TÜSEB A4',
    title: 'PIN1 in T-cell activation and exhaustion',
    funders: ['tuseb'],
    tracks: ['immuno'],
    targets: ['PIN1'],
  },
  {
    id: 'tuseb-a',
    programme: 'TÜSEB A',
    code: '38377',
    title: 'Triarylbenzophenone derivatives as ferroptosis-inducing leads in prostate cancer',
    funders: ['tuseb'],
    tracks: ['ferroptosis'],
    targets: ['GPX4'],
  },
  {
    id: 'bap-fhd',
    programme: 'BAP Rapid Support',
    code: 'FHD-2026-5666',
    title: 'Chemical profiling and SEM micromorphology of Quercus infectoria galls',
    titleHtml: 'Chemical profiling and SEM micromorphology of <i>Quercus infectoria</i> galls',
    funders: ['cost-bap'],
    tracks: [],
    targets: [],
  },
  {
    id: 'mentorship',
    programme: 'Student mentorship',
    title: 'Student projects under TÜBİTAK 2209-B, TÜSEB A1 (42672) and BAP',
    funders: ['mentorship'],
    tracks: ['neuro'],
    targets: [],
    status: 'Concluded',
  },
];

export const funderFilters: { id: 'all' | Funder; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tubitak', label: 'TÜBİTAK' },
  { id: 'tuseb', label: 'TÜSEB' },
  { id: 'cost-bap', label: 'COST & BAP' },
  { id: 'mentorship', label: 'Student mentorship' },
];
