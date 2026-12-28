"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { TelegramIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { avatarSrc } from "@/lib/site";
import type { Settings } from "@/lib/settings";

const links = [
  { href: "/essays", label: "Essays" },
  { href: "/startups", label: "Startups" },
  { href: "/about", label: "About me" },
];

const Navbar = ({ profile }: { profile: Settings["profile"] }) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="container-site sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="rounded-[26px] border border-black/[0.06] bg-background/70 shadow-[0_8px_32px_rgb(0_0_0/0.06)] backdrop-blur-xl backdrop-saturate-150">
        <nav
          className="flex h-[52px] items-center justify-between pl-2 pr-1.5"
          aria-label="Main"
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-foreground/[0.04]"
          >
            <Image
              src={avatarSrc(profile)}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full object-cover"
              priority
            />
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
            <a
              href={profile.chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[14px] font-medium tracking-[-0.01em] text-background transition-[opacity,transform] duration-200 hover:opacity-85 active:scale-[0.97]"
            >
              <HugeiconsIcon icon={TelegramIcon} className="size-4" />
              Let&apos;s chat
            </a>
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
                open ? "border-black/[0.06]" : "border-transparent",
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
              <a
                href={profile.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  transitionDelay: open ? `${60 + links.length * 40}ms` : "0ms",
                }}
                className={cn(
                  "btn-primary mt-2 w-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.98]",
                  open
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-1 opacity-0",
                )}
              >
                <HugeiconsIcon icon={TelegramIcon} className="size-4" />
                Let&apos;s chat
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export { Navbar };
