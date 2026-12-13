export type Method = {
  id: string;
  name: string;
  question: string;
  stages: string[];
  usedIn: string[];
  art: 'cytometry' | 'blot' | 'spheroid' | 'docking';
};

// Only cite a paper under "Used in" when the technique is documented there.
// The other two stories point to a related question or a funded project.
export const methods: Method[] = [
  {
    id: 'cytometry',
    name: 'Flow cytometry',
    question: 'How many cells are dying, and how can we tell?',
    stages: [
      'A dying cell can expose a lipid that usually faces inward. A fluorescent marker makes that change visible.',
      'Cells pass through a laser beam one by one. A second signal tells us whether the membrane still keeps a dye out.',
      'Each dot represents one cell. Counting the dots with each combination of signals helps us distinguish early signs of cell death from membrane damage.',
    ],
    usedIn: ['glioma', 'topo'],
    art: 'cytometry',
  },
  {
    id: 'blot',
    name: 'Western blot',
    question: 'Is there more of this protein in the cell?',
    stages: [
      'Each lane holds proteins from a different sample. Smaller proteins generally travel farther through the gel.',
      'The pattern transfers to a membrane. An antibody picks out the protein we want to follow among dozens of bands.',
      'A darker band can also mean more sample went into that lane. We compare the target signal with a reference before drawing a conclusion.',
    ],
    usedIn: [],
    art: 'blot',
  },
  {
    id: 'spheroid',
    name: '3D tumour spheroids',
    question: 'Does a compound reach the cells at the centre of a tumour model?',
    stages: [
      'In a flat layer, every cell faces the surrounding liquid. In a spheroid, the outer cells stand between the liquid and the centre.',
      'A cross-section lets us trace a fluorescent signal from the outermost cells towards the core.',
      'A bright rim and a dim centre suggest uneven penetration. The signal tells us where the label went. Cell survival is a separate question.',
    ],
    usedIn: [],
    art: 'spheroid',
  },
  {
    id: 'docking',
    name: 'Molecular docking',
    question: 'Where could a small molecule fit on a protein?',
    stages: [
      'A fold in the protein forms a pocket. Its shape limits the space a molecule can occupy.',
      'Turning the same molecule changes which atoms face the pocket wall. Some positions would put two atoms in the same space.',
      'We compare the contacts in the remaining poses. Even the best fit is a prediction. Binding still needs an experimental test.',
    ],
    usedIn: ['cox', 'nlrp3'],
    art: 'docking',
  },
];

export const keys: Record<Method['art'], string[]> = {
  cytometry: ['Intact cell', 'Exposed lipid', 'Membrane damage'],
  blot: ['Sample proteins', 'Target protein', 'Reference'],
  spheroid: ['Outer cells', 'Inner cells', 'Fluorescent label'],
  docking: ['Protein pocket', 'Small molecule', 'Possible contact'],
};
