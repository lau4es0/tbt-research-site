/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Optional override for the hero model, for example a CDN copy of hero.glb. */
  readonly PUBLIC_MODEL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
