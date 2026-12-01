"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

export type CarouselProject = {
  key: string;
  title: string;
  tagline?: string;
  description: string;
  image: string;
  year?: string;
  stack: string[];
  features?: string[];
  url?: string;
  domain?: string;
  live?: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function ProjectCarousel({ items }: Readonly<{ items: CarouselProject[] }>) {
  const [active, setActive] = useState(0);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const n = items.length;

  const go = useCallback((dir: number) => setActive((a) => (a + dir + n) % n), [n]);

  // Jarak terpendek (melingkar) dari kartu aktif, supaya carousel bisa muter terus
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const current = items[active];

  return (
    <div>
      {/* Panggung carousel */}
      <div className="relative border-y border-line bg-surface/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />

        <motion.div
          role="region"
          aria-roledescription="carousel"
          aria-label="Daftar project"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
          }}
          onPointerDown={() => { dragged.current = false; }}
          onPan={(_, info) => { if (Math.abs(info.offset.x) > 6) dragged.current = true; }}
          onPanEnd={(_, info) => {
            if (info.offset.x < -50 || info.velocity.x < -400) go(1);
            else if (info.offset.x > 50 || info.velocity.x > 400) go(-1);
          }}
          className="relative h-130 cursor-grab touch-pan-y overflow-hidden outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-signal/60 md:h-145"
          style={{ perspective: 1400 }}
        >
          {items.map((item, i) => {
            const d = offsetOf(i);
            const abs = Math.abs(d);
            const isActive = d === 0;
            return (
              <div
                key={item.key}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ zIndex: 10 - abs, transformStyle: "preserve-3d" }}
              >
                <motion.button
                  type="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                  aria-label={isActive ? `${item.title}, project ${pad(i + 1)}` : undefined}
                  onClick={() => {
                    if (dragged.current) return;
                    if (!isActive) setActive(i);
                    else if (item.url) window.open(item.url, "_blank", "noopener,noreferrer");
                  }}
                  initial={false}
                  animate={{
                    x: `${d * 74}%`,
                    rotateY: Math.sign(d) * 38,
                    z: -Math.min(abs, 3) * 140,
                    scale: 1 - Math.min(abs, 2) * 0.08,
                    opacity: abs > 2 ? 0 : 1,
                  }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 30, mass: 0.9 }}
                  className={`group relative w-[min(76vw,340px)] text-left md:w-90 ${abs > 2 ? "" : "pointer-events-auto"}`}
                >
                  <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]">
                    <div className="flex items-center justify-between px-4 pt-4 font-mono text-[11px] uppercase tracking-widest text-faint">
                      <span>Project / {pad(i + 1)}</span>
                      {item.live && (
                        <span className="flex items-center gap-1.5 text-signal">
                          <span className="h-1.5 w-1.5 bg-signal" />
                          Live
                        </span>
                      )}
                    </div>

                    <div className="relative mx-4 mt-3 aspect-4/3 overflow-hidden rounded border border-line bg-surface">
                      <Image
                        src={item.image}
                        alt={`Tampilan ${item.title}`}
                        fill
                        draggable={false}
                        sizes="360px"
                        priority={i < 3}
                        className={`object-cover object-top transition duration-700 ease-out ${
                          isActive ? "grayscale-0 group-hover:scale-[1.04]" : "grayscale"
                        }`}
                      />
                      <span
                        className={`absolute bottom-3 right-3 flex items-center gap-1.5 rounded-sm bg-signal px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-bg transition-opacity duration-300 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        {item.url ? <ArrowUpRight aria-hidden="true" strokeWidth={2} className="h-3 w-3" /> : <ArrowDown aria-hidden="true" strokeWidth={2} className="h-3 w-3" />}
                        {item.url ? "Buka situs" : "Lihat detail"}
                      </span>
                    </div>

                    <div className="px-4 pb-5 pt-4">
                      <div className="flex justify-between border-b border-signal/40 pb-2 font-mono text-[10px] uppercase tracking-wider text-faint">
                        <span>{item.stack[0]}</span>
                        <span>{item.year ?? item.domain}</span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-fg">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-dim">
                        {item.tagline ?? item.description}
                      </p>
                    </div>
                  </article>

                  {/* Gelapkan kartu samping */}
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{ opacity: isActive ? 0 : abs === 1 ? 0.45 : 0.7 }}
                    transition={{ duration: reduce ? 0 : 0.4 }}
                    className="pointer-events-none absolute inset-0 rounded-lg bg-bg"
                  />
                </motion.button>
              </div>
            );
          })}
        </motion.div>

        {/* Kontrol */}
        <div className="relative flex items-center justify-between px-5 pb-6 md:px-8">
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-faint md:block">
            {current.stack.join(" · ")}
          </span>
          <div className="mx-auto flex items-center gap-5 md:mx-0 md:absolute md:left-1/2 md:-translate-x-1/2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Project sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-signal hover:text-signal"
            >
              <ArrowLeft aria-hidden="true" strokeWidth={2} className="h-4 w-4" />
            </button>
            <span className="min-w-16 text-center font-mono text-xs tracking-widest text-faint" aria-live="polite">
              <span className="text-signal">{pad(active + 1)}</span> / {pad(n)}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Project berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-signal hover:text-signal"
            >
              <ArrowRight aria-hidden="true" strokeWidth={2} className="h-4 w-4" />
            </button>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-faint md:block">
            Geser atau pakai ← →
          </span>
        </div>
      </div>

      {/* Detail project aktif */}
      <div className="mx-auto max-w-6xl px-5 pt-14 md:px-8 md:pt-20">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-10 md:grid-cols-12 md:gap-12"
          >
            <div className="md:col-span-7">
              <div className="flex items-baseline gap-4 font-mono text-xs text-faint">
                <span>{pad(active + 1)}</span>
                <span className="h-px w-10 bg-line" />
                {current.live ? (
                  <span className="flex items-center gap-2 text-signal">
                    <span className="h-1.5 w-1.5 bg-signal" />
                    LIVE DI PRODUCTION
                  </span>
                ) : (
                  <span>{current.year}</span>
                )}
              </div>
              <h3 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-6xl">{current.title}</h3>
              {current.tagline && <p className="mt-2 text-fg/80">{current.tagline}</p>}
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-dim">{current.description}</p>
            </div>

            <div className="flex flex-col md:col-span-5">
              {current.features && (
                <ul className="flex flex-col border-t border-line">
                  {current.features.map((f) => (
                    <li key={f} className="flex gap-3 border-b border-line py-2.5 text-sm text-dim">
                      <span className="text-faint">—</span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-5 flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-wider text-faint">
                {current.stack.map((s) => (
                  <li key={s} className="rounded-full border border-line px-3 py-1">
                    {s}
                  </li>
                ))}
              </ul>
              {current.url && (
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-signal px-6 py-3 text-sm font-semibold text-bg transition-transform hover:-translate-y-0.5"
                >
                  Kunjungi situsnya
                  <ArrowUpRight aria-hidden="true" strokeWidth={2} className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
