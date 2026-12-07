import { describe, expect, it, vi } from 'vitest';
import { portfolioData } from '@/data/portfolio';
import { galleryImages } from '@/lib/portfolio-images';
import { getAllGalleryImages } from '@/app/actions/getGalleryImages';
import { getProjectImages } from '@/app/actions/getProjectImages';
import { GET as galleryResponse } from '@/app/api/gallery/route';

vi.mock('next-intl/server', () => ({ getRequestConfig: (factory: unknown) => factory }));
import requestConfig from '@/i18n/request';

describe('static portfolio data', () => {
    it('keeps the English-only locale independent of request cookies and headers', async () => {
        const config = await (requestConfig as unknown as () => Promise<{ locale: string; timeZone: string; messages: unknown }>)();
        expect(config.locale).toBe('en');
        expect(config.timeZone).toBe('Asia/Colombo');
        expect(config.messages).toHaveProperty('chatbot');
    });
    it('provides the same gallery data without a client-to-server round trip', async () => {
        const expected = portfolioData.projects.flatMap(project => (project.galleryImages ?? []).map((src, index) => ({ src, filename: `${project.title} ${index + 1}`, alt: project.title })));
        expect(galleryImages).toEqual(expected);
        expect(await getAllGalleryImages()).toEqual(expected);
        expect(await (await galleryResponse()).json()).toEqual(expected.map(({ src, alt }) => ({ src, alt })));
    });
    it('preserves every project cover and detail gallery when removing image actions', async () => {
        for (const project of portfolioData.projects) {
            const images = await getProjectImages(project.slug, project.title);
            expect(images).toEqual(project.galleryImages ?? []);
            expect(project.image).toBe(images[0] || project.image);
        }
    });
});
