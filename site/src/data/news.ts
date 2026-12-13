// News and memories from the former Wix blog (last post May 2025).

export type Feature = { date: string; label: string; title: string; text: string; image: string; alt: string; width: number; height: number };
export type NewsItem = { date: string; label: string; title: string; text: string };

export const featured: Feature[] = [
  {
    date: '2025-05-04',
    label: 'May 2025',
    title: 'Welcome back from Poland',
    text: "A barbecue to celebrate Prof. Tümer's return from her research stay in Kraków.",
    image: '/img/bbq.webp',
    alt: 'Group members and families around an outdoor table at a barbecue',
    width: 1200,
    height: 800,
  },
  {
    date: '2024-09-17',
    label: 'September 2024',
    title: 'M.Sc. defense: Hazal Nazlıcan Atalay',
    text: 'Selagibenzophenone B derivatives as PARP-1 inhibitors in the treatment of castration-resistant prostate cancer.',
    image: '/img/defense.webp',
    alt: 'Group members in front of the projected thesis title after the defense',
    width: 1200,
    height: 800,
  },
];

export const news: NewsItem[] = [
  { date: '2025-01-09', label: 'Jan 2025', title: 'A HOT article in RSC Medicinal Chemistry', text: "Our work on isothiocyanate derivatives was selected among the journal's HOT articles." },
  { date: '2024-12-31', label: 'Dec 2024', title: '2024 in review', text: 'Four new articles, internships for our undergraduates, and many new projects accepted.' },
  { date: '2024-09-17', label: 'Sep 2024', title: 'First TÜSEB A1-01 project at ÇOMÜ', text: "Erol Kestek's project on a fluorene compound and Wnt/β-catenin-mediated microglial polarization was accepted under TÜSEB A1-01." },
  { date: '2024-08-07', label: 'Aug 2024', title: 'NAWA Stanisław Ulam award', text: 'Prof. Tümer was awarded the Ulam Programme for research at Jagiellonian University, Kraków, hosted by Dr. Anna Grochot-Przęczek.' },
  { date: '2024-07-29', label: 'Jul 2024', title: 'SelB-1 published', text: 'A dual topoisomerase I/II inhibitor, published in ACS Bio & Med Chem Au.' },
  { date: '2024-07-25', label: 'Jul 2024', title: 'Erasmus+ in Vienna', text: 'Harun Efe Bozaslan joined the Upper Airway Research Laboratory at the Medical University of Vienna.' },
  { date: '2024-07-24', label: 'Jul 2024', title: 'Internship in medical genetics', text: 'Erol Kestek interned at the Medical Genetics Laboratory, Ümraniye Training and Research Hospital, University of Health Sciences.' },
];

export const memories = {
  image: '/img/memories.webp',
  width: 1464,
  height: 823,
  alt: 'A collage of group photos from the lab, events and celebrations over the years',
  caption: 'Lab days, conferences, graduations and dinners together.',
} as const;
