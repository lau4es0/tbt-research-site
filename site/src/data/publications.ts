// The eleven selected papers (2022–2026) from the former site, with exact DOIs.
// Author lists come from PubMed records for the eight papers PubMed indexes.
// The other three keep `authors` empty until the group adds them; their BibTeX
// then lists the lab leader followed by "others".

export type Theme = 'cancer' | 'inflammation' | 'natural' | 'computational';
export type Track = 'ferroptosis' | 'immuno' | 'neuro' | 'vascular';
export type Quartile = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export type Author = { family: string; given: string };

export type Publication = {
  key: string;
  year: number;
  title: string;
  /** Title with HTML italics for species names; falls back to `title`. */
  titleHtml?: string;
  journal: string;
  quartile: Quartile;
  volume?: string;
  number?: string;
  pages?: string;
  note?: string;
  doi: string;
  pmid?: string;
  themes: Theme[];
  tracks: Track[];
  targets: string[];
  authors: Author[];
};

const TBT: Author = { family: 'Boyunegmez Tumer', given: 'Tugba' };

export const publications: Publication[] = [
  {
    key: 'tumer2026mesothelioma',
    year: 2026,
    title: 'Functional and transcriptomic characterization of the strigolactone analogs in malignant mesothelioma',
    journal: 'Functional & Integrative Genomics',
    quartile: 'Q2',
    volume: '26',
    number: '1',
    doi: '10.1007/s10142-026-02153-y',
    themes: ['cancer', 'natural'],
    tracks: ['ferroptosis'],
    targets: [],
    authors: [],
  },
  {
    key: 'tumer2026dithiolethione',
    year: 2026,
    title:
      'New 3H-1,2-dithiole-3-thione derivatives: design and synthesis, H₂S-release profile, in vitro anticancer activity, and in silico multi-target assessment',
    journal: 'Molecular Diversity',
    quartile: 'Q2',
    volume: '30',
    number: '6',
    pages: '10387–10416',
    doi: '10.1007/s11030-026-11635-x',
    pmid: '42503054',
    themes: ['cancer', 'inflammation', 'computational'],
    tracks: ['ferroptosis'],
    targets: ['COX-2', '5-LOX', 'iNOS'],
    authors: [
      { family: 'Altunsoy', given: 'Semra' },
      { family: 'Yılmaz', given: 'Yakup Berkay' },
      { family: 'Güngör', given: 'Tuğba' },
      { family: 'Atalay', given: 'Hazal Nazlıcan' },
      { family: 'Isaoğlu', given: 'Mine' },
      { family: 'Durdağı', given: 'Serdar' },
      { family: 'Ay', given: 'Mehmet' },
      TBT,
    ],
  },
  {
    key: 'tumer2026nrf2',
    year: 2026,
    title:
      'Interplay between NRF2 post-translational modifications and protein–protein interactions: perspectives from emerging structural and functional evidence',
    journal: 'Archives of Biochemistry and Biophysics',
    quartile: 'Q2',
    volume: '782',
    pages: '110847',
    doi: '10.1016/j.abb.2026.110847',
    pmid: '42097191',
    themes: ['inflammation', 'computational'],
    tracks: ['vascular', 'neuro'],
    targets: ['NRF2', 'KEAP1', 'PIN1'],
    authors: [
      { family: 'Ozleyen', given: 'Adem' },
      { family: 'Kulabas', given: 'Seda Savranoglu' },
      { family: 'Novak', given: 'Miroslav' },
      { family: 'Cichoń', given: 'Milena' },
      { family: 'Matas De Las Heras', given: 'Cristina' },
      { family: 'Honda', given: 'Tadashi' },
      { family: 'Doveston', given: 'Richard G.' },
      { family: 'Dinkova-Kostova', given: 'Albena T.' },
      { family: 'Grochot-Przeczek', given: 'Anna' },
      TBT,
    ],
  },
  {
    key: 'tumer2026stalebread',
    year: 2026,
    title: 'Valorization of stale bread into protein-rich biomass: an optimized Rhizopus oryzae fermentation strategy and characterization study',
    titleHtml:
      'Valorization of stale bread into protein-rich biomass: an optimized <i>Rhizopus oryzae</i> fermentation strategy and characterization study',
    journal: 'Letters in Applied Microbiology',
    quartile: 'Q4',
    volume: '79',
    number: '4',
    doi: '10.1093/lambio/ovag034',
    themes: ['natural'],
    tracks: [],
    targets: [],
    authors: [],
  },
  {
    key: 'tumer2025pin1nrf2',
    year: 2025,
    title: 'Identification and inhibition of PIN1–NRF2 protein–protein interactions through computational and biophysical approaches',
    journal: 'Scientific Reports',
    quartile: 'Q1',
    volume: '15',
    pages: '8907',
    doi: '10.1038/s41598-025-89342-0',
    pmid: '40087364',
    themes: ['computational', 'cancer'],
    tracks: ['immuno', 'vascular'],
    targets: ['PIN1', 'NRF2'],
    authors: [
      { family: 'Ozleyen', given: 'Adem' },
      { family: 'Duran', given: 'Gizem Nur' },
      { family: 'Donmez', given: 'Serhat' },
      { family: 'Ozbil', given: 'Mehmet' },
      { family: 'Doveston', given: 'Richard G.' },
      TBT,
    ],
  },
  {
    key: 'tumer2025isothiocyanate',
    year: 2025,
    title: 'Synthesis, in silico and bio-evaluation studies of new isothiocyanate derivatives with respect to COX inhibition and H₂S release profiles',
    journal: 'RSC Medicinal Chemistry',
    quartile: 'Q2',
    volume: '16',
    number: '2',
    pages: '732–746',
    note: 'Selected as a HOT article',
    doi: '10.1039/D4MD00495G',
    pmid: '39507615',
    themes: ['inflammation'],
    tracks: ['neuro'],
    targets: ['COX-1', 'COX-2'],
    authors: [
      { family: 'Yilmaz', given: 'Yakup Berkay' },
      { family: 'Güngör', given: 'Tuğba' },
      { family: 'Dönmez', given: 'Serhat' },
      { family: 'Atalay', given: 'Hazal Nazlıcan' },
      { family: 'Siyah', given: 'Pınar' },
      { family: 'Durdağı', given: 'Serdar' },
      { family: 'Ay', given: 'Mehmet' },
      TBT,
    ],
  },
  {
    key: 'tumer2025spirulina',
    year: 2025,
    title:
      'Optimizations related to the use of Lactobacillus helveticus, Kluyveromyces marxianus in monoculture and co-culture for production of Spirulina-based fermented products',
    titleHtml:
      'Optimizations related to the use of <i>Lactobacillus helveticus</i>, <i>Kluyveromyces marxianus</i> in monoculture and co-culture for production of Spirulina-based fermented products',
    journal: 'Algal Research',
    quartile: 'Q1',
    volume: '86',
    pages: '103948',
    doi: '10.1016/j.algal.2025.103948',
    themes: ['natural'],
    tracks: [],
    targets: [],
    authors: [],
  },
  {
    key: 'tumer2024selb1',
    year: 2024,
    title: 'Selagibenzophenone B and its derivatives: SelB-1, a dual topoisomerase I/II inhibitor identified through in vitro and in silico analyses',
    journal: 'ACS Bio & Med Chem Au',
    quartile: 'Q2',
    volume: '4',
    number: '4',
    pages: '178–189',
    doi: '10.1021/acsbiomedchemau.4c00027',
    pmid: '39184056',
    themes: ['cancer', 'natural'],
    tracks: ['ferroptosis'],
    targets: ['Topoisomerase I/II'],
    authors: [
      { family: 'Dönmez', given: 'Serhat' },
      { family: 'Lapinskaite', given: 'Ringaile' },
      { family: 'Atalay', given: 'Hazal Nazlican' },
      { family: 'Tokay', given: 'Esra' },
      { family: 'Kockar', given: 'Feray' },
      { family: 'Rycek', given: 'Lukas' },
      { family: 'Özbil', given: 'Mehmet' },
      TBT,
    ],
  },
  {
    key: 'tumer2024strigolactones',
    year: 2024,
    title: 'Effects of strigolactones on NLRP3 activation, nitrosative stress, and antioxidant Mox phenotype: in vitro and in silico evidence',
    journal: 'ACS Bio & Med Chem Au',
    quartile: 'Q2',
    volume: '4',
    number: '3',
    pages: '131–136',
    doi: '10.1021/acsbiomedchemau.3c00063',
    pmid: '38911910',
    themes: ['inflammation', 'natural'],
    tracks: ['neuro'],
    targets: ['NLRP3', 'iNOS', 'KEAP1', 'NRF2'],
    authors: [
      { family: 'Antika', given: 'Gizem' },
      { family: 'Cinar', given: 'Zeynep Özlem' },
      { family: 'Dönmez', given: 'Serhat' },
      { family: 'Seçen', given: 'Esma' },
      { family: 'Özbil', given: 'Mehmet' },
      { family: 'Prandi', given: 'Cristina' },
      TBT,
    ],
  },
  {
    key: 'tumer2023nsaids',
    year: 2023,
    title: 'Looking at NSAIDs from a historical perspective and their current status in drug repurposing for cancer treatment and prevention',
    journal: 'Journal of Cancer Research and Clinical Oncology',
    quartile: 'Q2',
    volume: '149',
    number: '5',
    pages: '2095–2113',
    doi: '10.1007/s00432-022-04187-8',
    pmid: '35876951',
    themes: ['cancer', 'inflammation'],
    tracks: ['ferroptosis'],
    targets: ['COX-2'],
    authors: [
      { family: 'Ozleyen', given: 'Adem' },
      { family: 'Yilmaz', given: 'Yakup Berkay' },
      { family: 'Donmez', given: 'Serhat' },
      { family: 'Atalay', given: 'Hazal Nazlıcan' },
      { family: 'Antika', given: 'Gizem' },
      TBT,
    ],
  },
  {
    key: 'tumer2022glioblastoma',
    year: 2022,
    title: 'Strigolactone analogs: two new potential bioactiphores for glioblastoma',
    journal: 'ACS Chemical Neuroscience',
    quartile: 'Q2',
    volume: '13',
    number: '5',
    pages: '572–580',
    doi: '10.1021/acschemneuro.1c00702',
    pmid: '35138812',
    themes: ['cancer', 'natural'],
    tracks: ['ferroptosis'],
    targets: ['Bcl-2'],
    authors: [
      { family: 'Antika', given: 'Gizem' },
      { family: 'Cinar', given: 'Zeynep Özlem' },
      { family: 'Seçen', given: 'Esma' },
      { family: 'Özbil', given: 'Mehmet' },
      { family: 'Tokay', given: 'Esra' },
      { family: 'Köçkar', given: 'Feray' },
      { family: 'Prandi', given: 'Cristina' },
      TBT,
    ],
  },
];

