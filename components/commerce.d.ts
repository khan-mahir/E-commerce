// components/commerce.d.ts
import type { CatalogData } from "../lib/types";
export function mount(
  root: HTMLElement,
  data: CatalogData,
): () => void;
