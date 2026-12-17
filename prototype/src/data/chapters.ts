import type {Key} from '../i18n/dict';

type Chapter = {
  id: string;
  name: Key;
  question: Key;
  body: Key;
  reading: Key;
  image: string | null;
  alt: Key | null;
  href: string;
  link: Key;
  related: Key | null;
};

export const chapters = {
  research: [
    {
      id: 'cancer', name: 'cancerArea', question: 'cancerQ',
      body: 'cancerBody', reading: 'cancerNote',
      image: "cells.webp", alt: "cellAlt",
      href: '/#in-vitro', link: 'toMigration', related: "cytometry",
    },
    {
      id: 'immune', name: 'immuneArea', question: 'immuneQ',
      body: 'immuneBody', reading: 'immuneNote',
      image: "spheroid.jpg", alt: "sphereAlt",
      href: '/methods/#methods-spheroid', link: 'toSpheroid', related: null,
    },
    {
      id: 'neuro', name: 'neuroArea', question: 'neuroQ',
      body: 'neuroBody', reading: 'inflammationFinding',
      image: "microglia.jpg", alt: "microAlt",
      href: '/#microglia', link: 'toMicro', related: "blot",
    },
    {
      id: 'vascular', name: 'vascularArea', question: 'vascularQ',
      body: 'vascularBody', reading: 'vascularNote',
      image: "contact.webp", alt: "surfaceAlt",
      href: '/#in-silico', link: 'toProtein', related: "docking",
    },
  ],
  methods: [
    {
      id: 'cytometry', name: 'cytometry', question: 'cytometryQ',
      body: 'cytometryA', reading: 'cytometryRead',
      image: null, alt: null,
      href: '/research/#research-cancer', link: 'cancerArea', related: null,
    },
    {
      id: 'blot', name: 'blot', question: 'blotQ',
      body: 'blotA', reading: 'blotRead',
      image: null, alt: null,
      href: '/research/#research-neuro', link: 'neuroArea', related: null,
    },
    {
      id: 'spheroid', name: 'spheroid', question: 'spheroidQ',
      body: 'spheroidA', reading: 'edgeReply',
      image: "spheroid.jpg", alt: "sphereAlt",
      href: '/research/#research-immune', link: 'immuneArea', related: null,
    },
    {
      id: 'docking', name: 'docking', question: 'dockingQ',
      body: 'dockingA', reading: 'dockingRead',
      image: "fold.webp", alt: "proteinStudy",
      href: '/#in-silico', link: 'toProtein', related: null,
    },
  ],
} as const satisfies Record<'research' | 'methods', readonly Chapter[]>;
