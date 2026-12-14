// Facts about the group as a whole. Every value here comes from the group's
// former Wix site or from the group itself (December 2026).

export const site = {
  name: 'TBT Research Group',
  url: 'https://tbtresearch.org',
  motto: 'Thoughts become things',
  department: 'Department of Molecular Biology and Genetics',
  university: 'Çanakkale Onsekiz Mart University',
  universityShort: 'ÇOMÜ',
  email: 'tumertb@comu.edu.tr',
  instagram: 'https://www.instagram.com/tbtresearchgroup/',
  address: {
    building: 'ÇOBİLTUM, Science and Technology Application and Research Center',
    floor: '1st floor',
    campus: 'Terzioğlu Campus',
    postalCode: '17020',
    city: 'Çanakkale',
    country: 'TR',
  },
  publicationsSince: 2007,
  // The institution's own Turkish names, for the footer colophon.
  colophonTr: 'Çanakkale Onsekiz Mart Üniversitesi, Moleküler Biyoloji ve Genetik Bölümü, ÇOBİLTUM',
  heroTitle: 'Small molecules, natural products & 3D cell models against cancer and chronic inflammation.',
  lead:
    'We study how natural product-derived and synthetic compounds act on chronic disease, combining in vitro and in vivo assays with multi-omic tools, in silico modelling and ADMET.',
  description:
    'TBT Research Group at Çanakkale Onsekiz Mart University studies natural product-derived and synthetic small molecules against cancer and chronic inflammation, with in vitro and in vivo models, 3D spheroids, multi-omics, in silico modelling and ADMET.',
  // Verified profiles of the lab leader. Google Scholar and ORCID are the ids
  // listed on her own ÇOMÜ AVESİS page; PubMed stays as a standing search.
  profiles: [
    { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=mEli7LwAAAAJ' },
    { label: 'ORCID', href: 'https://orcid.org/0000-0002-1740-4867' },
    { label: 'AVESİS', href: 'https://avesis.comu.edu.tr/tumertb' },
    { label: 'ResearchGate', href: 'https://www.researchgate.net/profile/Tugba-Tumer-2' },
    { label: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov/?term=Boyunegmez+Tumer+T' },
  ],
} as const;

export const mission = {
  statement:
    'We work to understand chronic diseases and to find new ways to treat them, starting from the anticancer potential of lead compounds.',
  methods: [
    {
      title: 'In vitro & in vivo models',
      text: 'Our studies combine in vitro and in vivo work, with a particular interest in prostate cancer, including its castration-resistant forms.',
    },
    {
      title: 'Multi-omic & in silico ADMET',
      text: 'We look for new molecular mechanisms and therapeutic targets with multi-omic tools, in silico modelling and ADMET analysis.',
    },
    {
      title: 'International research network',
      text: 'The group is interdisciplinary, with a strong network of partnerships with international research institutions.',
    },
  ],
} as const;

export type ResearchArea = { title: string; text: string; paper?: { label: string; doi: string } };

// The five lines of work from the former research index.
export const researchAreas: ResearchArea[] = [
  {
    title: 'Anticancer lead compounds',
    text: 'Compounds with anticancer potential, with particular attention to prostate cancer and its castration-resistant forms. Recent work extends to breast cancer and malignant mesothelioma models.',
    paper: { label: 'SelB-1, a dual topoisomerase I/II inhibitor (2024)', doi: '10.1021/acsbiomedchemau.4c00027' },
  },
  {
    title: 'Chronic inflammation',
    text: 'How natural product-derived and synthetic small molecules act on chronic inflammatory conditions: NLRP3 inflammasome activation in microglia, nitrosative stress and NRF2-driven antioxidant responses.',
    paper: { label: 'Strigolactones, NLRP3 and the Mox phenotype (2024)', doi: '10.1021/acsbiomedchemau.3c00063' },
  },
  {
    title: 'Natural & fermented products',
    text: 'Bioactivity and toxicity of natural and synthetic compounds, with a focus on fermented foods and ingredients, from fermented spirulina to protein-rich fungal biomass grown on food waste.',
    paper: { label: 'Spirulina-based fermented products (2025)', doi: '10.1016/j.algal.2025.103948' },
  },
  {
    title: 'Spheroid models & biocompatibility',
    text: 'New spheroid models, small molecule biocompatibility studies, and biocompatibility assessment of biomaterials and nanoparticles.',
  },
  {
    title: 'Computational discovery',
    text: 'Multi-omic tools, in silico modelling and ADMET for rational lead discovery, with protein–protein interactions such as KEAP1–NRF2 and PIN1–NRF2 as drug targets.',
    paper: { label: 'PIN1–NRF2 interactions, computational and biophysical (2025)', doi: '10.1038/s41598-025-89342-0' },
  },
];

export const nav = [
  { href: '#platform', label: 'Platform' },
  { href: '#findings', label: 'Findings' },
  { href: '#work', label: 'Publications' },
  { href: '#people', label: 'Team' },
  { href: '/methods/', label: 'Methods' },
  { href: '#contact', label: 'Contact' },
] as const;

/** A prefilled mailto per audience, so the PI can sort what arrives. */
export const mailto = (subject: string) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
