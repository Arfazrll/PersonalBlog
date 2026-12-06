'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, GraduationCap, Code2, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { portfolioData } from '@/data/portfolio';
import { SmoothScrollHero } from '@/components/sections/SmoothScrollHero';
import { Timeline } from '@/components/ui/timeline';

type Tab = 'experience' | 'education';

export default function ExperiencePage() {
    const [tab, setTab] = useState<Tab>('experience');
    const experience = portfolioData.experiences.map(item => ({
        title: item.company,
        content: (
            <article className="rounded-[2rem] border border-neutral-200 bg-white/80 p-6 shadow-xl backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80 md:p-9">
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-600 dark:text-cyan-400">{item.type === 'volunteer' ? 'Open Source' : 'Freelance'}</p>
                        <h3 className="text-2xl font-black tracking-tight md:text-4xl">{item.position}</h3>
                    </div>
                    <Briefcase className="h-6 w-6 shrink-0 text-cyan-500" aria-hidden="true" />
                </div>
                <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">{item.description}</p>
                <ul className="space-y-3 text-sm md:text-base">{item.responsibilities?.map(detail => <li key={detail} className="flex gap-3"><span className="text-cyan-500">—</span>{detail}</li>)}</ul>
                <div className="mt-7 flex flex-wrap gap-2">{item.skills?.map(skill => <span key={skill} className="rounded-full border border-border px-3 py-1 text-xs font-medium">{skill}</span>)}</div>
            </article>
        ),
    }));
    const education = portfolioData.education.map(item => ({
        title: item.id === 'sliit' ? '2024 — Present' : '2018 — 2020',
        content: (
            <article className="rounded-[2rem] border border-neutral-200 bg-white/80 p-6 shadow-xl backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80 md:p-9">
                <GraduationCap className="mb-5 h-7 w-7 text-cyan-500" aria-hidden="true" />
                <h3 className="mb-2 text-2xl font-black tracking-tight md:text-4xl">{item.institution}</h3>
                <p className="text-lg text-muted-foreground">{item.degree}{item.major && item.id !== 'sliit' ? ` · ${item.major}` : ''}</p>
                {item.achievements?.map(detail => <p key={detail} className="mt-3 text-muted-foreground">{detail}</p>)}
                {item.activities && <div className="mt-6 flex flex-wrap gap-2">{item.activities.map(activity => <span key={activity} className="rounded-full border border-border px-3 py-1 text-xs font-medium">{activity}</span>)}</div>}
            </article>
        ),
    }));

    return (
        <main className="min-h-screen overflow-hidden bg-background text-foreground">
            <SmoothScrollHero />
            <section className="relative z-10 py-20">
                <div className="mx-auto max-w-7xl px-6 text-center">
                    <p className="mb-5 text-xs font-bold uppercase tracking-[0.4em] text-cyan-500">Professional journey</p>
                    <h2 className="text-5xl font-black uppercase tracking-tighter md:text-8xl">Learning. Building.<br /><span className="font-serif font-light italic normal-case text-cyan-500">Contributing.</span></h2>
                    <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">From a foundation in information technology to AI engineering, full-stack projects, and open-source collaboration.</p>
                    <div className="mt-12 flex justify-center gap-3" role="tablist" aria-label="Journey category">
                        {(['experience', 'education'] as const).map(value => <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={`rounded-full px-7 py-3 text-sm font-bold capitalize transition-all ${tab === value ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'border border-border bg-card hover:border-cyan-500'}`}>{value}</button>)}
                    </div>
                </div>
                <AnimatePresence mode="wait">
                    <motion.div key={tab} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.35 }} role="tabpanel">
                        <Timeline data={tab === 'experience' ? experience : education} />
                    </motion.div>
                </AnimatePresence>
                <div className="mx-auto mt-10 flex max-w-7xl flex-wrap justify-center gap-4 px-6">
                    <Link href="/projects" className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-4 font-bold text-background transition-transform hover:-translate-y-1"><Code2 className="h-5 w-5" /> View projects <ArrowUpRight className="h-4 w-4" /></Link>
                    <Link href="/resume" className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-4 font-bold transition-transform hover:-translate-y-1">View CV <ArrowUpRight className="h-4 w-4" /></Link>
                </div>
            </section>
        </main>
    );
}
