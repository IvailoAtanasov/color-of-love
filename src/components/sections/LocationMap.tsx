"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
import { site } from "@/content/site";
import "maplibre-gl/dist/maplibre-gl.css";

/**
 * Map in the site's colours. OpenStreetMap data served free by OpenFreeMap (no account, no key,
 * no cookies), drawn with MapLibre. The library (~300 KB) only loads when the map is about to scroll into view.
 */
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const C = {
  ground: "#efe6da", // cashmere
  residential: "#e9ddcd",
  building: "#e3d5c3",
  buildingLine: "#d9c6b0",
  park: "#dfd3bd",
  water: "#cdb8a0",
  road: "#f8f2ea",
  roadCasing: "#d9c6b0",
  major: "#f3e3d3",
  majorCasing: "#c9ae94",
  rail: "#c9ae94",
  label: "#6b5546",
  labelStrong: "#3b2a21",
  halo: "#efe6da",
};

/** Recolour the stock "positron" style into the cashmere / cappuccino palette, with Bulgarian labels. */
function brandStyle(style: StyleSpecification): StyleSpecification {
  const name = ["coalesce", ["get", "name:bg"], ["get", "name"]];
  style.layers = style.layers.filter((l) => !l.id.includes("shield")).map((l) => {
    const paint = { ...(l.paint as Record<string, unknown>) };
    const layout = { ...(l.layout as Record<string, unknown>) };
    const id = l.id;
    if (l.type === "background") paint["background-color"] = C.ground;
    else if (id === "water") paint["fill-color"] = C.water;
    else if (id === "waterway") paint["line-color"] = C.water;
    else if (id === "park" || id === "landcover_wood") paint["fill-color"] = C.park;
    else if (id === "landuse_residential") paint["fill-color"] = C.residential;
    else if (id === "building") {
      paint["fill-color"] = C.building;
      paint["fill-outline-color"] = C.buildingLine;
    } else if (l.type === "fill" && id.startsWith("road")) paint["fill-color"] = C.ground;
    else if (l.type === "line" && id.startsWith("road")) paint["line-color"] = C.ground;
    else if (l.type === "line" && id.includes("casing")) paint["line-color"] = id.includes("major") || id.includes("motorway") ? C.majorCasing : C.roadCasing;
    else if (l.type === "line" && (id.includes("major") || id.includes("motorway"))) paint["line-color"] = C.major;
    else if (l.type === "line" && id.startsWith("highway")) paint["line-color"] = C.road;
    else if (l.type === "line" && id.startsWith("railway")) paint["line-color"] = id.includes("dash") ? C.ground : C.rail;
    else if (l.type === "line" && id.startsWith("boundary")) paint["line-color"] = C.rail;
    else if (l.type === "line" && id.startsWith("aeroway")) paint["line-color"] = C.road;
    else if (l.type === "fill" && id.startsWith("aeroway")) paint["fill-color"] = C.residential;
    else if (l.type === "symbol") {
      layout["text-field"] = name;
      paint["text-color"] = id.startsWith("label_city") || id.startsWith("label_country") ? C.labelStrong : C.label;
      paint["text-halo-color"] = C.halo;
      paint["text-halo-width"] = 1.2;
    }
    return { ...l, paint, layout } as typeof l;
  });
  return style;
}

const directions = [
  { label: "Google Maps", href: `https://www.google.com/maps/dir/?api=1&destination=${site.geo.lat},${site.geo.lng}` },
  { label: "Waze", href: `https://waze.com/ul?ll=${site.geo.lat},${site.geo.lng}&navigate=yes` },
  { label: "Apple Maps", href: `https://maps.apple.com/?daddr=${site.geo.lat},${site.geo.lng}` },
];

