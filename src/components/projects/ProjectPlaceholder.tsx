'use client';

import { cn } from '@/lib/utils';

export function ProjectPlaceholder({ className, title = 'Project preview' }: { className?: string; title?: string }) {
    return (
        <div role="img" aria-label={`Abstract illustration for ${title}`} className={cn('relative flex min-h-48 h-full w-full items-center justify-center overflow-hidden bg-zinc-900 text-white', className)}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(34,211,238,0.4),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(168,85,247,0.35),transparent_35%)]" />
            <div className="absolute h-[70%] aspect-square rounded-full border border-white/20 rotate-12" />
            <div className="absolute h-[45%] aspect-square rounded-full border border-white/20 -rotate-12" />
            <span className="relative max-w-[80%] text-center text-xl font-black uppercase tracking-tight md:text-3xl">{title}</span>
        </div>
    );
}
