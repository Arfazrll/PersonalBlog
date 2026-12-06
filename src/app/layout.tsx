import type { Metadata, Viewport } from 'next';
import { getMessages, getLocale } from 'next-intl/server';
import { ThemeProvider, I18nProvider, SmoothScrollProvider } from '@/providers';

import '@/styles/globals.css';
import { portfolioData } from '@/data/portfolio';

export const metadata: Metadata = {
    title: {
        default: 'Krishanth Christopher | AI Engineer & Full-Stack Developer',
        template: '%s | Portfolio',
    },
    description: portfolioData.personal.bio,
    keywords: ['Krishanth Christopher', 'AI engineer', 'RAG', 'full-stack developer', 'Sri Lanka'],
    authors: [{ name: portfolioData.personal.name }],
    creator: portfolioData.personal.name,
    openGraph: {
        type: 'website',
        locale: 'en_US',
        title: 'Krishanth Christopher | AI Engineer & Full-Stack Developer',
        description: portfolioData.personal.bio,
        siteName: 'Krishanth Christopher',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Krishanth Christopher | AI Engineer & Full-Stack Developer',
        description: portfolioData.personal.bio,
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: [
            { url: '/favicon.svg' },
        ],
    },
};

export const viewport: Viewport = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#ffffff' },
        { media: '(prefers-color-scheme: dark)', color: '#0a0a0f' },
    ],
    width: 'device-width',
    initialScale: 1,
    minimumScale: 1,
};

import { ThemeAwareClickSpark } from '@/components/ui/ThemeAwareClickSpark';
import { ConditionalNavigation } from '@/components/layout/ConditionalNavigation';
import { ArcPreloaderWrapper } from '@/components/layout/ArcPreloaderWrapper';
import { ChatBot } from '@/components/layout/ChatBot';

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const locale = await getLocale();
    const messages = await getMessages();

    return (
        <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
            {/* Grammarly may add body attributes before hydration. */}
            <body className="font-sans relative" suppressHydrationWarning>
                <ThemeProvider>
                    <I18nProvider locale={locale} messages={messages}>
                        <SmoothScrollProvider>
                            <ThemeAwareClickSpark>
                                <ArcPreloaderWrapper>
                                    <ConditionalNavigation>
                                        {children}
                                    </ConditionalNavigation>
                                </ArcPreloaderWrapper>
                                <ChatBot headless />
                            </ThemeAwareClickSpark>
                        </SmoothScrollProvider>
                    </I18nProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
