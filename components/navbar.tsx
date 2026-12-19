"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Eye, Menu, X } from "lucide-react";
import { useObservatory } from "./observatory-context";

const NAVIGATION = [
  {
    label: "Flinders Stargazing",
    href: "/flinders-stargazing",
    children: [
      { label: "Overview", href: "/flinders-stargazing" },
      { label: "Packages & Pricing", href: "/more-information" },
      { label: "Monthly Constellation", href: "/monthly-constellation" },
      { label: "Untamed Escapes", href: "/untamed-escapes" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  {
    label: "Schools & Camps",
    href: "/services",
    children: [
      { label: "All Services", href: "/services" },
      { label: "Astronomy Programmes", href: "/astronomy" },
      { label: "Camp Activities", href: "/camp-activities" },
      { label: "Junior School", href: "/junior-school" },
      { label: "High Altitude Ballooning", href: "/hab" },
    ],
  },
  { label: "Hospitality", href: "/hospitality" },
  { label: "Gallery", href: "/photo-gallery" },
  { label: "Contact", href: "/contact-us" },
] as const;

function NightVisionButton({
  nightVision,
  onToggle,
  compact = false,
}: {
  nightVision: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={
        nightVision
          ? "Switch back to standard night theme"
          : "Astronomer's Red-Light Mode (preserves night vision)"
      }
      aria-label="Toggle Astronomer's Red-Light Mode"
      aria-pressed={nightVision}
      className={`flex shrink-0 items-center justify-center rounded-full border transition-all ${
        compact ? "p-2" : "h-9 w-9"
      } ${
        nightVision
          ? "border-accent bg-accent/20 text-accent shadow-[0_0_16px_var(--cosmos-glow)]"
          : "border-border bg-white/[0.03] text-muted hover:border-border-strong hover:text-foreground"
      }`}
    >
      <Eye className="h-4 w-4" />
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { nightVision, toggleNightVision } = useObservatory();
  const [menuState, setMenuState] = useState<{
    path: string;
    dropdown: string | null;
    mobile: boolean;
  }>({ path: pathname, dropdown: null, mobile: false });

  const openDropdown = menuState.path === pathname ? menuState.dropdown : null;
  const mobileOpen = menuState.path === pathname ? menuState.mobile : false;
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const setOpenDropdown = (dropdown: string | null) => {
    setMenuState((prev) => ({
      path: pathname,
      dropdown,
      mobile: prev.path === pathname ? prev.mobile : false,
    }));
  };

  const setMobileOpen = (mobile: boolean | ((prev: boolean) => boolean)) => {
    setMenuState((prev) => {
      const currentMobile = prev.path === pathname ? prev.mobile : false;
      return {
        path: pathname,
        dropdown: null,
        mobile: typeof mobile === "function" ? mobile(currentMobile) : mobile,
      };
    });
  };

  const closeAllMenus = () => {
    cancelCloseTimer();
    setMenuState({ path: pathname, dropdown: null, mobile: false });
  };

  const openMenu = (label: string) => {
    cancelCloseTimer();
    setOpenDropdown(label);
  };

  const scheduleCloseMenu = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
      closeTimerRef.current = null;
    }, 160);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cancelCloseTimer();
        setMenuState((prev) => ({ ...prev, dropdown: null, mobile: false }));
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        cancelCloseTimer();
        setMenuState((prev) => ({ ...prev, dropdown: null, mobile: false }));
      }
    };
    const syncScroll = () => setScrolled(window.scrollY > 24);
    const rafId = window.requestAnimationFrame(syncScroll);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => {
      cancelCloseTimer();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", syncScroll);
    };
  }, []);

  const isBookingActive = pathname === "/book-online";
  const isHeroTop = pathname === "/" && !scrolled && !mobileOpen && openDropdown === null;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        isHeroTop
          ? "border-transparent bg-transparent backdrop-blur-none"
          : "border-border/60 bg-background/80 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={closeAllMenus}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong/60 bg-white/95 p-1 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/logo.png"
              alt="Stellar Science"
              width={32}
              height={32}
              loading="eager"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="whitespace-nowrap text-sm font-semibold tracking-wider text-foreground uppercase">
            Stellar Science
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAVIGATION.map((item) => {
            const navChildren = "children" in item ? item.children : undefined;
            const isActive =
              pathname === item.href ||
              (navChildren ? navChildren.some((child) => pathname === child.href) : false);

            if (!navChildren) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => {
                    cancelCloseTimer();
                    setOpenDropdown(null);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent/15 text-accent"
                      : "text-foreground/80 hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            const isOpen = openDropdown === item.label;

            return (
              <div
                key={item.label}
                className="relative shrink-0"
                onMouseEnter={() => openMenu(item.label)}
                onMouseLeave={scheduleCloseMenu}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    cancelCloseTimer();
                    setOpenDropdown(null);
                  }
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    cancelCloseTimer();
                    setOpenDropdown(isOpen ? null : item.label);
                  }}
                  aria-expanded={isOpen}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive || isOpen
                      ? "bg-accent/15 text-accent"
                      : "text-foreground/80 hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-accent" : "text-muted"
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 3 }}
                      transition={{ duration: 0.14, ease: "easeOut" }}
                      onMouseEnter={() => openMenu(item.label)}
                      onMouseLeave={scheduleCloseMenu}
                      className="absolute left-0 top-full z-50 pt-2"
                    >
                      <div className="observatory-panel-strong w-56 rounded-2xl p-1.5 shadow-2xl">
                        {navChildren.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              aria-current={childActive ? "page" : undefined}
                              onClick={closeAllMenus}
                              className={`block whitespace-nowrap rounded-xl px-3.5 py-2 text-sm transition-colors ${
                                childActive
                                  ? "bg-accent/15 font-medium text-accent"
                                  : "text-foreground/85 hover:bg-white/[0.06] hover:text-foreground"
                              }`}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <NightVisionButton nightVision={nightVision} onToggle={toggleNightVision} />

          <Link
            href="/book-online"
            aria-current={isBookingActive ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all ${
              isBookingActive
                ? "bg-accent text-background ring-2 ring-accent/50 ring-offset-2 ring-offset-background"
                : "bg-accent text-background hover:brightness-110"
            }`}
          >
            Book Online
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <NightVisionButton nightVision={nightVision} onToggle={toggleNightVision} compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="rounded-full border border-border p-2 text-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border bg-surface-strong backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobile" className="space-y-4 px-4 py-5">
              {NAVIGATION.map((item) => {
                const navChildren = "children" in item ? item.children : undefined;
                if (!navChildren) {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={closeAllMenus}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-accent/15 text-accent"
                          : "text-foreground hover:bg-white/5"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="px-3 font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                      {item.label}
                    </div>
                    <div className="grid grid-cols-1 gap-0.5 pl-2">
                      {navChildren.map((child) => {
                        const childActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            aria-current={childActive ? "page" : undefined}
                            onClick={closeAllMenus}
                            className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                              childActive
                                ? "bg-accent/15 font-medium text-accent"
                                : "text-foreground/85 hover:bg-white/5 hover:text-foreground"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="border-t border-border pt-4">
                <Link
                  href="/book-online"
                  aria-current={isBookingActive ? "page" : undefined}
                  onClick={closeAllMenus}
                  className="inline-flex whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background"
                >
                  Book Online
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
