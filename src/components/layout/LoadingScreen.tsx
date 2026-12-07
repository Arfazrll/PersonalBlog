'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppleHelloEnglishEffect } from '@/components/ui/apple-hello-effect';

interface LoadingScreenProps {
    onComplete?: () => void;
    onExitStart?: () => void;
    duration?: number;
}

export function LoadingScreen({ onComplete, onExitStart, duration }: LoadingScreenProps) {
    const [isLoading, setIsLoading] = useState(true);
    const callbacks = useRef({ onComplete, onExitStart });
    const exitStarted = useRef(false);
    const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    callbacks.current = { onComplete, onExitStart };

    const handleAnimationComplete = useCallback(() => {
        if (exitStarted.current) return;
        exitStarted.current = true;
        exitTimer.current = setTimeout(() => {
            setIsLoading(false);
            callbacks.current.onExitStart?.();
        }, 100);
    }, []);

    useEffect(() => {
        const fallback = setTimeout(handleAnimationComplete, duration ?? 800);
        return () => {
            clearTimeout(fallback);
            if (exitTimer.current) clearTimeout(exitTimer.current);
        };
    }, [duration, handleAnimationComplete]);

    return (
        <AnimatePresence mode="wait" onExitComplete={() => callbacks.current.onComplete?.()}>
            {isLoading && (
                <motion.div
                    role="status"
                    aria-label="Loading portfolio"
                    initial={{ y: 0 }}
                    exit={{
                        y: "-100%",
                        transition: {
                            duration: 0.35,
                            ease: [0.7, 0, 0.3, 1]
                        }
                    }}
                    className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background overflow-hidden will-change-transform"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{
                            opacity: 0,
                            y: -40,
                            transition: { duration: 0.2, ease: [0.33, 1, 0.68, 1] }
                        }}
                        className="relative flex flex-col items-center justify-center w-full max-w-[400px] will-change-transform"
                    >
                        <AppleHelloEnglishEffect speed={0.18} onAnimationComplete={handleAnimationComplete} className="text-foreground h-16 sm:h-20 md:h-24 will-change-transform" />
                    </motion.div>

                    {/* Subtle aesthetic dot */}
                    <motion.div
                        animate={{ opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                        className="absolute bottom-12 w-1.5 h-1.5 rounded-full bg-foreground/10"
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
