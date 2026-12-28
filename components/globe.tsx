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

const AUTO_SPIN = 0.003;
// frames one leg of the route takes to draw, and how many past legs stay
const LEG_FRAMES = 80;
const TRAIL_LEGS = 3;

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

// the point a fraction t of the way along the great circle from a to b
const along = (a: LatLng, b: LatLng, t: number): LatLng => {
  const [x1, y1, z1] = toVec(a);
  const [x2, y2, z2] = toVec(b);
  const angle = Math.acos(
    Math.min(1, Math.max(-1, x1 * x2 + y1 * y2 + z1 * z2)),
  );
  if (angle < 1e-6) return b;
  const s1 = Math.sin((1 - t) * angle) / Math.sin(angle);
  const s2 = Math.sin(t * angle) / Math.sin(angle);
  const x = s1 * x1 + s2 * x2;
  const y = s1 * y1 + s2 * y2;
  const z = s1 * z1 + s2 * z2;
  return [Math.atan2(z, Math.hypot(x, y)) / RAD, Math.atan2(y, x) / RAD];
};

/**
 * Dotted WebGL globe that flies a route between cities. Each time the
 * focus changes it draws the line from the last city to the new one, the
 * camera following its tip, and leaves the last few legs as a soft trail.
 * Drag it in any direction (with inertia); `onInteract` fires when someone
 * grabs it, so the caller can pause its tour.
 */
export function Globe({
  locations,
  focus = null,
  onInteract,
  className,
}: {
  /** [latitude, longitude] of each marked city */
  locations: LatLng[];
  /** index of the city the route flies to */
  focus?: number | null;
  onInteract?: () => void;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focus);
  const interactRef = useRef(onInteract);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  useEffect(() => {
    interactRef.current = onInteract;
  }, [onInteract]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // cobe re-parents its canvas, so the canvas is created here, outside react
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "width:100%;height:100%;cursor:grab;touch-action:pan-y";
    host.append(canvas);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let size = host.offsetWidth;

    const start = locations[focusRef.current ?? 0] ?? [0, 0];
    let phi = phiFor(start[1]);
    let theta = thetaFor(start[0]);

    const globe = createGlobe(canvas, {
      ...LOOK,
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width: size,
      height: size,
      phi,
      theta,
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
    let leg: { from: LatLng; to: LatLng; frame: number } | null = null;
    let shown: number | null = null;
    let pulse = 0;

    // dragging
    let drag: { x: number; y: number } | null = null;
    let velocity = { x: 0, y: 0 };
    let free = false; // let go after a drag: no steering until the next city

    // the cursor's place, -1..1 from the middle of the window, and the lean
    const pointer = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };

    let frame = 0;
    let visible = true;

    const render = () => {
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
            ? { from, to: target, frame: reducedMotion ? LEG_FRAMES : 0 }
            : null;
        if (shown !== null) visited.add(shown);
        shown = focused;
        free = false;
        pulse = 0;
      }

      // draw the leg a little further
      let head: LatLng | undefined = target;
      if (leg) {
        if (leg.frame < LEG_FRAMES) leg.frame += 1;
        const t = ease(leg.frame / LEG_FRAMES);
        head = along(leg.from, leg.to, t);
      }
      const flying = Boolean(leg && leg.frame < LEG_FRAMES);

      // camera: follow the tip of the line, else the city; drag wins
      if (drag === null) {
        if (head && !free) {
          const k = reducedMotion ? 1 : flying ? 0.09 : 0.06;
          phi += turn(phi, phiFor(head[1])) * k;
          theta += (thetaFor(head[0]) - theta) * k;
        } else {
          phi += velocity.x + (reducedMotion || free ? 0 : AUTO_SPIN);
          theta = Math.max(-0.8, Math.min(1, theta + velocity.y));
        }
        velocity = { x: velocity.x * 0.93, y: velocity.y * 0.93 };
      }

      pulse += reducedMotion ? 0 : 0.07;
      globe.update({
        arcs: [
          ...trail.map((l) => ({ ...l, color: TRAIL })),
          ...(leg && head ? [{ from: leg.from, to: head, color: ACCENT }] : []),
        ],
        markers: [
          ...locations.map((location, i) => ({
            location,
            size:
              i === focused && !flying ? 0.07 + Math.sin(pulse) * 0.014 : 0.035,
            color: i === focused || visited.has(i) ? ACCENT : IDLE,
          })),
          // the tip of the line, while it flies
          ...(flying && head
            ? [{ location: head, size: 0.05, color: ACCENT }]
            : []),
        ],
      });

      lean.x += (pointer.x - lean.x) * 0.08;
      lean.y += (pointer.y - lean.y) * 0.08;
      globe.update({
        phi: phi + lean.x * 0.25,
        theta: theta + lean.y * 0.08,
      });
      if (visible) frame = requestAnimationFrame(render);
    };

    const onPointerDown = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
      velocity = { x: 0, y: 0 };
      free = true;
      interactRef.current?.();
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (drag === null) return;
      velocity = {
        x: (e.clientX - drag.x) * 0.006,
        y: (e.clientY - drag.y) * 0.004,
      };
      phi += velocity.x;
      theta = Math.max(-0.8, Math.min(1, theta + velocity.y));
      drag = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => {
      drag = null;
      canvas.style.cursor = "grab";
    };
    const onWindowPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("pointermove", onWindowPointerMove);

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
      window.removeEventListener("pointermove", onWindowPointerMove);
      globe.destroy();
      host.replaceChildren();
    };
  }, [locations]);

  return <div ref={hostRef} className={className} />;
}
