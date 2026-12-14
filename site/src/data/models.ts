export type ModelSpecimen = {
  id: string;
  index: string;
  name: string;
  modality: string;
  scale: string;
  question: string;
  readouts: [string, string, string];
  grantId?: string;
  grantLabel?: string;
  methodId?: string;
  methodLabel?: string;
  findingId?: string;
  findingLabel?: string;
  chapterId?: string;
  chapterLabel?: string;
  pdb?: string;
};

export const models: ModelSpecimen[] = [
  {
    id: 'tnbc',
    index: '01',
    name: 'Triple-negative breast cancer spheroids',
    modality: '3D spheroid co-culture',
    scale: '~300–500 µm',
    question: 'Does PIN1 inhibition strengthen anti-PD-1 treatment in 3D tumours?',
    readouts: ['Immune rim', 'Proliferating outer layer', 'Hypoxic core'],
    grantId: 'tubitak-3501',
    grantLabel: 'TÜBİTAK ARDEB 3501',
    methodId: 'spheroid',
    methodLabel: '3D tumour spheroids',
    pdb: '1PIN',
  },
  {
    id: 'crpc',
    index: '02',
    name: 'Castration-resistant prostate cancer spheroids',
    modality: '3D spheroid model',
    scale: '~300–500 µm',
    question: 'Do new leads, including dual PARP-1/PDE4D2 inhibitors, stop resistant prostate cancer?',
    readouts: ['Outer proliferative shell', 'Quiescent inner layer', 'Core penetration'],
    grantId: 'tuseb-b',
    grantLabel: 'TÜSEB B',
    methodId: 'spheroid',
    methodLabel: '3D tumour spheroids',
    pdb: '4UND',
  },
  {
    id: 'tcell',
    index: '03',
    name: 'T cells',
    modality: 'Immune co-culture',
    scale: '~10 µm',
    question: 'How does PIN1 shape T-cell activation and exhaustion?',
    readouts: ['T-cell activation', 'Exhaustion markers', 'Tumour–T-cell contact'],
    grantId: 'tuseb-a4',
    grantLabel: 'TÜSEB A4',
    methodId: 'cytometry',
    methodLabel: 'Flow cytometry',
    pdb: '1PIN',
  },
  {
    id: 'microglia',
    index: '04',
    name: 'Microglia',
    modality: 'Neuroinflammation model',
    scale: '~20–50 µm',
    question: 'Can small molecules calm NLRP3 inflammasome activation and nitrosative stress?',
    readouts: ['NLRP3 inflammasome', 'IL-1β secretion', 'Nitrosative stress'],
    grantId: 'tubitak-1002',
    grantLabel: 'TÜBİTAK 1002',
    findingId: 'nlrp3',
    findingLabel: 'NLRP3 finding',
    pdb: '7ALV',
  },
  {
    id: 'endothelium',
    index: '05',
    name: 'Endothelial cells',
    modality: 'Vascular senescence model',
    scale: '~30–60 µm',
    question: 'How do PIN1 and the NRF2/KEAP1 axis drive endothelial senescence?',
    readouts: ['Senescent morphology', 'PIN1–NRF2–KEAP1 axis', 'Antioxidant response'],
    grantId: 'tubitak-2515',
    grantLabel: 'TÜBİTAK COST 2515',
    pdb: '3WN7',
  },
  {
    id: 'xenograft',
    index: '06',
    name: 'Xenograft models',
    modality: 'In vivo preclinical',
    scale: '~5–15 mm',
    question: 'Do the effects seen in cells hold up in a living organism?',
    readouts: ['Tumour volume kinetics', 'Systemic tolerability', 'In vivo validation'],
    chapterId: 'validation',
    chapterLabel: 'Translational validation',
  },
];

export type Model = ModelSpecimen;