export const themeFilters: { id: 'all' | Theme; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'cancer', label: 'Cancer' },
  { id: 'inflammation', label: 'Inflammation' },
  { id: 'natural', label: 'Natural products' },
  { id: 'computational', label: 'Computational' },
];

// The quartile values above are not yet checked against Clarivate JCR, so the
// site does not show them. Set this to true once each value is verified.
export const SHOW_QUARTILES = false;

export const quartileFilters: { id: 'all' | Quartile; label: string }[] = [
  { id: 'all', label: 'All quartiles' },
  { id: 'Q1', label: 'Q1' },
  { id: 'Q2', label: 'Q2' },
  { id: 'Q3', label: 'Q3' },
  { id: 'Q4', label: 'Q4' },
];

// Journals the group has published in, from the former site's list (26).
export const journals: string[] = [
  'ACS Bio & Med Chem Au',
  'ACS Chemical Neuroscience',
  'Algal Research',
  'American Journal of Hematology',
  'Archives of Biochemistry and Biophysics',
  'Archives of Toxicology',
  'Biomolecules',
  'Bioresource Technology',
  'Computational Biology and Chemistry',
  'European Journal of Medicinal Chemistry',
  'Food Control',
  'Functional & Integrative Genomics',
  'Frontiers in Molecular Biosciences',
  'Frontiers in Pharmacology',
  'International Immunopharmacology',
  'Journal of Agricultural and Food Chemistry',
  'Journal of Ethnopharmacology',
  'Letters in Applied Microbiology',
  'Leukemia Research',
  'Molecular Diversity',
  'Molecules',
  'Phytochemistry',
  'Phytotherapy Research',
  'RSC Medicinal Chemistry',
  'Scientific Reports',
  'Trends in Food Science & Technology',
];
