"use client";

import { useEffect, useRef } from "react";
import createGlobe from "cobe";

type RGB = [number, number, number];
type LatLng = [number, number];

// Apple's system blue, the route; a softer blue for the legs already flown
const ACCENT: RGB = [0.04, 0.52, 1];
const TRAIL: RGB = [0.62, 0.79, 1];
const IDLE: RGB = [0.62, 0.64, 0.7];

const LOOK = {
  dark: 0,
  baseColor: [1, 1, 1] as RGB,
  glowColor: [0.98, 0.98, 1] as RGB,
  mapBrightness: 5,
  mapBaseBrightness: 0.03,
};

// how long one leg of the route takes to draw, and how many past legs stay
export const FLIGHT_MS = 1700;
const TRAIL_LEGS = 3;
// how close the camera sits over a city, and how far it backs off to
// cross an ocean
const NEAR = 2;
const FAR = 1;

// the rotation that puts a longitude at the front of the globe
const phiFor = (lng: number) => Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2);

// the tilt that brings a latitude to the middle of the globe's face,
// kept gentle so the poles never swing into view
const thetaFor = (lat: number) =>
  Math.max(-0.6, Math.min(0.9, (lat * Math.PI) / 180));

// the shortest way round from one angle to another, in -π..π
const turn = (from: number, to: number) => {
  const d = (to - from) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d;
};

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const RAD = Math.PI / 180;
const toVec = ([lat, lng]: LatLng) => [
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
];

// the angle between two places, as seen from the middle of the earth
const between = (a: LatLng, b: LatLng) => {
  const [x1, y1, z1] = toVec(a);
  const [x2, y2, z2] = toVec(b);
  return Math.acos(Math.min(1, Math.max(-1, x1 * x2 + y1 * y2 + z1 * z2)));
};

// the point a fraction t of the way along the great circle from a to b
const along = (a: LatLng, b: LatLng, t: number): LatLng => {
  const [x1, y1, z1] = toVec(a);
  const [x2, y2, z2] = toVec(b);
  const angle = between(a, b);
  if (angle < 1e-6) return b;
  const s1 = Math.sin((1 - t) * angle) / Math.sin(angle);
  const s2 = Math.sin(t * angle) / Math.sin(angle);
  const x = s1 * x1 + s2 * x2;
  const y = s1 * y1 + s2 * y2;
  const z = s1 * z1 + s2 * z2;
  return [Math.atan2(z, Math.hypot(x, y)) / RAD, Math.atan2(y, x) / RAD];
};

/**
 * Dotted WebGL globe that flies a route between cities on its own. Each
 * time the focus changes it draws the line from the last city to the new
 * one, the camera backing off, following its tip and diving in to land with
 * the city in the exact middle. The last few legs stay as a soft trail.
 */
export function Globe({
  locations,
  focus = null,
  className,
}: {
  /** [latitude, longitude] of each marked city */
  locations: LatLng[];
  /** index of the city the route flies to */
  focus?: number | null;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focus);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // cobe re-parents its canvas, so the canvas is created here, outside react
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "width:100%;height:100%";
    host.append(canvas);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let size = host.offsetWidth;

    const start = locations[focusRef.current ?? 0] ?? [0, 0];
    let phi = phiFor(start[1]);
    let theta = thetaFor(start[0]);
    let zoom = NEAR;

    const globe = createGlobe(canvas, {
      ...LOOK,
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width: size,
      height: size,
      phi,
      theta,
      scale: zoom,
      diffuse: 1.1,
      mapSamples: 18000,
      markerColor: ACCENT,
      markers: [],
      arcColor: ACCENT,
      arcWidth: 0.9,
      arcHeight: 0.25,
      arcs: [],
      markerElevation: 0.01,
    });

    // the route: legs already flown, and the one being drawn
    const trail: { from: LatLng; to: LatLng }[] = [];
    const visited = new Set<number>();
    let leg: { from: LatLng; to: LatLng; at: number; span: number } | null =
      null;
    let shown: number | null = null;
    let pulse = 0;

    let last = 0;
    let frame = 0;
    let visible = true;

    const render = (now: number) => {
      // steps are sized by time, so every screen flies at the same speed
      const step = Math.min(50, now - last) / 16.7;
      last = now;
      const focused = focusRef.current;
      const target = focused === null ? undefined : locations[focused];

      // a new city: start a leg from where we were
      if (focused !== shown) {
        if (leg) {
          trail.push({ from: leg.from, to: leg.to });
          if (trail.length > TRAIL_LEGS) trail.shift();
        }
        const from = shown === null ? undefined : locations[shown];
        leg =
          from && target
            ? {
                from,
                to: target,
                at: reducedMotion ? now - FLIGHT_MS : now,
                span: between(from, target),
              }
            : null;
        if (shown !== null) visited.add(shown);
        shown = focused;
        pulse = 0;
      }

      // draw the leg a little further
      const progress = leg ? Math.min(1, (now - leg.at) / FLIGHT_MS) : 1;
      const flying = progress < 1;
      const head =
        leg && flying ? along(leg.from, leg.to, ease(progress)) : target;

      // follow the tip of the line, backing off on long legs
      const height = leg ? Math.min(1, leg.span / 0.9) : 0;
      const wanted =
        flying && progress < 0.6 ? NEAR + (FAR - NEAR) * height : NEAR;
      const follow = reducedMotion ? 1 : 1 - Math.pow(0.88, step);
      const dolly = reducedMotion ? 1 : 1 - Math.pow(0.95, step);
      if (head) {
        phi += turn(phi, phiFor(head[1])) * follow;
        theta += (thetaFor(head[0]) - theta) * follow;
      }
      zoom += (wanted - zoom) * dolly;

      // markers keep their size on screen however close the camera is
      pulse += reducedMotion ? 0 : 0.07 * step;
      globe.update({
        arcs: [
          ...trail.map((l) => ({ ...l, color: TRAIL })),
          ...(leg && head ? [{ from: leg.from, to: head, color: ACCENT }] : []),
        ],
        markers: [
          ...locations.map((location, i) => ({
            location,
            size:
              (i === focused && !flying
                ? 0.075 + Math.sin(pulse) * 0.012
                : 0.04) / zoom,
            color: i === focused || visited.has(i) ? ACCENT : IDLE,
          })),
          // the tip of the line, while it flies
          ...(flying && head
            ? [{ location: head, size: 0.055 / zoom, color: ACCENT }]
            : []),
        ],
      });

      globe.update({ phi, theta, scale: zoom });
      if (visible) frame = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (host.offsetWidth === size) return;
      size = host.offsetWidth;
      globe.update({ width: size, height: size });
    });
    resizeObserver.observe(host);

    // only draw while the globe is on screen
    const viewObserver = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) frame = requestAnimationFrame(render);
    });
    viewObserver.observe(host);

    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      globe.destroy();
      host.replaceChildren();
    };
  }, [locations]);

  return <div ref={hostRef} className={className} />;
}
