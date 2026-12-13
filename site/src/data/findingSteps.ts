import type { Finding } from './findings';

// Each diagram opens on its conclusion. These are readings of the published
// result, not time points, additional measurements or an experimental protocol.
export const findingSteps: Record<Finding['id'], [string, string][]> = {
  pin1: [
    ['Binding', 'The NRF2 peptide binds to the WW domain of PIN1.'],
    ['KPT-6566', 'KPT-6566 modifies PIN1 covalently.'],
    ['Release', 'The interaction between PIN1 and the NRF2 peptide breaks.'],
  ],
  topo: [
    ['Targets', 'Two enzymes are involved, topoisomerase I and topoisomerase II.'],
    ['SelB-1', 'SelB-1 inhibits both enzymes.'],
    ['Response', 'Lipid peroxidation rises and glutathione falls, without apoptosis.'],
  ],
  nlrp3: [
    ['NLRP3', 'Microglia release IL-1β when NLRP3 is active.'],
    ['Analogue', 'The researchers compared several strigolactone analogues.'],
    ['Less IL-1β', 'Every analogue tested reduced IL-1β release.'],
  ],
  h2s: [
    ['ADT-OH', 'The dashed curve represents the reference compound, ADT-OH.'],
    ['New series', 'The new compounds release hydrogen sulfide slowly.'],
    ['Compare', 'The series releases more hydrogen sulfide than ADT-OH.'],
  ],
  cox: [
    ['Reference', 'An index of 1 means equal activity against both enzymes.'],
    ['Log scale', 'Each major tick marks a tenfold increase in selectivity.'],
    ['COX-2', 'The highest COX-2 selectivity index was 2611.'],
  ],
  glioma: [
    ['Cell cycle', 'Cells normally move from G1 into S phase to copy their DNA.'],
    ['G1 arrest', 'The tumour cells stop in G1, before DNA replication.'],
    ['Apoptosis', 'Bax and caspase-3 rise while Bcl-2 falls.'],
  ],
  nsaid: [
    ['Willow', 'The review begins with the willow leaf, a source of salicylates.'],
    ['Salicylates', 'Salicylates are among the earliest anti-inflammatory drugs.'],
    ['COX-2', 'Later drugs selectively target COX-2.'],
    ['Dual action', 'The review considers dual-acting molecules as cancer leads.'],
  ],
};
