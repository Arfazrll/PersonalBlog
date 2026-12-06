'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { DeferredMount } from '@/components/ui/DeferredMount';
import ExpertiseSection from '@/components/sections/ExpertiseSection';
import { HeroVisual } from '@/components/sections/HeroVisual';
import CTASection from '@/components/sections/CTASection';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

const AboutSection = dynamic(() => import('@/components/sections/AboutSection'));
const StatsSection = dynamic(() => import('@/components/sections/StatsSection'));


// ─── Helpers (Keeping Original Design) ───────────────────────────────────────

const MetricCTAHijack = () => {
    return (
        <>
            <StatsSection showOnly="top" />
            <section className="relative">
                {/* Layer 1: The Blog/Book Slider (Sticky) */}
                <div className="sticky top-0 z-0 overflow-hidden">
                    <StatsSection showOnly="bottom" />
                </div>

                {/* Layer 2: The CTA Section (Slides Over) */}
                <div className="relative z-20 bg-background dark:bg-black">
                    {/* Top shadow element to prevent downward bleeding into footer */}
                    <div className="absolute top-0 left-0 w-full h-10 dark:shadow-[0_-50px_150px_rgba(0,0,0,0.8)] -z-10" />

                    <div className="h-[10vh]" />
                    <CTASection />
                    <div className="h-20" />
                </div>
            </section>
        </>
    );
};

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function HomePage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isInitialLoadingExit, setIsInitialLoadingExit] = useState(false);
    const [skipAnimation, setSkipAnimation] = useState(false);

    useEffect(() => {
        const hasLoaded = sessionStorage.getItem('portfolioLoaded');
        if (hasLoaded) {
            setSkipAnimation(true);
            setIsLoading(false);
        }

        if (typeof window === 'undefined' || !('ResizeObserver' in window)) return;
        const refreshLayout = () => {
            window.dispatchEvent(new Event('resize'));
            ScrollTrigger.refresh();
        };
        const resizeObserver = new ResizeObserver(() => { refreshLayout(); });
        resizeObserver.observe(document.body);
        window.addEventListener('load', refreshLayout);
        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('load', refreshLayout);
            ScrollTrigger.getAll().forEach(t => t.kill());
        };
    }, []);

    // Animasikan konten saat LoadingScreen selesai (visit pertama) 
    // ATAU saat arc preloader mulai naik/selesai (visit kedua dst)
    const isReadyToAnimate = isInitialLoadingExit || !isLoading;

    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (isLoading || !hash) return;
        let frame: number | undefined;
        const scrollToTarget = () => {
            const target = document.getElementById(hash);
            if (!target) return;
            frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
            observer.disconnect();
        };
        // The About chunk can arrive after the page transition finishes.
        const observer = new MutationObserver(scrollToTarget);
        observer.observe(document.body, { childList: true, subtree: true });
        scrollToTarget();
        return () => {
            observer.disconnect();
            if (frame !== undefined) cancelAnimationFrame(frame);
        };
    }, [isLoading]);

    useEffect(() => {
        if (isReadyToAnimate) {
            const timer = setTimeout(() => {
                ScrollTrigger.refresh();
            }, 1500); // Once, after transition is likely done
            return () => clearTimeout(timer);
        }
    }, [isReadyToAnimate]);

    const handleLoadingComplete = () => {
        setIsLoading(false);
        const target = document.getElementById(window.location.hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
        sessionStorage.setItem('portfolioLoaded', 'true');
        setTimeout(() => { ScrollTrigger.refresh(); }, 100);
    };

    const handleExitStart = () => {
        setIsInitialLoadingExit(true);
    };

    return (
        <>
            {isLoading && <LoadingScreen onComplete={handleLoadingComplete} onExitStart={handleExitStart} duration={800} />}
            <motion.main
                initial={skipAnimation ? false : { opacity: 0, y: 40 }}
                animate={skipAnimation ? { opacity: 1, y: 0 } : (isReadyToAnimate ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 })}
                transition={{
                    duration: skipAnimation ? 0 : 0.45,
                    ease: skipAnimation ? "linear" : [0.16, 1, 0.3, 1], // Expo out for snappy yet smooth feel
                    opacity: { duration: skipAnimation ? 0 : 0.35 }
                }}
                className="relative overflow-x-clip will-change-transform will-change-opacity"
            >
                <HeroVisual />

                <DeferredMount>
                  {isReadyToAnimate && <>
                    <ExpertiseSection />
                    <AboutSection />
                    <MetricCTAHijack />
                  </>}
                </DeferredMount>
            </motion.main>
        </>
    );
}
