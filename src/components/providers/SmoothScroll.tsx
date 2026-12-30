"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** The active Lenis instance (null when reduced motion / not mounted). */
let activeLenis: Lenis | null = null;

/** Scroll to an element, through Lenis when it's running. */
export function scrollToElement(el: HTMLElement, offset = 0) {
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  if (activeLenis) {
    activeLenis.scrollTo(top);
  } else {
    window.scrollTo({ top, behavior: "smooth" });
  }
}

/**
 * Wires Lenis smooth-scroll into the GSAP ticker so ScrollTrigger and the
 * momentum scroll stay perfectly in sync. Skips entirely when the user
 * prefers reduced motion (native scroll takes over, animations degrade).
 */
export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    gsap.registerPlugin(ScrollTrigger);

    if (prefersReduced) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      // Higher lerp = tighter tracking = snappier (less floaty smoothing).
      lerp: 0.16,
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 1.6,
      // Smooth in-page #anchor links, clearing the fixed navbar + section bar.
      anchors: { offset: -112 },
      // Touch scroll stays native for reliability on mobile.
    });
    lenisRef.current = lenis;
    activeLenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    // Dev-only: expose the instance so tooling can jump to sections.
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Recalculate once fonts/images settle.
    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);

    return () => {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      activeLenis = null;
    };
  }, []);

  // On client-side navigation, jump to top and recompute triggers.
  // Deferred to the next frame so it runs AFTER the browser's own scroll
  // handling, then re-synced so Lenis and the window agree on 0.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const lenis = lenisRef.current;
      // Honor in-page targets on arrival (e.g. /portfolio#web), else top.
      const hash = window.location.hash.slice(1);
      const target = hash ? document.getElementById(decodeURIComponent(hash)) : null;
      const top = target
        ? target.getBoundingClientRect().top + window.scrollY - 112
        : 0;
      window.scrollTo(0, top);
      if (lenis) {
        lenis.scrollTo(top, { immediate: true, force: true });
        lenis.resize();
      }
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  // A link to the page you're already on doesn't navigate, so scroll to the
  // top instead of doing nothing (e.g. "Start a project" on /contact).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.hash || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;
      const here = window.location;
      if (link.origin !== here.origin || link.pathname !== here.pathname || link.search !== here.search) return;
      if (activeLenis) activeLenis.scrollTo(0, { force: true });
      else window.scrollTo(0, 0);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return <>{children}</>;
}
