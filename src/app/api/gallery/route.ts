import { NextResponse } from 'next/server';
import { galleryImages } from '@/lib/portfolio-images';

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json(galleryImages.map(({ src, alt }) => ({ src, alt })));
}
