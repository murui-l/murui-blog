"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getImageProps } from "next/image";
import type { Map as LeafletMap } from "leaflet";
import { teyvatMap, teyvatDestinations } from "@/lib/teyvat";
import { musicActions } from "@/lib/music-player-store";
import TeyvatLink from "./TeyvatLink";
import { teyvatVisits } from "./teyvat-visits";
import { requestTeyvatTravel } from "./TeyvatTravelEffects";
import "leaflet/dist/leaflet.css";
import "./Teyvat.css";

type View = { center: [number, number]; zoom: number; width: number };
const rememberedViews: Partial<Record<"home" | "atlas", View>> = {};
const compactMedia = "(max-width: 760px), (pointer: coarse)";
const compactMap = getImageProps({ src: teyvatMap.src, alt: "", width: 600, height: 510, quality: 75 }).props.src;

function DestinationCompass({ failed }: { failed: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return <>
    <button type="button" hidden={failed} className="world-compass" aria-label="打开目的地罗盘" aria-haspopup="dialog" aria-controls={id}
      ref={trigger} onClick={() => dialog.current?.showModal()}>
      <svg width="32" height="32" viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="20" cy="20" r="14" strokeWidth=".9" />
        <path d="M20 1v8m0 22v8M1 20h8m22 0h8M8 8l4 4m16 16 4 4" />
        <path d="M8 32l7-17L32 8l-7 17Z" strokeWidth="1.3"/>
        <path d="M15 15 32 8l-7 17-4-6Z" fill="currentColor" />
        <circle cx="20" cy="20" r="1.5" fill="currentColor" />
      </svg>
    </button>
    <dialog className="world-destinations" aria-label="目的地罗盘" id={id} ref={dialog}
      onClose={() => (failed ? document.getElementById("home-teyvat-map") : trigger.current)?.focus({ preventScroll: true })}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="world-destinations__body">
        <button type="button" className="world-destinations__close" aria-label="关闭目的地罗盘" onClick={() => dialog.current?.close()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>
        <nav aria-label="选择目的地">
          {teyvatDestinations.map(nation => <TeyvatLink key={nation.slug} nation={nation.slug} prefetch={false}
            onNavigate={() => dialog.current?.close()} style={{ "--nation-accent": nation.color } as CSSProperties}>
            {/* The same small local crests are already decoded on the map. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" width={36} height={36} src={nation.crest.src} loading="lazy" />
            {nation.name}
          </TeyvatLink>)}
        </nav>
      </div>
    </dialog>
  </>;
}

export default function TeyvatMap({ embedded = false }: { embedded?: boolean }) {
  const canvas = useRef<HTMLDivElement>(null);
  const instance = useRef<LeafletMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    let disposed = false;
    let resize: ResizeObserver | undefined;
    let visibility: IntersectionObserver | undefined;
    const cleanups: (() => void)[] = [];
    const element = canvas.current;
    const viewKey = embedded ? "home" : "atlas";
    async function mount() {
      try {
        const L = await import("leaflet");
        if (disposed || !element) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const bounds = L.latLngBounds([0, 0], [teyvatMap.height, teyvatMap.width]);
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const map = L.map(element, { crs: L.CRS.Simple, minZoom: -4, maxZoom: 1, zoomSnap: .1, zoomDelta: .5, zoomControl: false, attributionControl: false, maxBounds: bounds.pad(.2), maxBoundsViscosity: .9, zoomAnimation: !reduced, fadeAnimation: !reduced, markerZoomAnimation: !reduced, inertia: !reduced, scrollWheelZoom: !embedded, dragging: !embedded || !coarse, keyboard: !embedded });
        instance.current = map;
        // Coordinates stay in the original map space; the phone decodes only
        // the pixels needed for this small embedded surface, preserving alpha.
        const mapSource = embedded && window.matchMedia(compactMedia).matches ? compactMap : teyvatMap.src;
        if (embedded && coarse) { map.touchZoom.disable(); map.doubleClickZoom.disable(); map.boxZoom.disable(); }
        const layer = L.imageOverlay(mapSource, bounds, { alt: "提瓦特地图", interactive: false });
        layer.on("load", () => { if (!disposed) setReady(true); });
        layer.on("error", () => { if (!disposed) setFailed(true); });
        layer.addTo(map);
        let interacted = false;
        const fit = () => {
          // Recompute the overview at the new viewport size before clamping
          // zoom-out, so neighbouring labels cannot pile up at smaller scales.
          if (embedded) map.setMinZoom(-4);
          map.fitBounds(bounds, { padding: embedded ? [8, 25] : [22, 25], animate: false });
          if (embedded) map.setMinZoom(map.getZoom());
          if (!embedded && map.getSize().x < 600) map.setZoom(Math.max(-2.8, map.getZoom()), { animate: false });
          interacted = false;
        };
        const rememberedView = rememberedViews[viewKey];
        fit();
        if (rememberedView && Math.abs(rememberedView.width - map.getSize().x) < 5) {
          map.setView(rememberedView.center, rememberedView.zoom, { animate: false });
          interacted = true;
        }
        let lastDrag = -Infinity;
        map.on("dragend", () => { lastDrag = performance.now(); });
        map.on("movestart zoomstart", () => { interacted = true; });
        map.on("moveend zoomend", () => { if (disposed) return; const center = map.getCenter(); rememberedViews[viewKey] = { center: [center.lat, center.lng], zoom: map.getZoom(), width: map.getSize().x }; });
        const visitAnchors: { anchor: HTMLAnchorElement; slug: string; name: string }[] = [];
        // Zooming or panning can leave links clipped inside Leaflet. The
        // compass remains accessible even when a destination is off the map.
        const pins = embedded && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => {
          for (const entry of entries) (entry.target as HTMLAnchorElement).tabIndex = entry.intersectionRatio >= .8 ? 0 : -1;
        }, { root: element, threshold: .8 }) : null;
        if (pins) cleanups.push(() => pins.disconnect());
        for (const nation of teyvatDestinations) {
          if (!nation.point) continue;
          const anchor = document.createElement("a");
          anchor.dataset.nation = nation.slug;
          anchor.className = "teyvat-map-pin"; anchor.href = `/teyvat/${nation.slug}`;
          anchor.style.setProperty("--nation-accent", nation.color); anchor.setAttribute("aria-label", `前往${nation.name}`);
          visitAnchors.push({ anchor, slug: nation.slug, name: nation.name });
          const crest = document.createElement("img"); crest.src = nation.crest.src; crest.alt = ""; crest.width = 42; crest.height = 42;
          const name = document.createElement("span"); name.textContent = nation.name; anchor.append(crest, name);
          const activate = (event: MouseEvent) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (event.detail > 0 && performance.now() - lastDrag < 220) return;
            requestTeyvatTravel(nation.slug, anchor, event);
            musicActions.enterTeyvat(nation.slug, nation.tracks, true); router.push(`/teyvat/${nation.slug}`);
          };
          anchor.addEventListener("click", activate); cleanups.push(() => anchor.removeEventListener("click", activate));
          L.marker([teyvatMap.height * (1 - nation.point[1]), teyvatMap.width * nation.point[0]], { icon: L.divIcon({ className: "teyvat-marker", html: anchor, iconSize: [96, 78], iconAnchor: [48, 39] }), keyboard: false }).addTo(map);
          pins?.observe(anchor);
        }
        const updateVisits = () => {
          const visited = teyvatVisits.getSnapshot();
          for (const { anchor, slug, name } of visitAnchors) {
            const seen = visited.includes(slug);
            anchor.dataset.visited = String(seen);
            anchor.setAttribute("aria-label", `前往${name}${seen ? "，已到访" : ""}`);
          }
        };
        cleanups.push(teyvatVisits.subscribe(updateVisits));
        updateVisits();
        const reset = () => fit();
        element.addEventListener("teyvat-reset", reset);
        cleanups.push(() => element.removeEventListener("teyvat-reset", reset));
        let size = map.getSize();
        resize = new ResizeObserver(() => {
          if (disposed || !element.clientWidth || !element.clientHeight) return;
          const preserve = interacted;
          const previous = size;
          map.invalidateSize({ pan: preserve, animate: false });
          size = map.getSize();
          if (size.equals(previous)) return;
          // Opening a modal can change the scrollbar width. Keep the same
          // destination under the centre unless the layout actually changes.
          if (!preserve || (embedded && (Math.abs(size.x - previous.x) > 20 || size.y !== previous.y))) fit();
        });
        resize.observe(element);
      } catch { if (!disposed) setFailed(true); }
    }
    if (embedded && element && typeof IntersectionObserver !== "undefined") {
      visibility = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { visibility?.disconnect(); void mount(); } }, { rootMargin: "300px" });
      visibility.observe(element);
    } else void mount();
    return () => { disposed = true; visibility?.disconnect(); resize?.disconnect(); cleanups.forEach(cleanup => cleanup()); instance.current?.remove(); instance.current = null; };
  }, [router, embedded]);
  const Container = embedded ? "section" : "main";
  return <Container id={embedded ? "home-teyvat-map" : "main"} tabIndex={embedded ? -1 : undefined} aria-label={embedded ? "提瓦特地图" : undefined} className={`teyvat-route teyvat-atlas${embedded ? " teyvat-atlas--embedded ms-wrap" : ""}`}>
    {!embedded && <header className="teyvat-atlas__heading"><Link href="/">← 小窝</Link><div><span>TEYVAT</span><h1>提瓦特地图</h1></div><span className="teyvat-atlas__star" aria-hidden="true">✧</span></header>}
    {embedded && <DestinationCompass failed={failed} />}
    <div className="teyvat-atlas__frame" hidden={embedded && failed}>
      {!ready && !failed && <picture className="teyvat-atlas__preview">
        {embedded && <source media={compactMedia} srcSet={compactMap} />}
        <img src={teyvatMap.src} alt="" width={teyvatMap.width} height={teyvatMap.height} loading="lazy" />
      </picture>}
      <div ref={canvas} className="teyvat-atlas__canvas" aria-label="提瓦特地图" inert={!ready || failed} />
      <TeyvatLink nation="frostmoon" className="teyvat-atlas__moon" aria-label="前往霜月"><span className="teyvat-atlas__moon-orb" aria-hidden="true" /><span>霜月</span></TeyvatLink>
      {!embedded && <span className="teyvat-atlas__compass" aria-hidden="true">N<br />✧</span>}
      <div className="teyvat-atlas__tools" role="group" aria-label="地图视图">
        <button type="button" disabled={!ready || failed} aria-label="放大地图" onClick={() => instance.current?.zoomIn()}>＋</button>
        <button type="button" disabled={!ready || failed} aria-label="缩小地图" onClick={() => instance.current?.zoomOut()}>−</button>
        <button type="button" disabled={!ready || failed} aria-label="复位地图" onClick={() => canvas.current?.dispatchEvent(new Event("teyvat-reset"))}>⌖</button>
      </div>
      {failed && <p className="teyvat-atlas__error">地图暂时未能加载</p>}
      <a className="teyvat-atlas__source" href="https://act.hoyolab.com/ys/app/interactive-map/index.html" target="_blank" rel="noopener noreferrer">地图 © HoYoverse ↗</a>
    </div>
    {(!embedded || failed) && <nav className="teyvat-nation-tabs" aria-label="选择目的地">{teyvatDestinations.map(nation => <TeyvatLink nation={nation.slug} key={nation.slug} prefetch={false} style={{ borderColor: nation.color }}>{nation.name}</TeyvatLink>)}</nav>}
  </Container>;
}
