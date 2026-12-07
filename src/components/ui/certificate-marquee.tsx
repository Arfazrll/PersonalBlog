"use client";

import { motion, MotionValue, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { portfolioData } from '@/data/portfolio';

const certificates = portfolioData.achievements.filter(item => item.category === 'certification');

function ScrambleButton({ href }: { href: string }) {
  const [displayText, setDisplayText] = useState("View All Achievements");
  const [isScrambling, setIsScrambling] = useState(false);
  const originalText = "View All Achievements";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

  const scramble = () => {
    if (isScrambling) return;
    setIsScrambling(true);
    
    let iteration = 0;
    const maxIterations = originalText.length;

    const interval = setInterval(() => {
      setDisplayText((prev) =>
        originalText
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return originalText[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );

      if (iteration >= maxIterations) {
        clearInterval(interval);
        setIsScrambling(false);
      }

      iteration += 1 / 3;
    }, 30);
  };

  return (
    <Link
      href={href}
      onMouseEnter={scramble}
      className="group relative inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-lg hover:shadow-primary/20"
    >
      <span className="relative z-10">{displayText}</span>
      <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary-foreground/10 to-primary/0 translate-x-[-100%] group-hover:animate-[move-x_1.5s_infinite]" />
    </Link>
  );
}

type ColumnProps = {
  images: typeof certificates;
  y: MotionValue<number>;
};

const Column = ({ images, y }: ColumnProps) => {
  return (
    <motion.div
      className="relative -top-[45%] flex h-full w-1/3 min-w-[250px] flex-col gap-4 md:gap-6 first:top-[-45%] [&:nth-child(2)]:top-[-95%] [&:nth-child(3)]:top-[-65%] will-change-transform"
      style={{ y, translateZ: 0 }}
    >
      {images.map((certificate, i) => (
        <Link key={`${certificate.id}-${i}`} href={certificate.credentialUrl || certificate.image || '/achievements'} target={certificate.credentialUrl || certificate.image ? '_blank' : undefined} className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden border border-black/5 bg-zinc-100 p-5 text-zinc-900 transition-transform hover:scale-[1.02] dark:border-white/10 dark:bg-zinc-900 dark:text-white md:p-8">
          <div className="flex items-center justify-between border-b border-current/15 pb-4"><span className="text-[10px] font-bold uppercase tracking-[0.25em]">Certificate</span><span className="text-xs">↗</span></div>
          <div><p className="mb-3 text-xs uppercase tracking-widest text-primary">{certificate.issuer}</p><h4 className="text-xl font-black leading-tight tracking-tight md:text-3xl">{certificate.title}</h4></div>
          <p className="text-xs text-muted-foreground">{certificate.date ? new Date(certificate.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'View achievement'}</p>
        </Link>
      ))}
    </motion.div>
  );
};

export function CertificateShowcase() {
  const gallery = useRef<HTMLDivElement>(null);
  const [dimension, setDimension] = useState({ width: 0, height: 0 });

  const { scrollYProgress } = useScroll({
    target: gallery,
    offset: ["start end", "end start"],
  });

  // Extremely soft spring to act as a low-pass filter. 
  // This absorbs ALL micro-vibrations and judders from Framer Motion's scroll calculations.
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 20,
    damping: 15,
    mass: 0.2,
    restDelta: 0.001
  });

  const { height } = dimension;
  const y = useTransform(smoothProgress, [0, 1], [0, height * 1.2]);
  const y2 = useTransform(smoothProgress, [0, 1], [0, height * 2.0]);
  const y3 = useTransform(smoothProgress, [0, 1], [0, height * 0.8]);

  useEffect(() => {
    const resize = () => {
      setDimension({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", resize);
    resize();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section id="achievements" className="relative w-full scroll-mt-28 bg-background overflow-hidden pb-32">
      {/* Intro Text Section */}
      <div className="container mx-auto px-4 md:px-12 lg:px-24 relative z-10 max-w-[1750px] mb-20 pt-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center text-center justify-center gap-8 w-full"
        >
          <div className="space-y-6 w-full">
            <div className="space-y-4">
              <h2 className="text-sm font-bold tracking-[0.2em] text-primary/60 uppercase">
                Certifications & Achievements
              </h2>
              <h3 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.1] tracking-tight max-w-none text-foreground">
                Validating <span className="text-shiny">Excellence</span> through Global Standards.
              </h3>
              <p className="text-lg text-muted-foreground max-w-none leading-relaxed lg:whitespace-nowrap">
                A collection of my professional certifications in AI, Web Development, and Cloud Engineering from industry leaders.
              </p>
            </div>
          </div>
          
          <div className="flex justify-center mt-4">
            <ScrambleButton href="/achievements" />
          </div>
        </motion.div>
      </div>

      {/* Parallax Gallery - Reduced to 3 columns with margins on sides */}
      <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 lg:px-12">
        <div
          ref={gallery}
          className="relative box-border flex h-[100vh] md:h-[130vh] gap-4 md:gap-6 overflow-hidden rounded-none"
        >
          {/* Fill each column with more images so they don't run out during the scroll */}
          <Column images={[...certificates, ...certificates]} y={y} />
          <Column images={[...certificates.slice(2), ...certificates.slice(0, 2), ...certificates]} y={y2} />
          <Column images={[...certificates.slice(4), ...certificates.slice(0, 4), ...certificates]} y={y3} />
        </div>
      </div>
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[20%] left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[10%] right-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] -z-10 pointer-events-none" />
    </section>
  );
}
