import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import { ArrowDownRight, Bot, Mail } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import Link from "next/link";
import { ProfileCard } from "@/components/ui/profile-card";
import { Spotlight } from "@/components/ui/spotlight-new";

export function HeroVisual() {
  const { personal } = portfolioData;
  const [showProfile, setShowProfile] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative min-h-screen w-full flex flex-col bg-background text-foreground overflow-hidden selection:bg-primary/20"
    >
      {/* Background Pattern */}
      <div className="w-full absolute h-full z-0 bg-[radial-gradient(circle,_#888_0.5px,_transparent_0.5px)] dark:bg-[radial-gradient(circle,_#444_0.5px,_transparent_0.5px)] opacity-20 [background-size:24px_24px]" />

      {/* Spotlight Effect - Dramatic lighting */}
      <div className="absolute inset-0 z-[5] pointer-events-none overflow-hidden">
        <Spotlight
          duration={10}
          xOffset={120}
          translateY={-300}
          gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(0, 0%, 100%, .15) 0, hsla(0, 0%, 100%, .05) 50%, transparent 80%)"
          gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(0, 0%, 100%, .1) 0, hsla(0, 0%, 100%, .02) 80%, transparent 100%)"
          gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(0, 0%, 100%, .08) 0, hsla(0, 0%, 100%, 0) 80%, transparent 100%)"
        />
      </div>

      <section aria-labelledby="hero-name" className="relative z-10 w-full pt-20 pb-14 md:pt-24">
        <div className="relative isolate mx-auto flex min-h-[min(74svh,135vw,50rem)] max-w-[105rem] items-end px-6 pb-8 sm:px-12 md:items-center md:px-[8%] md:py-16">
          <div className="hero-portrait">
            <Image
              src={personal.avatar}
              alt={personal.name}
              fill
              preload
              sizes="(min-width: 768px) 39rem, 100vw"
            />
          </div>
          <div className="relative">
            <h1 id="hero-name" className="max-w-[8em] text-[clamp(2rem,10.7vw,7.5rem)] font-black uppercase leading-[0.85] tracking-tighter md:text-[clamp(4rem,7.8vw,8rem)]">
              {personal.name}
            </h1>
            <p className="mt-5 text-sm font-medium text-foreground/80 md:text-lg">{personal.title}</p>
          </div>
        </div>

        {/* Separator Section */}
        <div className="mx-auto max-w-[105rem] w-full px-8 md:px-20 mt-8 md:mt-12">
          <div className="flex items-center gap-6">
            <Separator className="flex-1 h-[1px] bg-foreground/10 hidden md:block" />
            <div className="text-[10px] md:text-xs whitespace-nowrap font-bold tracking-[0.3em] text-muted-foreground uppercase">
              MALABE, SRI LANKA
            </div>
            <Link
              href="/resume.pdf"
              download
              className="group flex items-center"
            >
              <motion.div
                className="relative flex items-center bg-zinc-100 dark:bg-white h-12 w-12 group-hover:w-44 rounded-full transition-all duration-500 ease-[0.23,1,0.32,1] overflow-hidden shadow-xl"
              >
                <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 group-hover:delay-150 text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-black pl-6 pr-12">
                  Download CV
                </span>
                <div className="absolute right-0 flex items-center justify-center size-12 text-zinc-900 dark:text-black group-hover:rotate-45 transition-transform duration-500">
                  <ArrowDownRight className="w-5 h-5" />
                </div>
              </motion.div>
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 items-center gap-3 md:flex md:flex-wrap md:gap-4">
            <Link href="/projects" className="inline-flex min-h-14 items-center justify-center rounded-full bg-foreground px-4 md:px-8 py-4 text-center text-xs md:text-sm font-bold uppercase tracking-widest text-background transition-transform hover:-translate-y-1">View My Projects</Link>
            <Link href="/contact" className="inline-flex min-h-14 items-center justify-center rounded-full border border-foreground/20 px-4 md:px-8 py-4 text-center text-xs md:text-sm font-bold uppercase tracking-widest transition-transform hover:-translate-y-1">Contact Me</Link>
            <a href={personal.socialLinks.find(s => s.platform === 'GitHub')?.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center px-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground">GitHub ↗</a>
            <a href={personal.socialLinks.find(s => s.platform === 'LinkedIn')?.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center px-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground">LinkedIn ↗</a>
            <a href={`mailto:${personal.email}`} aria-label="Email Krishanth" className="inline-flex size-12 items-center justify-center text-muted-foreground hover:text-foreground"><Mail size={24} /></a>
            <button
              type="button"
              aria-label="Open AI Assistant"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-foreground px-3 py-3 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background md:px-5"
              onClick={event => {
                const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
                window.dispatchEvent(new CustomEvent('portfolio:toggle-chatbot', { detail: { x: left + width / 2, y: top + height / 2 } }));
              }}
            >
              <Bot className="size-8 shrink-0 md:size-9" aria-hidden="true" />
              <span>AI Assistant</span>
            </button>
          </div>
        </div>
      </section>

      {/* Award/Badge Vertical - MOVED TO LEFT */}
      <div
        className="absolute left-0 top-1/2 z-50 hidden md:flex items-center transform -translate-y-1/2 group/container"
        onMouseEnter={() => setShowProfile(true)}
        onMouseLeave={() => setShowProfile(false)}
      >
        {/* The Badge Trigger */}
        <div className="relative z-50">
          <motion.div
            whileHover={{ x: 10 }}
            className="bg-white text-black py-10 px-4 text-[10px] font-black uppercase tracking-[0.5em] shadow-2xl rounded-r-3xl border-r border-y border-zinc-200 cursor-pointer"
          >
            <span className="rotate-0 [writing-mode:vertical-rl]">
              AI & FULL-STACK DEVELOPMENT
            </span>
          </motion.div>
        </div>

        {/* Profile Card Sidebar/Drawer Effect - Connected to avoid gap */}
        <AnimatePresence>
          {showProfile && (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="pl-4 pointer-events-auto"
              style={{ width: 'max-content' }}
            >
              <ProfileCard
                name={personal.name}
                title={personal.title}
                description={personal.bio}
                imageUrl={personal.avatar}
                githubUrl={personal.socialLinks.find(s => s.platform === 'GitHub')?.url}
                linkedinUrl={personal.socialLinks.find(s => s.platform === 'LinkedIn')?.url}
                instagramUrl={personal.socialLinks.find(s => s.platform === 'Instagram')?.url}
                className="!max-w-4xl scale-[0.8] origin-left"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
