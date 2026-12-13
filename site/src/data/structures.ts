// Structures the Mol* inspector can open. Every fact below was checked against
// the RCSB PDB entry pages on 12 December 2026.

export type StructureEntry = {
  id: string;
  title: string;
  organism: string;
  method: string;
  resolution: string;
  citation: string;
  /** Chain (auth_asym_id) to frame in Pocket focus when the entry has no small-molecule ligand. */
  pocketChain?: string;
  why: string;
};

export const structures: StructureEntry[] = [
  {
    id: '3WN7',
    title: 'Keap1 Kelch domain with the Nrf2 DLGex peptide',
    organism: 'Mus musculus',
    method: 'X-ray diffraction',
    resolution: '1.57 Å',
    citation: 'Fukutomi et al., Mol Cell Biol 34: 832–846 (2014)',
    pocketChain: 'M',
    why: 'The KEAP1–NRF2 interface targeted in the TÜBİTAK 1001 project.',
  },
  {
    id: '1PIN',
    title: 'Human PIN1 peptidyl-prolyl cis-trans isomerase',
    organism: 'Homo sapiens',
    method: 'X-ray diffraction',
    resolution: '1.35 Å',
    citation: 'Ranganathan et al., Cell 89: 875–886 (1997)',
    why: 'PIN1–NRF2 interactions, endothelial senescence and T-cell work.',
  },
  {
    id: '7ALV',
    title: 'Human NLRP3 NACHT domain with an inhibitor',
    organism: 'Homo sapiens',
    method: 'X-ray diffraction',
    resolution: '2.83 Å',
    citation: 'J Mol Biol 433: 167309 (2021)',
    why: 'Microglial NLRP3 inflammasome activation.',
  },
  {
    id: '4UND',
    title: 'Human PARP1 catalytic domain with talazoparib',
    organism: 'Homo sapiens',
    method: 'X-ray diffraction',
    resolution: '2.20 Å',
    citation: 'Thorsell et al., J Med Chem 60: 1262–1271 (2017)',
    why: 'Dual PARP-1/PDE4D2 inhibitors for castration-resistant prostate cancer.',
  },
];

export const representationModes = [
  { id: 'cartoon', label: 'Cartoon' },
  { id: 'surface', label: 'Molecular surface' },
  { id: 'pocket', label: 'Pocket focus' },
] as const;

export type RepresentationMode = (typeof representationModes)[number]['id'];
