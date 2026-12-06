'use server';

import { galleryImages, type GalleryImage } from '@/lib/portfolio-images';
export type { GalleryImage } from '@/lib/portfolio-images';

export async function getAllGalleryImages(): Promise<GalleryImage[]> {
    return galleryImages;
}
