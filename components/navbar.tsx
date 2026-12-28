"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconTakeover } from "@/components/icon-takeover";
import { cn } from "@/lib/utils";
import { avatarSrc } from "@/lib/site";
import type { Settings } from "@/lib/settings";

const links = [
  { href: "/essays", label: "Essays" },
  { href: "/startups", label: "Startups" },
  { href: "/about", label: "About me" },
];

// where "Book a call" leads
const CONSULTING = "/consulting";

// one climb of orange up the u: the ripple plus the last dot's delay
const PLAY_MS = 720;

/** Whether the navbar sits over a part of the page marked `data-navbar="dark"`. */
function useOverDark(pathname: string) {
  // the home page opens on its dark hero, so it is right from the first paint
  const [over, setOver] = useState<{ path: string; dark: boolean } | null>(
    null,
  );
  useEffect(() => {
    const part = document.querySelector('[data-navbar="dark"]');
    if (!part) return;
    // only the strip of the window behind the navbar counts
    const observer = new IntersectionObserver(
      ([entry]) => setOver({ path: pathname, dark: entry.isIntersecting }),
      { rootMargin: "-30px 0px -90% 0px" },
    );
    observer.observe(part);
    return () => observer.disconnect();
  }, [pathname]);
  return over?.path === pathname ? over.dark : pathname === "/";
}

const Navbar = ({ profile }: { profile: Settings["profile"] }) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // the icon over the photo has been clicked, and glows until left alone
  const [lit, setLit] = useState(false);
  const litUntil = useRef(0);
  const dimming = useRef<ReturnType<typeof setTimeout>>(undefined);
  // the page changes at once and the cursor moves on, so a click always gets
  // to play through once before it can be cleared
  const dim = () => {
    clearTimeout(dimming.current);
    dimming.current = setTimeout(
      () => setLit(false),
      Math.max(0, litUntil.current - Date.now()),
    );
  };
  const light = () => {
    clearTimeout(dimming.current);
    litUntil.current = Date.now() + PLAY_MS;
    setLit(true);
    // a tap never "leaves", so on touch screens it clears by itself
    if (!window.matchMedia("(hover: hover)").matches) dim();
  };
  const dark = useOverDark(pathname);
  // the consulting page has its own button, and it should be the only one
  const showBook = pathname !== CONSULTING;

  return (
    // a set height, so the phone menu opens over the page and never pushes it
    <header className="container-site sticky top-0 z-50 h-[66px] px-3 pt-3 sm:h-[70px] sm:px-6 sm:pt-4">
      <div
        className={cn(
          "rounded-[26px] border shadow-[0_8px_32px_rgb(0_0_0/0.06)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,color] duration-300",
          // on dark glass the same markup turns white on black
          dark
            ? "border-white/10 text-white [--background:#0b0b0c] [--foreground:#ffffff]"
            : "border-black/[0.06] text-foreground",
          // thicker glass behind the open menu, which covers more of the page
          dark
            ? open
              ? "bg-[#1c1c1e]/85"
              : "bg-[#1c1c1e]/60"
            : open
              ? "bg-background/90"
              : "bg-background/70",
        )}
      >
        <nav
          className="flex h-[52px] items-center justify-between pl-2 pr-1.5"
          aria-label="Main"
        >
          <Link
            href="/"
            data-lit={lit || undefined}
            onClick={light}
            onPointerLeave={dim}
            onBlur={dim}
            className="group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-foreground/[0.04]"
          >
            {/* the photo turns into the site's icon on hover, orange on click */}
            <span className="relative size-8 overflow-hidden rounded-full">
              <Image
                src={avatarSrc(profile)}
                alt=""
                width={32}
                height={32}
                // gone once the icon covers it, or its edge shows as a thin ring
                className="size-8 object-cover group-hover:invisible group-hover:[transition:visibility_0s_300ms] group-focus-visible:invisible group-data-lit:invisible"
                priority
              />
              <IconTakeover className="absolute inset-0 size-8" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em]">
              {profile.name}
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {links.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[14px] font-medium tracking-[-0.01em] transition-colors",
                    active
                      ? "bg-foreground/[0.06] text-foreground"
                      : "text-foreground/60 hover:bg-foreground/[0.04] hover:text-foreground",
                  )}
                >
                  {label}
                </Link>
              );
            })}
            {showBook && (
              <Link
                href={CONSULTING}
                className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[14px] font-medium tracking-[-0.01em] text-background transition-[opacity,transform] duration-200 hover:opacity-85 active:scale-[0.97]"
              >
                Book a call
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative flex size-10 items-center justify-center rounded-full transition-[background-color,transform] duration-200 hover:bg-foreground/[0.04] active:scale-90 md:hidden"
          >
            {/* two bars that cross into an x */}
            <span
              aria-hidden
              className={cn(
                "absolute h-[1.5px] w-[18px] rounded-full bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]",
                open ? "rotate-45" : "-translate-y-[4px]",
              )}
            />
            <span
              aria-hidden
              className={cn(
                "absolute h-[1.5px] w-[18px] rounded-full bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]",
                open ? "-rotate-45" : "translate-y-[4px]",
              )}
            />
          </button>
        </nav>

        {/* grows open by animating its row from 0 to its height */}
        <div
          id="mobile-menu"
          inert={!open}
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.2,0,0,1)] md:hidden",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden">
            <div
              className={cn(
                "border-t p-2 transition-colors duration-300",
                open ? "border-foreground/[0.08]" : "border-transparent",
              )}
            >
              {links.map(({ href, label }, i) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                  className={cn(
                    "block rounded-2xl px-3 py-3 text-[17px] font-medium tracking-[-0.02em] transition-[opacity,transform,background-color] duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-foreground/[0.04] active:scale-[0.98]",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1 opacity-0",
                    pathname.startsWith(href)
                      ? "text-foreground"
                      : "text-foreground/70",
                  )}
                >
                  {label}
                </Link>
              ))}
              {showBook && (
                <Link
                  href={CONSULTING}
                  onClick={() => setOpen(false)}
                  style={{
                    transitionDelay: open
                      ? `${60 + links.length * 40}ms`
                      : "0ms",
                  }}
                  className={cn(
                    "btn-primary mt-2 w-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.98]",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1 opacity-0",
                  )}
                >
                  Book a call
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export { Navbar };