export function LocationMap() {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "error">("idle");

  useEffect(() => {
    const el = box.current!;
    let map: MapLibreMap | null = null;
    let cancelled = false;

    const load = async () => {
      try {
        const [ml, styleJson] = await Promise.all([
          import("maplibre-gl"),
          fetch(STYLE_URL).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.json() as Promise<StyleSpecification>;
          }),
        ]);
        if (cancelled) return;
        ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
        const center: [number, number] = [site.geo.lng, site.geo.lat];
        map = new ml.Map({
          container: el,
          style: brandStyle(styleJson),
          center,
          zoom: 15.4,
          minZoom: 11,
          maxZoom: 18,
          pitch: 30,
          attributionControl: false,
          // One finger / plain scroll keeps scrolling the page; two fingers or Ctrl + scroll move the map.
          cooperativeGestures: true,
          locale: {
            "CooperativeGesturesHandler.WindowsHelpText": "Използвайте Ctrl + скрол, за да мащабирате картата",
            "CooperativeGesturesHandler.MacHelpText": "Използвайте ⌘ + скрол, за да мащабирате картата",
            "CooperativeGesturesHandler.MobileHelpText": "Използвайте два пръста, за да местите картата",
            "NavigationControl.ZoomIn": "Приближи",
            "NavigationControl.ZoomOut": "Отдалечи",
            "NavigationControl.ResetBearing": "Север нагоре",
          },
        });
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        map.addControl(new ml.AttributionControl({ compact: true }), "top-left");

        const pin = document.createElement("div");
        pin.className = "map-pin";
        pin.innerHTML =
          '<span class="map-pin__pulse"></span><span class="map-pin__body"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.2 1.5-1.9 3.2-3.2 5.4-3.2 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></span>';
        pin.setAttribute("aria-label", `${site.name} – ${site.address}`);
        new ml.Marker({ element: pin, anchor: "bottom" }).setLngLat(center).addTo(map);

        // Keep the pin clear of the address card (bottom on phones, left on wider screens).
        const fitPadding = () => {
          const c = card.current;
          if (!map || !c) return;
          const wide = el.clientWidth >= 640;
          map.setPadding({ top: 0, right: 0, bottom: 0, left: wide ? c.offsetWidth + 24 : 0 });
        };
        fitPadding();
        map.on("resize", fitPadding);
        map.once("load", () => !cancelled && setState("ready"));
        map.on("error", (e) => console.warn("map:", e.error?.message));
      } catch {
        if (!cancelled) setState("error");
      }
    };

    // Load only when the map is close to the viewport.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          void load();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      map?.remove();
    };
  }, []);

  return (
    <div className="relative mt-20 overflow-hidden rounded-[28px] bg-espresso sm:rounded-[40px]">
      <div className="relative">
        <div
          ref={box}
          role="region"
          aria-label={`Карта: ${site.address}`}
          className="h-[320px] w-full sm:h-[460px]"
        />

        {/* Shown until the tiles arrive, and if they cannot load */}
        <div
          aria-hidden={state === "ready"}
          className={`pointer-events-none absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(201_174_148/.25)_46px_48px),repeating-linear-gradient(0deg,transparent_0_46px,rgb(201_174_148/.25)_46px_48px)] bg-cashmere-deep transition-opacity duration-700 ${state === "ready" ? "opacity-0" : "opacity-100"}`}
        >
          <span className="text-sm text-cocoa">{state === "error" ? "Картата не можа да се зареди." : "Зареждане на картата…"}</span>
        </div>
      </div>

      {/* Address card */}
      <div ref={card} className="bg-espresso p-5 text-cashmere sm:absolute sm:bottom-6 sm:left-6 sm:max-w-[360px] sm:rounded-2xl sm:bg-espresso/90 sm:shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] sm:backdrop-blur-md">
        <p className="font-display text-2xl leading-tight">{site.name}</p>
        <p className="mt-1 text-sm text-latte">{site.address}</p>
        <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-sand">Упътване с</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {directions.map((d) => (
            <li key={d.label}>
              <a
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full border border-cashmere/30 px-3.5 py-1.5 text-xs font-bold transition-colors hover:bg-cashmere hover:text-espresso"
              >
                {d.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
