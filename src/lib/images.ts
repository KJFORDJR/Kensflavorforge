import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/*.{jpg,jpeg,png,webp,avif}');

/** Load a photo from src/assets/images by file name. Undefined if it isn't there. */
export async function loadImage(file: string): Promise<ImageMetadata | undefined> {
  const loader = images[`/src/assets/images/${file}`];
  return loader ? (await loader()).default : undefined;
}
