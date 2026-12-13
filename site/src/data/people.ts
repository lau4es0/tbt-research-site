// Current and former members, as the group gave them (December 2026).
// Photos live in public/img/.

export type Role = 'faculty' | 'phd' | 'msc';

export type Member = { name: string; title: string; role: Role; photo: string; width: number; height: number };
export type FormerMember = { name: string; note?: string };

export const members: Member[] = [
  { name: 'Tuğba Boyuneğmez Tümer', title: 'Prof. Dr.', role: 'faculty', photo: '/img/tumer.webp', width: 720, height: 900 },
  { name: 'Seda Kulabaş', title: 'Asst. Prof.', role: 'faculty', photo: '/img/kulabas.webp', width: 480, height: 480 },
  { name: 'Arzu Dalyancı', title: 'Ph.D. candidate', role: 'phd', photo: '/img/dalyanci.webp', width: 480, height: 480 },
  { name: 'Eren Metiner', title: 'M.Sc. student', role: 'msc', photo: '/img/metiner.webp', width: 480, height: 480 },
  { name: 'Harun Efe Bozaslan', title: 'M.Sc. student', role: 'msc', photo: '/img/bozaslan.webp', width: 480, height: 480 },
  { name: 'Erol Kestek', title: 'M.Sc. student', role: 'msc', photo: '/img/kestek.webp', width: 480, height: 480 },
  { name: 'Zeynep Çapraz', title: 'M.Sc. student', role: 'msc', photo: '/img/capraz.webp', width: 480, height: 480 },
];

export const formerMembers: FormerMember[] = [
  { name: 'Dr. Adem Özleyen', note: '2017–2020' },
  { name: 'Yakup Berkay Yılmaz', note: 'Ph.D. candidate, 2018–2023' },
  { name: 'Zeynep Özlem Çınar', note: 'Ph.D. candidate, 2019–2023' },
  { name: 'Serhat Dönmez', note: 'Ph.D. candidate, 2021–2023' },
  { name: 'Hazal Nazlıcan Atalay', note: 'Ph.D. candidate' },
  { name: 'Orçun Yıldırım', note: 'M.Sc., graduated' },
];

export const roleFilters: { id: 'all' | Role; label: string }[] = [
  { id: 'all', label: 'Everyone' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'phd', label: 'Ph.D.' },
  { id: 'msc', label: 'M.Sc.' },
];
