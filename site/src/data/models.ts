export const models = [
  {
    id: 'tnbc',
    spots: [
      { name: 'Immune cell', x: 333, y: 136, ink: 'clay' },
      { name: 'Outer layer', x: 298, y: 232, ink: 'teal' },
      { name: 'Core', x: 213, y: 170, ink: 'plum' },
    ],
    alt: 'A breast cancer spheroid in section with immune cells at the rim.',
    name: 'Triple-negative breast cancer spheroids',
    question: 'Does PIN1 inhibition strengthen anti-PD-1 treatment in 3D tumours?',
    accent: 'var(--teal)',
  },
  {
    id: 'crpc',
    spots: [
      { name: 'Inner layer', x: 254, y: 172, ink: 'ochre' },
      { name: 'Centre', x: 213, y: 170, ink: 'ochre' },
      { name: 'Outer layer', x: 140, y: 105, ink: 'sage' },
    ],
    alt: 'Section through a prostate tumour spheroid showing its outer and inner cell layers.',
    name: 'Castration-resistant prostate cancer spheroids',
    question: 'Do new leads, including dual PARP-1/PDE4D2 inhibitors, stop resistant prostate cancer?',
    accent: 'var(--sage)',
  },
  {
    id: 'tcell',
    spots: [
      { name: 'Cell contact', x: 213, y: 170, ink: 'ochre' },
      { name: 'T cell', x: 128, y: 172, ink: 'clay' },
      { name: 'Tumour cell', x: 299, y: 164, ink: 'plum' },
    ],
    alt: 'A T cell with fine surface projections in contact with a larger tumour cell.',
    name: 'T cells',
    question: 'How does PIN1 shape T-cell activation and exhaustion?',
    accent: 'var(--clay)',
  },
  {
    id: 'microglia',
    spots: [
      { name: 'Cell body', x: 218, y: 166, ink: 'plum' },
      { name: 'Branch point', x: 289, y: 173, ink: 'plum' },
      { name: 'Fine processes', x: 112, y: 111, ink: 'plum' },
    ],
    alt: 'A microglial cell with branching processes extending from the cell body.',
    name: 'Microglia',
    question: 'Can small molecules calm NLRP3 inflammasome activation and nitrosative stress?',
    accent: 'var(--plum)',
  },
  {
    id: 'endothelium',
    spots: [
      { name: 'Enlarged cell', x: 292, y: 108, ink: 'ochre' },
      { name: 'Vessel wall', x: 159, y: 229, ink: 'teal' },
      { name: 'Flow', x: 221, y: 169, ink: 'teal' },
    ],
    alt: 'Vessel wall with an enlarged endothelial cell and a detail of the cell layer.',
    name: 'Endothelial cells',
    question: 'How do PIN1 and the NRF2/KEAP1 axis drive endothelial senescence?',
    accent: 'var(--ochre)',
  },
  {
    id: 'xenograft',
    spots: [
      { name: 'Graft edge', x: 276, y: 144, ink: 'ochre' },
      { name: 'Graft centre', x: 218, y: 170, ink: 'clay' },
      { name: 'Calliper', x: 357, y: 173, ink: 'copper' },
    ],
    alt: 'A graft in cross-section between the jaws of a calliper.',
    name: 'Xenograft models',
    question: 'Do the effects seen in cells hold up in a living organism?',
    accent: 'var(--copper)',
  },
] as const;

export type Model = typeof models[number];
