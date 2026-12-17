import {publications} from './publications';

function article(key: string) {
  const paper = publications.find(item => item.key === key);
  if (!paper) throw new Error(`Missing gallery reference: ${key}`);
  return 'https://doi.org/' + paper.doi;
}

// Focal points preserve the subject when a narrow screen crops the illustration.
// Related papers document the findings, not the origin of these watercolours.
export const works = [
  {
    file: "microglia.jpg", width: 1536, height: 1024, x: 30, y: 56,
    title: "microTitle", note: "microNote", alt: "microAlt",
    question: "microAsk", answer: "microReply",
    study: {href: article("tumer2024strigolactones"), label: "microSource"},
  },
  {
    file: "cells.webp", width: 1536, height: 1024, x: 47, y: 49,
    title: "cellStudy", note: "migrationNote", alt: "cellAlt",
    question: "cellAsk", answer: "cellReply",
    study: {href: article("tumer2024selb1"), label: "cellSource"},
  },
  {
    file: "spheroid.jpg", width: 1536, height: 1024, x: 42, y: 42,
    title: "sphereTitle", note: "sphereNote", alt: "sphereAlt",
    question: "edgeAsk", answer: "edgeReply",
    study: null,
  },
  {
    file: "prostate.webp", width: 1448, height: 1086, x: 49, y: 29,
    title: "tissueTitle", note: "glandNote", alt: "tissueAlt",
    question: "stainAsk", answer: "stainReply",
    study: null,
  },
] as const;
