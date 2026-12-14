import { grants } from './grants';
import { publications, type Track } from './publications';
import { methods } from './methods';
import { structures } from './structures';

export const tracks: {id:Track;label:string;chapter:string}[] = [
  {id:'ferroptosis',label:'Cancer & ferroptosis',chapter:'mechanism'},
  {id:'immuno',label:'Immuno-oncology & 3D spheroids',chapter:'validation'},
  {id:'neuro',label:'Neuroinflammation & NLRP3',chapter:'mechanism'},
  {id:'vascular',label:'Vascular ageing & PPI',chapter:'target'},
];

type Chapter = {
  id: string; title: string; tech: string; body: string; mode: string; start: number;
  grant: string; method?: string; paper?: string; pdb: string;
};

const narrative: Chapter[] = [
  {
    id:'target', title:'Mapping the contact between proteins', tech:'Target and protein–protein interaction (PPI) architecture', mode:'Overview', start:0,
    body:'Where do two proteins meet? We map the non-covalent contacts between KEAP1 and NRF2, and between PIN1 and NRF2. Atomic structures also show us where small molecules bind to NLRP3 and PARP-1.',
    grant:'tubitak-1001', paper:'tumer2025pin1nrf2', pdb:'3WN7',
  },
  {
    id:'design', title:'Finding molecules that fit', tech:'Rational lead design and in silico screening', mode:'Pocket focus', start:.28,
    body:'Which molecules fit the pocket and stay there? We use docking and molecular dynamics to compare natural products, synthetic compounds and existing drugs. ADMET predictions help us decide which candidates to study further.',
    grant:'tuseb-b', method:'docking', pdb:'4UND',
  },
  {
    id:'mechanism', title:'What changes inside the cell', tech:'Interface dissection and mechanism', mode:'Cross-section', start:.56,
    body:'A cross-section reveals buried pockets that can change shape as proteins move. We ask how these interactions affect the GPX4/GSH defence against ferroptosis, ageing in blood vessels and NLRP3 activation in microglia.',
    grant:'tubitak-1002', paper:'tumer2024strigolactones', pdb:'7ALV',
  },
  {
    id:'validation', title:'Testing in 3D tumour models', tech:'3D tumour spheroids and translational validation', mode:'Peptide isolation', start:.82,
    body:'Does a molecular effect persist in a three-dimensional tumour? We study triple-negative breast cancer and castration-resistant prostate cancer in spheroids. Immune co-cultures, anti-PD-1 assays, flow cytometry and preclinical models help us assess the response.',
    grant:'tubitak-3501', method:'spheroid', pdb:'1PIN',
  },
];

export const chapters = narrative.map(({grant, paper, method, pdb, ...chapter}) => ({
  ...chapter,
  grant:grants.find(g=>g.id===grant)!,
  paper:publications.find(p=>p.key===paper),
  method:methods.find(m=>m.id===method),
  structure:structures.find(s=>s.id===pdb)!,
}));
