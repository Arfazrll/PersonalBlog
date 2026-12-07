'use server';

import { portfolioData } from '@/data/portfolio';

export async function getProjectImages(slug: string, _title?: string): Promise<string[]> {
    return portfolioData.projects.find(project => project.slug === slug)?.galleryImages ?? [];
}
