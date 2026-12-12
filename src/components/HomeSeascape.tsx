"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Icon from "./Icon";

const covers = [
  { name: "心海 · 水下", src: "/images/backgrounds/kokomi-underwater.webp", position: "62% 44%" },
  { name: "心海 · 咖啡馆", src: "/images/backgrounds/kokomi-cafe.webp", position: "54% 40%" },
  { name: "椎名真昼 · 泳池", src: "/images/backgrounds/mahiru-pool.webp", position: "20% 30%", subject: "left" },
];

export default function HomeSeascape() {
  const [index, setIndex] = useState(0);
  const [next, setNext] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  useEffect(() => {
    if (previous === null) return;
    const timeout = window.setTimeout(() => setPrevious(null), 500);
    return () => window.clearTimeout(timeout);
  }, [previous]);

  function commit(i: number) {
    setPrevious(index);
    setIndex(i);
    setNext(null);
    setFailed(false);
  }
  function select(i: number) {
    // A rapid step back reuses a loaded layer; its load event has already fired.
    if (i === previous) { commit(i); return; }
    if (failed && i === index) setRetry(value => value + 1);
    setFailed(false);
    setNext(i === index ? null : i);
  }
  function move(direction: number) {
    select(((next ?? index) + direction + covers.length) % covers.length);
  }
  return <>
    <div className="mh-art" data-subject={covers[index].subject} aria-hidden="true">
      {covers.map(({ src, position }, i) => (i === index || i === next || i === previous) &&
        <img key={src + retry} src={src} alt="" fetchPriority="high" style={{ objectPosition: position }}
          data-layer={i === index ? previous === null ? "still" : "in" : i === previous ? "old" : "waiting"}
          onLoad={() => {
            if (i !== next) return;
            commit(i);
          }}
          onError={() => {
            if (i === next) setNext(null);
            if (i === next || i === index) setFailed(true);
          }} />
      )}
    </div>
    <div className="mh-scenes" role="group" aria-label="切换封面">
      <span role="status" className={failed ? "mh-failed" : "sr-only"}>{failed ? "封面暂时无法加载" : covers[index].name}</span>
      <button type="button" onClick={() => move(-1)} aria-label="上一张封面"><Icon name="chevron" size={17}/></button>
      {covers.map((cover, i) => <button type="button" className="mh-diamond" key={cover.src}
        onClick={() => select(i)} aria-pressed={index === i} aria-label={cover.name} />)}
      <button type="button" onClick={() => move(1)} aria-label="下一张封面"><Icon name="chevron" size={17}/></button>
    </div>
  </>;
}
