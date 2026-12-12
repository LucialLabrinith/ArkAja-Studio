import React, { useState, useMemo } from 'react';
import { Project, ProjectCategory } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Search, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';
import { getEmbeddedAsset } from '../data/embeddedAssets';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import {
  DropItem,
  JumpItem,
  DropWords,
  KineticImage,
  type ImageRevealVariant,
} from './KineticPrimitives';

interface PortfolioGridProps {
  projects: Project[];
  uploadedAssets: Record<string, string[]>;
  onSelectProject: (project: Project) => void;
}

export const PortfolioGrid: React.FC<PortfolioGridProps> = ({
  projects,
  uploadedAssets,
  onSelectProject,
}) => {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: ProjectCategory[] = ['ALL', 'BEAUTY', 'FASHION', 'HOSPITALITY'];

  // Filter and search logic
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'ALL' || project.category === activeCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const titleMatch = project.title.toLowerCase().includes(q);
      const categoryMatch = project.category.toLowerCase().includes(q);
      const descMatch = project.description.toLowerCase().includes(q);
      const taglineMatch = project.tagline.toLowerCase().includes(q);
      const servicesMatch = project.services.some((s) => s.toLowerCase().includes(q));
      const directionsMatch = project.creativeDirections.some(
        (d) => d.title.toLowerCase().includes(q) || (d.subtitle && d.subtitle.toLowerCase().includes(q))
      );

      return titleMatch || categoryMatch || descMatch || taglineMatch || servicesMatch || directionsMatch;
    });
  }, [projects, activeCategory, searchQuery]);

  return (
    <section
      id="work"
      className={`py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b transition-colors relative overflow-hidden isolate ${
        isDark
          ? 'bg-[#0b0c0e] border-[#1f2228] text-[#FAF8F5]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <Logo variant="full" size="sm" />
              <span className="opacity-30">|</span>
              <span className="text-[11px] tracking-[0.28em] uppercase text-[#A58B55] dark:text-[#D8C7A5] font-semibold font-mono">
                SELECTED WORK · CONCEPT DIRECTIONS
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight">
              <DropWords text="Selected Work" mode="drop" stagger={0.09} />
            </h2>
            <p
              className={`font-sans text-sm sm:text-base font-light mt-2 max-w-xl ${
                isDark ? 'text-[#8E929A]' : 'text-[#646A77]'
              }`}
            >
              Curated concepts, brand directions and visual systems created by Zynthe Studio.
            </p>
          </div>

          {/* Search Field */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search concepts & directions…"
              className={`w-full text-xs px-3.5 py-2.5 pl-9 border focus:outline-none transition-colors ${
                isDark
                  ? 'bg-[#121418] border-[#24272D] text-[#FAF8F5] placeholder-[#717682] focus:border-[#D8C7A5]'
                  : 'bg-[#FFFFFF] border-[#DCD6CA] text-[#14171A] placeholder-[#8E94A0] focus:border-[#A58B55]'
              }`}
            />
            <Search className="w-3.5 h-3.5 text-[#8E929A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#8E929A] hover:text-inherit"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div
          className={`flex flex-wrap items-center gap-2 sm:gap-3 pb-8 mb-10 border-b ${
            isDark ? 'border-[#22252C]' : 'border-[#E5E0D6]'
          }`}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-[11px] tracking-[0.2em] font-medium transition-all ${
                activeCategory === cat
                  ? isDark
                    ? 'bg-[#FAF8F5] text-[#0b0c0e]'
                    : 'bg-[#14171A] text-[#FAF8F5]'
                  : isDark
                  ? 'bg-[#121418] text-[#8E929A] hover:text-[#FAF8F5] border border-[#24272D]'
                  : 'bg-[#FFFFFF] text-[#646A77] hover:text-[#14171A] border border-[#DCD6CA]'
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="text-[11px] tracking-[0.2em] opacity-60 hidden sm:inline font-mono ml-auto">
            {filteredProjects.length} {filteredProjects.length === 1 ? 'CONCEPT' : 'CONCEPTS'}
          </span>
        </div>

        {/* Portfolio Grid — works drop at varied paces or jump up; images reveal in strips or checkered boxes */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch relative isolate">
            {filteredProjects.map((project, index) => {
              const isLarge = index === 0 || index === 3;
              const colSpan = isLarge ? 'lg:col-span-7 min-w-0' : 'lg:col-span-5 min-w-0';
              const projectUploads = uploadedAssets[project.slug] || [];
              const firstImage = project.images[0] || projectUploads[0] || '';

              const imageVariants: ImageRevealVariant[] = [
                'strips-v',
                'checker',
                'strips-h',
                'checker-diagonal',
              ];
              const imageVariant = imageVariants[index % imageVariants.length];

              // Alternate varied-pace drops and buoyant upward jumps across works
              const motionSlot = index % 4;
              const entranceDelay = (index % 2) * 0.06;

              const cardInner = (
                <article
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  className={`h-full group cursor-pointer flex flex-col justify-between border transition-colors duration-300 p-5 sm:p-7 relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A58B55] ${
                    isDark
                      ? 'bg-[#111317] border-white/[0.09] hover:border-[#D8C7A5]/70 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.55)] hover:shadow-[0_20px_48px_-16px_rgba(0,0,0,0.75)]'
                      : 'bg-[#FFFFFF] border-[#14171A]/[0.09] hover:border-[#A58B55]/80 shadow-[0_1px_2px_rgba(20,23,26,0.03),0_10px_28px_-14px_rgba(20,23,26,0.10)] hover:shadow-[0_18px_40px_-16px_rgba(165,139,85,0.22)]'
                  }`}
                >
                  {/* Top Meta Line: Category & Concept Label */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase font-medium min-w-0 truncate">
                      <span className="text-[#A58B55] dark:text-[#D8C7A5] font-semibold">{project.category}</span>
                      <span className="opacity-40">·</span>
                      <span className="opacity-70 truncate">{project.label}</span>
                    </div>
                    <span className="font-mono text-[10px] opacity-60 tracking-widest shrink-0">
                      {project.year}
                    </span>
                  </div>

                  {/* Visual Asset Stage: Kinetic Strip or Checkered-Box Reveal */}
                  <div
                    className={`aspect-[16/10] w-full border mb-5 overflow-hidden relative flex items-center justify-center ${
                      isDark ? 'bg-[#16181f] border-white/[0.08]' : 'bg-[#FDFBF7] border-[#14171A]/[0.08]'
                    }`}
                  >
                    <KineticImage
                      src={firstImage}
                      alt={`${project.title} - ${project.tagline}`}
                      variant={imageVariant}
                      stripsCount={5}
                      cols={4}
                      rows={3}
                      delay={entranceDelay + 0.08}
                      revealKey={`${activeCategory}-${project.id}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallbackApplied) {
                          target.dataset.fallbackApplied = 'true';
                          const currentSrc = target.src || firstImage || '';
                          const clean = currentSrc.split('/').pop()?.split('?')[0] || '';
                          const embedded = getEmbeddedAsset(clean);
                          if (embedded) {
                            target.src = embedded;
                            return;
                          }
                          const slugMatch = clean.match(/^([a-z0-9]+-[a-z0-9]+-\d+|[a-z0-9]+-\d+)/i);
                          const slug = slugMatch ? slugMatch[1] : clean.replace(/\.[^/.]+$/, '');
                          if (slug) {
                            target.src = `/assets/portfolio/${slug}.webp`;
                          }
                        } else if (!target.dataset.finalFallback) {
                          target.dataset.finalFallback = 'true';
                          target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23171717'/%3E%3Ctext x='50%25' y='50%25' fill='%23C6A46A' font-family='serif' font-size='24' text-anchor='middle' dominant-baseline='middle'%3EZYNTHE STUDIO%3C/text%3E%3C/svg%3E";
                        }
                      }}
                    />

                    {/* Studio Logo Watermark Stamp on Artwork */}
                    <div className="absolute bottom-2.5 left-2.5 z-20 pointer-events-none flex items-center gap-1.5 px-2 py-0.5 bg-black/70 backdrop-blur-md border border-[#C6A46A]/40 text-[9px] font-mono tracking-widest text-[#C6A46A] select-none shadow-sm">
                      <Logo variant="monogram" size="sm" className="scale-75 origin-left" />
                      <span className="font-semibold">ZYNTHE</span>
                    </div>

                    {/* Gallery Count Badge */}
                    <div className="absolute top-3 right-3 z-20 px-2 py-0.5 bg-black/75 backdrop-blur-md border border-[#D8C7A5]/30 text-[9px] font-mono tracking-widest text-[#D8C7A5] flex items-center gap-1 pointer-events-none select-none">
                      <span>{project.images.length + projectUploads.length} VISUALS</span>
                    </div>
                  </div>

                  {/* Project Info Block */}
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <h3 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight group-hover:text-[#A58B55] dark:group-hover:text-[#D8C7A5] transition-colors">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:text-[#A58B55] dark:group-hover:text-[#D8C7A5] group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>

                    <p
                      className={`font-sans text-xs sm:text-sm font-light leading-relaxed mb-4 line-clamp-2 ${
                        isDark ? 'text-[#8E929A]' : 'text-[#646A77]'
                      }`}
                    >
                      {project.description}
                    </p>

                    {/* Project Card Bottom Action */}
                    <div className="flex items-center justify-between pt-3 border-t border-inherit">
                      <span className="text-[10px] font-mono tracking-widest uppercase opacity-65">
                        {project.services.length} DELIVERABLES
                      </span>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        <span>VIEW CASE STUDY</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </article>
              );

              if (motionSlot === 0) {
                return (
                  <DropItem
                    key={`${activeCategory}-${project.id}`}
                    pace="heavy"
                    delay={entranceDelay}
                    hoverJump
                    className={colSpan}
                  >
                    {cardInner}
                  </DropItem>
                );
              }
              if (motionSlot === 1) {
                return (
                  <JumpItem
                    key={`${activeCategory}-${project.id}`}
                    height={30}
                    bounce="lively"
                    delay={entranceDelay}
                    hoverJump
                    className={colSpan}
                  >
                    {cardInner}
                  </JumpItem>
                );
              }
              if (motionSlot === 2) {
                return (
                  <DropItem
                    key={`${activeCategory}-${project.id}`}
                    pace="fast"
                    delay={entranceDelay}
                    hoverJump
                    className={colSpan}
                  >
                    {cardInner}
                  </DropItem>
                );
              }
              return (
                <JumpItem
                  key={`${activeCategory}-${project.id}`}
                  height={24}
                  bounce="soft"
                  delay={entranceDelay}
                  hoverJump
                  className={colSpan}
                >
                  {cardInner}
                </JumpItem>
              );
            })}
          </div>
        ) : (
          <div
            className={`text-center py-20 border p-8 ${
              isDark ? 'border-[#24272D] bg-[#121418]' : 'border-[#E2DDD5] bg-[#FFFFFF]'
            }`}
          >
            <h3 className="font-serif text-2xl mb-2 font-normal">
              No projects found.
            </h3>
            <p
              className={`font-sans text-sm mb-6 ${
                isDark ? 'text-[#8E929A]' : 'text-[#646A77]'
              }`}
            >
              Try another search term or browse all creative directions.
            </p>
            <button
              onClick={() => {
                setActiveCategory('ALL');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 text-[11px] tracking-[0.2em] font-medium bg-[#14171A] text-[#FAF8F5] hover:bg-[#A58B55] transition-colors"
            >
              BROWSE ALL WORK
            </button>
          </div>
        )}

        {/* Interactive Draggable Before & After Editorial Redesign Slider */}
        <BeforeAfterSlider />
      </div>
    </section>
  );
};
