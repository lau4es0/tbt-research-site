// Key findings, taken only from the abstracts of the group's own published papers
// as indexed on PubMed. No figure, value or claim here goes beyond its abstract.
// Compounds are named only where the published name is public (SelB-1, KPT-6566,
// sulforaphane, ADT-OH); in-house series codes are described, not printed.

export type Finding = {
  id: 'h2s' | 'cox' | 'topo' | 'pin1' | 'nlrp3' | 'glioma' | 'nsaid';
  /** Short label for the diagram. */
  label: string;
  /** The finding itself, in one or two sentences. */
  text: string;
  /** Numbers as the abstract reports them; omitted where the abstract gives none. */
  values?: { v: string; of: string }[];
  journal: string;
  year: number;
  doi: string;
  pmid: string;
};

export const findings: Finding[] = [
  {
    id: 'pin1',
    label: 'KPT-6566 disrupts the interaction between PIN1 and NRF2',
    text:
      'Alongside KEAP1, PIN1 also interacts with NRF2. A phosphorylated NRF2 peptide binds to the WW domain of PIN1. Of the inhibitors tested, KPT-6566 disrupted this interaction most strongly by modifying PIN1 covalently.',
    values: [{ v: '0.3–1.4 µM', of: 'KPT-6566 against the PIN1–NRF2 interaction' }],
    journal: 'Scientific Reports',
    year: 2025,
    doi: '10.1038/s41598-025-89342-0',
    pmid: '40087364',
  },
  {
    id: 'topo',
    label: 'SelB-1 inhibits both topoisomerases without triggering apoptosis',
    text:
      'SelB-1 held back the growth and migration of prostate cancer cells while leaving healthy cells largely alone, and inhibited topoisomerase I and II both. It set off no apoptosis: autophagic genes and lipid peroxidation rose while glutathione fell, which points to a ferroptosis-like death.',
    journal: 'ACS Bio & Med Chem Au',
    year: 2024,
    doi: '10.1021/acsbiomedchemau.4c00027',
    pmid: '39184056',
  },
  {
    id: 'nlrp3',
    label: 'Strigolactone analogues reduce IL-1β release in microglia',
    text:
      'Every strigolactone analogue tested cut NLRP3-driven IL-1β release from mouse microglia, and two were already effective at low micromolar doses. One analogue stood apart in turning up the NRF2-driven enzymes instead.',
    values: [{ v: '1.02 µM', of: 'lowest IC₅₀ for iNOS-linked nitric oxide release' }],
    journal: 'ACS Bio & Med Chem Au',
    year: 2024,
    doi: '10.1021/acsbiomedchemau.3c00063',
    pmid: '38911910',
  },
  {
    id: 'h2s',
    label: 'Hydrogen sulfide, released slowly',
    text:
      'A series of dithiolethiones gave off more hydrogen sulfide than the ADT-OH standard, and gave it off slowly. The methionine derivative was the most potent of the set on MCF-7 breast cancer cells and, at twice that dose, kept colonies from forming.',
    values: [
      { v: '38.9 µM', of: 'IC₅₀ on MCF-7 cells' },
      { v: '81.8%', of: 'fewer colonies at twice the IC₅₀' },
    ],
    journal: 'Molecular Diversity',
    year: 2026,
    doi: '10.1007/s11030-026-11635-x',
    pmid: '42503054',
  },
  {
    id: 'cox',
    label: 'COX-2 selectivity from a sulforaphane scaffold',
    text:
      'Isothiocyanates designed after sulforaphane picked out COX-2 over COX-1 by three orders of magnitude, released hydrogen sulfide as slowly as sulforaphane itself, and were not cytotoxic to macrophages at low doses.',
    values: [{ v: '2611', of: 'COX-2 selectivity index of the best compound' }],
    journal: 'RSC Medicinal Chemistry',
    year: 2025,
    doi: '10.1039/d4md00495g',
    pmid: '39507615',
  },
  {
    id: 'glioma',
    label: 'Brain tumour cells stopped before they divide',
    text:
      'Two strigolactone analogues held back human brain tumour cell growth at low concentrations, arrested the cells in G1 and brought on apoptosis, with Bax and caspase-3 up and Bcl-2 down.',
    journal: 'ACS Chemical Neuroscience',
    year: 2022,
    doi: '10.1021/acschemneuro.1c00702',
    pmid: '35138812',
  },
  {
    id: 'nsaid',
    label: 'What can two centuries of anti-inflammatory drugs teach oncology?',
    text:
      'From salicylate-bearing willow leaves to the rise and fall of highly selective COX-2 inhibitors and today’s dual-acting molecules, this review traces the line and asks what it offers oncology, with inflammation as the mechanism chronic diseases share.',
    journal: 'J Cancer Research and Clinical Oncology',
    year: 2023,
    doi: '10.1007/s00432-022-04187-8',
    pmid: '35876951',
  },
];
