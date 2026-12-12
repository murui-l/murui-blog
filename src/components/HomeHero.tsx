"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Icon from "./Icon";
import HomeMapLink from "./HomeMapLink";
import HomeSeascape from "./HomeSeascape";
import { useRef, useState, useSyncExternalStore } from "react";
import { homeProfile } from "@/lib/home-profile";
import type { SiteChange } from "@/lib/changelog";
import useLoopTyping from "./useLoopTyping";
import { teyvatDestinations } from "@/lib/teyvat";
import { teyvatVisits } from "./teyvat-visits";
import HomeHistory from "./HomeHistory";

function SocialIcon({ name }: { name: "github" | "bilibili" }) {
  return name === "github" ? <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.28.1-2.66 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.8c.85 0 1.7.12 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.66.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg> : <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="4" /><path d="m7 2 4 5m6-5-4 5M7 12v3m10-3 2 1 2-1" /></svg>;
}


function watchMotion(notify: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function Motto() {
  const region = useRef<HTMLParagraphElement>(null);
  const reduced = useSyncExternalStore(watchMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const text = useLoopTyping(homeProfile.typingLines, !reduced, region);
  return <p className="mh-typing" ref={region}>
    <span className="sr-only">{homeProfile.subtitle}</span>
    <span aria-hidden="true">{text}<span className="mh-cursor" /></span>
  </p>;
}

function TravelerCard({ avatar, description }: { avatar: string; description: string }) {
  const card = useRef<HTMLDialogElement>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const visits = useSyncExternalStore(teyvatVisits.subscribe, teyvatVisits.getSnapshot, teyvatVisits.getServerSnapshot);
  return <>
    <button type="button" className="mh-traveler" aria-haspopup="dialog" aria-controls="traveler-card" onClick={() => card.current?.showModal()}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="4.5" width="20" height="15" rx="2" /><circle cx="8.5" cy="10.5" r="2.2" />
        <path d="M5 16c.8-3.8 6.2-3.8 7 0m2-6h5m-5 4h4" />
      </svg>
      旅行者名片
    </button>
    <dialog id="traveler-card" className="mh-pass" ref={card} aria-labelledby="pass-title"
      onClick={event => { if (event.currentTarget === event.target) card.current?.close(); }}>
      <div className="mh-pass-inner">
        <button autoFocus className="mh-pass-close" type="button" aria-label="关闭旅行者名片" onClick={() => card.current?.close()}>×</button>
        <div className="mh-pass-landscape">
          <img alt="" src={avatar && !avatarFailed ? avatar : "/images/stickers/kokomi-heart-still.png"}
            width={80} height={80} loading="lazy" onError={() => setAvatarFailed(true)} />
          <div><p>旅行者名片</p><h2 id="pass-title">{homeProfile.id}</h2></div>
        </div>
        <div className="mh-pass-body">
          {description && <p>{description}</p>}
          <div className="mh-networks">
            {homeProfile.social.map(link => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer">
              <SocialIcon name={link.icon} />{link.name}<span aria-hidden="true">↗</span>
            </a>)}
          </div>
          <h3>本机足迹 <span>{visits.length} / {teyvatDestinations.length}</span></h3>
          <ul className="mh-stamps">
            {teyvatDestinations.map(place => {
              const visited = visits.includes(place.slug);
              return <li key={place.slug} data-visited={visited}>
                <img alt="" width="25" height="25" loading="lazy" src={place.crest.src} />
                {place.name}<span className="sr-only">{visited ? "已到访" : "未到访"}</span>
              </li>;
            })}
          </ul>
        </div>
      </div>
    </dialog>
  </>;
}

function StarChart() {
  return <svg className="mh-sky" viewBox="0 0 164 112" fill="none" aria-hidden="true">
    <path d="M3 108Q68 95 96 52T162 4" stroke="currentColor" strokeOpacity=".43" strokeWidth=".8" />
    <path d="m20 103 40-37 34-12 29-36 21 38-50-2" stroke="currentColor" strokeOpacity=".72" strokeWidth=".75" />
    <g fill="currentColor">
      <circle cx="20" cy="103" r="2.2"/><circle cx="60" cy="66" r="2.5"/><circle cx="144" cy="56" r="2.2"/>
      <path d="M94 28Q96 52 113 54Q96 56 94 80Q92 56 75 54Q92 52 94 28M123 7Q124 17 131 18Q124 19 123 29Q122 19 115 18Q122 17 123 7"/>
    </g>
  </svg>;
}

export default function HomeHero({ avatar, description, notice }: { avatar: string; description: string; notice: SiteChange }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <section id="home-cover" tabIndex={-1} className="mh-hero" aria-labelledby="home-title">
    <h1 id="home-title" className="sr-only">Murui · 沐瑞的小窝</h1>
    <div className="mh-stage">
      <div className="mh-hero-toolbar">
        <span className="mh-edition">
          <svg width="33" height="33" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor">
            <circle cx="20" cy="20" r="13" />
            <path d="M20 0Q22 17 40 20Q22 22 20 40Q18 22 0 20Q18 18 20 0Z M20 12L17 20L20 28L23 20Z" fill="currentColor" fillRule="evenodd" stroke="none"/>
            <path d="M8 8l5 5m14 14 5 5M8 32l5-5m14-14 5-5"/>
          </svg>
          沐瑞的小窝
        </span>
        <div className="mh-toolbar-actions">
          <HomeHistory />
          <button ref={trigger} type="button" className="mh-notice-trigger" aria-haspopup="dialog" aria-controls="home-notice" onClick={() => {
            document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(other => other.close("switch"));
            if (dialog.current) { dialog.current.returnValue = ""; dialog.current.showModal(); }
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 1 1 12 0c0 6 3 6 3 8H3c0-2 3-2 3-8ZM10 20q2 3 4 0M12 3V2"/></svg>
            今日公告
          </button>
        </div>
      </div>
      <div className="mh-cover">
        <p className="mh-eyebrow" aria-hidden="true">A LITTLE CORNER OF TEYVAT</p>
        <span className="mh-title" aria-hidden="true">{homeProfile.id}<StarChart /></span>
        <Motto />
        <div className="mh-quick">
          <HomeMapLink className="mh-journey" href="/#home-teyvat-map">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              <circle cx="14" cy="14" r="10.5"/><path d="M14 0v5m0 18v5M0 14h5m18 0h5M20 8l-3.4 8.6L8 20l3.4-8.6Z"/>
              <path d="m20 8-8.6 3.4 5.2 5.2Z" fill="currentColor" />
            </svg>
            前往提瓦特
          </HomeMapLink>
          <TravelerCard avatar={avatar} description={description} />
        </div>
      </div>
      <HomeSeascape />
      <a className="mh-down" href="#home-collection-title" aria-label="前往照片与电台"><Icon name="chevron" size={24} /></a>
    </div>
    <dialog ref={dialog} id="home-notice" className="mh-notice" aria-labelledby="home-notice-title" onClose={() => { if (dialog.current?.returnValue !== "switch") trigger.current?.focus({ preventScroll: true }); }} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="mh-notice-body"><button className="mh-notice-close" type="button" aria-label="关闭今日公告" autoFocus onClick={() => dialog.current?.close()}>×</button><p className="mh-notice-label">♥ 今日公告 <time dateTime={notice.date}>{notice.date}</time></p><h2 id="home-notice-title">{notice.title}</h2><ul>{notice.items.map(item => <li key={item}>{item}</li>)}</ul>{notice.link && <Link className="mh-notice-link" href={notice.link.href} onClick={() => dialog.current?.close()}>{notice.link.label} <span aria-hidden="true">↗</span></Link>}<Link className="mh-notice-history" href="/changelog" onClick={() => dialog.current?.close()}>翻开小窝成长记 →</Link></div>
    </dialog>
  </section>;
}
