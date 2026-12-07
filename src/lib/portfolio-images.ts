import { portfolioData } from '@/data/portfolio';

export interface GalleryImage {
    src: string;
    filename: string;
    alt: string;
}

export const galleryImages: GalleryImage[] = portfolioData.projects.flatMap(project =>
    (project.galleryImages ?? []).map((src, index) => ({
        src,
        filename: `${project.title} ${index + 1}`,
        alt: project.title,
    }))
);
