import * as React from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from "framer-motion";
import { Github, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import MagneticEffect from "@/components/ui/MagneticEffect";
import { portfolioData } from '@/data/portfolio';

interface ProjectData {
  title: string;
  image?: string;
  category: string;
  techStack: string[];
  description: string;
  slug: string;
}

const PROJECT_DATA: ProjectData[] = portfolioData.projects.map(project => ({
  title: project.title,
  image: project.image,
  category: project.category ?? 'Project',
  techStack: project.techStack,
  description: project.description,
  slug: project.slug,
}));

export function ArgentLoopInfiniteSlider() {
  const setReturnToJourney = () => {
    window.history.replaceState(window.history.state, '', '/#professional-journey');
  };

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = React.useState(0);
  const [overviewVisible, setOverviewVisible] = React.useState(false);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 60, damping: 30, mass: 1 });

  const projectArea = 0.85;
  const projectStep = projectArea / PROJECT_DATA.length; 
  const transWindow = 0.05;

  useMotionValueEvent(smoothProgress, "change", value => {
    setActiveProject(Math.max(0, Math.min(Math.floor(value / projectStep), PROJECT_DATA.length - 1)));
    setOverviewVisible(value >= 0.05 && value <= projectArea);
  });

  const scrollMap = [0];
  const yMap = ["0vh"];
  const internalYMap = ["0%"];

  PROJECT_DATA.forEach((_, i) => {
    if (i === 0) return;
    const boundary = i * projectStep;
    scrollMap.push(boundary - transWindow / 2, boundary + transWindow / 2);
    yMap.push(`-${(i-1)*100}vh`, `-${i*100}vh`);
    internalYMap.push(`-${(i-1)*100}%`, `-${i*100}%`);
  });

  scrollMap.push(projectArea, 1);
  yMap.push(`-${(PROJECT_DATA.length-1)*100}vh`, `-${(PROJECT_DATA.length-1)*100}vh`);
  internalYMap.push(`-${(PROJECT_DATA.length-1)*100}%`, `-${(PROJECT_DATA.length-1)*100}%`);

  const currentY = useTransform(smoothProgress, scrollMap, yMap);
  const contentInternalY = useTransform(smoothProgress, scrollMap, internalYMap);

  const bgOpacity = useTransform(smoothProgress, [0, 0.05, projectArea, 1], [0, 1, 1, 0]);
  const mainUIOpacity = useTransform(smoothProgress, [0, 0.05, projectArea, 1], [0, 1, 1, 0]);
  const buttonOpacity = useTransform(smoothProgress, [projectArea, projectArea + 0.05], [0, 1]);
  const finalContainerY = useTransform(smoothProgress, [projectArea, projectArea + 0.05], ["0px", "-250px"]);
  const imageY = useTransform(smoothProgress, [0, 1], ["-12%", "12%"]);

  return (
    <div ref={containerRef} className="relative h-[500vh]">
      <style>{`
        .argent-slider-wrapper {
            position: sticky;
            top: 0;
            width: 100%;
            height: 100vh;
            overflow: hidden;
            background: hsl(var(--background));
            z-index: 20;
        }
        .project-list {
            position: absolute;
            width: 100%;
            height: 100%;
            will-change: transform;
        }
        .project {
            position: absolute;
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        .project img {
            width: 100%;
            height: 124%;
            object-fit: cover;
            filter: brightness(0.3) blur(10px);
            transform: scale(1.05);
            will-change: transform;
        }
        .mist-overlay {
            position: absolute;
            inset: 0;
            background: radial-gradient(circle at center, transparent 20%, hsl(var(--background) / 0.8) 100%);
            z-index: 5;
            pointer-events: none;
        }
        .minimap-bar-outer {
            width: min(88vw, 1320px);
            height: 440px;
            border: 1px solid hsl(var(--foreground) / 0.16);
            border-radius: 28px;
            background: linear-gradient(135deg, hsl(var(--background) / 0.78), hsl(var(--background) / 0.48));
            -webkit-backdrop-filter: blur(28px) saturate(145%);
            backdrop-filter: blur(28px) saturate(145%);
            box-shadow: 0 30px 90px -25px rgb(0 0 0 / 0.45), inset 0 1px 0 hsl(var(--foreground) / 0.15);
            overflow: hidden;
        }
        .minimap-content-viewport { position: relative; width: 100%; height: 100%; }
        .project-glass-card {
            position: absolute;
            inset-inline: 0;
            height: 100%;
            display: grid;
            grid-template-columns: 1.1fr 1fr;
            gap: clamp(20px, 3vw, 48px);
            padding: 28px;
            color: hsl(var(--foreground));
        }
        .project-glass-preview {
            position: relative;
            min-width: 0;
            min-height: 0;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid hsl(var(--foreground) / 0.12);
            border-radius: 16px;
            background: hsl(var(--foreground) / 0.04);
            box-shadow: 0 16px 32px -20px rgb(0 0 0 / 0.5);
        }
        .project-glass-preview img { width: 100%; height: 100%; object-fit: contain; }
        .project-glass-content {
            min-width: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: flex-start;
            gap: 16px;
        }
        .project-glass-category { font-size: 14px; line-height: 1.4; color: hsl(var(--foreground) / 0.65); }
        .project-glass-title {
            font-size: clamp(26px, 2.7vw, 42px);
            font-weight: 600;
            letter-spacing: -0.04em;
            line-height: 1.08;
            text-wrap: balance;
        }
        .project-glass-description {
            font-size: 16px;
            line-height: 1.6;
            color: hsl(var(--foreground) / 0.78);
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        .project-glass-tech { display: flex; flex-wrap: wrap; gap: 8px 16px; font-size: 14px; color: hsl(var(--foreground) / 0.65); }
        .project-glass-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 44px;
            padding: 10px 20px;
            border: 1px solid hsl(var(--foreground) / 0.22);
            border-radius: 999px;
            background: hsl(var(--foreground) / 0.08);
            box-shadow: inset 0 1px 0 hsl(var(--foreground) / 0.12);
            font-size: 14px;
            font-weight: 600;
            transition: background 180ms ease, border-color 180ms ease;
        }
        .project-glass-link:hover { background: hsl(var(--foreground) / 0.16); border-color: hsl(var(--foreground) / 0.4); }
        .project-glass-link:focus-visible { outline: 2px solid hsl(var(--foreground)); outline-offset: 4px; }
        @media (max-width: 767px) {
            .minimap-bar-outer { width: calc(100vw - 32px); height: min(640px, 82svh); border-radius: 22px; }
            .project-glass-card { grid-template-columns: 1fr; grid-template-rows: minmax(0, 0.8fr) minmax(0, 1.5fr); gap: 16px; padding: 18px; }
            .project-glass-content { gap: 10px; }
            .project-glass-title { font-size: 25px; }
            .project-glass-description { line-height: 1.45; }
            .project-glass-tech { gap: 6px 12px; }
            .slide-line { width: 72px !important; }
        }

        /* DEFAULT (Light Mode) Base State */
        .custom-btn {
            background: black;
            color: white;
            border-radius: 9999px;
            padding: 1.25rem 3rem;
            font-weight: 800;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            display: flex;
            align-items: center;
            gap: 0.6rem;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .custom-btn-arrow,
        .custom-btn-github {
            background: black;
            color: white;
            width: 58px;
            height: 58px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* DARK MODE Base State */
        .dark .custom-btn,
        .dark .custom-btn-arrow,
        .dark .custom-btn-github {
            background: white;
            color: black;
        }

        /* Independent GitHub hover */
        .custom-btn-github:hover {
            background: #c1e44a !important;
            color: black !important;
        }

        /* Synchronized View More + Arrow hover */
        .group-projects:hover .custom-btn,
        .group-projects:hover .custom-btn-arrow {
            background: #c1e44a !important;
            color: black !important;
        }

        .slide-overlay {
            position: absolute;
            bottom: 3rem;
            left: 5%;
            z-index: 110;
            display: flex;
            align-items: center;
            gap: 1.5rem;
        }
        .slide-line {
            width: 140px;
            height: 1px;
            position: relative;
        }
        .slide-progress {
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            will-change: width;
        }
      `}</style>
      
      <div className="argent-slider-wrapper">
        <motion.div style={{ opacity: bgOpacity }}>
          <div className="mist-overlay" />
          <motion.div className="project-list" style={{ y: currentY }}>
            {PROJECT_DATA.map((data, i) => (
              <div key={i} className="project" style={{ top: `${i * 100}vh` }}>
                {data.image && <motion.img src={data.image} alt="" style={{ y: imageY }} />}
              </div>
            ))}
          </motion.div>
        </motion.div>

        <div className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <motion.div 
            style={{ y: finalContainerY, willChange: "transform" }}
            className="flex flex-col items-center"
          >
            <motion.div style={{ opacity: mainUIOpacity }} className="minimap-bar-outer" inert={!overviewVisible}>
              <div className="minimap-content-viewport">
                <motion.div style={{ y: contentInternalY }} className="w-full h-full relative">
                  {PROJECT_DATA.map((data, i) => (
                    <article
                      key={data.slug}
                      className="project-glass-card"
                      style={{ top: `${i * 100}%` }}
                      aria-label={data.title}
                      aria-hidden={activeProject !== i}
                      inert={activeProject !== i}
                    >
                      <div className="project-glass-preview">
                        {data.image ? <img src={data.image} alt={`${data.title} screenshot`} /> : <ProjectPlaceholder title={data.title} className="min-h-0" />}
                      </div>
                      <div className="project-glass-content">
                        <p className="project-glass-category">{data.category}</p>
                        <h3 className="project-glass-title">{data.title}</h3>
                        <p className="project-glass-description">{data.description}</p>
                        {data.techStack.length > 0 && (
                          <ul className="project-glass-tech" aria-label="Technologies">
                            {data.techStack.slice(0, 3).map(tech => <li key={tech}>{tech}</li>)}
                          </ul>
                        )}
                        <Link href={`/projects/${data.slug}`} className="project-glass-link pointer-events-auto" aria-label={`View ${data.title}`}>
                          View project
                        </Link>
                      </div>
                    </article>
                  ))}
                </motion.div>
              </div>
            </motion.div>

            <div className="absolute top-full h-[160px] w-full flex items-center justify-center pt-8">
              <motion.div 
                style={{ 
                  opacity: buttonOpacity,
                  pointerEvents: useTransform(smoothProgress, (v) => v > projectArea ? "auto" : "none")
                }}
              >
                <div className="flex items-center gap-4 pointer-events-auto">
                  <MagneticEffect>
                    <a 
                      href="https://github.com/spooferkrish"
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="custom-btn-github hover:scale-110 active:scale-95 transition-transform shadow-xl block"
                      title="GitHub Profile"
                    >
                      <Github className="w-6 h-6" />
                    </a>
                  </MagneticEffect>
                  
                  <MagneticEffect>
                    <div className="group-projects flex items-center gap-2">
                      <Link href="/projects" onNavigate={setReturnToJourney} className="custom-btn group-hover:scale-105 active:scale-95 group-hover:shadow-[0_0_30px_rgba(193,228,74,0.3)]">
                        View More
                      </Link>
                      <Link href="/projects" onNavigate={setReturnToJourney} aria-label="View more projects" className="custom-btn-arrow group-hover:scale-110 active:scale-95 transition-transform shadow-xl">
                        <ArrowUpRight className="w-6 h-6 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    </div>
                  </MagneticEffect>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        <motion.div 
          style={{ opacity: useTransform(smoothProgress, [0, 0.05, projectArea, projectArea + 0.05], [0, 1, 1, 0]) }}
          className="slide-overlay"
        >
           <span className="text-foreground/40 font-mono text-[10px] tracking-[0.5em] uppercase">Page</span>
           <div className="slide-line bg-foreground/10">
              <motion.div 
                className="slide-progress bg-foreground" 
                style={{ width: useTransform(smoothProgress, [0, projectArea], ["0%", "100%"]) }} 
              />
           </div>
           <motion.span className="text-foreground font-mono text-[11px] tabular-nums font-bold">
              {useTransform(smoothProgress, (v) => {
               const idx = Math.min(Math.floor(v / projectStep), PROJECT_DATA.length - 1);
               return `${idx + 1} / ${PROJECT_DATA.length}`;
             })}
           </motion.span>
        </motion.div>
      </div>
    </div>
  );
}
