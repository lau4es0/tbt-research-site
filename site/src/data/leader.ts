// The lab leader's biography and career, from the former Wix site.

export const leader = {
  name: 'Prof. Dr. Tuğba Boyuneğmez Tümer',
  role: 'Professor of Biochemistry, Department of Molecular Biology and Genetics, Çanakkale Onsekiz Mart University',
  photo: '/img/tumer.webp',
  bio: [
    'Prof. Tümer established her team at ÇOMÜ to investigate how natural product-derived and synthetic small molecules act on chronic inflammatory conditions.',
    'The group develops pharmacological lead compounds for the prevention and treatment of chronic diseases, particularly cancer and inflammation, bringing together in vitro and in vivo assays, multi-omic tools, and in silico modelling with ADMET.',
  ],
  support:
    "The group's research is supported by TÜBİTAK and TÜSEB, the Health Institutes of Türkiye, and the group takes part in COST Action CA20121 (BenBedPhar).",
  timeline: [
    { when: '2004', what: 'M.Sc.', where: 'Middle East Technical University, Ankara' },
    { when: '2009', what: 'Ph.D.', where: 'Middle East Technical University, Ankara' },
    {
      when: '2013–2014',
      what: 'Postdoctoral researcher',
      where: 'NIH-funded International Research Training Center for Botanicals and Metabolic Syndrome, Rutgers University, New Jersey',
    },
    { when: '2020–2023', what: 'Scientific Commissioner', where: 'Scientific Research Coordination Unit, ÇOMÜ' },
    { when: '2021–2024', what: 'Dean, Faculty of Applied Sciences', where: 'Also University Executive Board member and Senate member' },
    {
      when: '2024',
      what: 'NAWA Stanisław Ulam Programme',
      where: 'Pin1–Nrf2–Keap1 axis in premature senescence and physiological aging of endothelial cells, Jagiellonian University, Kraków',
    },
  ],
} as const;
