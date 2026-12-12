import Link from "next/link";
import { getSettings } from "@/lib/db";
import { getGallerySnapshot } from "@/lib/gallery-store";
import HomepageMusic from "@/components/HomepageMusic";
import MusicLyrics from "@/components/MusicLyrics";
import HomeSlideshow from "@/components/HomeSlideshow";
import HomeDestinations from "@/components/HomeDestinations";
import HomeHero from "@/components/HomeHero";
import HomeLife from "@/components/HomeLife";
import TeyvatInvitation from "@/components/TeyvatInvitation";

import { KeepsakeButton } from "@/components/KeepsakeProvider";
import { siteChanges } from "@/lib/changelog";
import "./home-bento.css";
import "./home-scrapbook.css";
import "./home-layout.css";
import "./home-cover.css";

export default async function Home() {
  const [settings, gallery] = await Promise.all([getSettings(), getGallerySnapshot()]);
  return <main id="main" className="home-scrapbook home-composed">
    <HomeHero avatar={settings.avatar} description={settings.description} notice={siteChanges[0]} />
    <HomeLife>
    <section className="ms-collection ms-wrap" aria-labelledby="home-collection-title">
      <div className="ms-section-heading"><div><span className="ms-kicker">PHOTO &amp; RADIO</span><h2 id="home-collection-title">把喜欢的，留在这里<span aria-hidden="true"> ✧</span></h2></div></div>
      <div className="ms-media-grid">
        <div className="ms-photo">
          <HomeSlideshow initialImages={gallery.images}>
            <Link href="/gallery"><span className="ms-photo-count">{gallery.categories.length} 个相册 · {gallery.images.length} 张照片</span><span className="ms-photo-label">照片墙</span> <span aria-hidden="true">↗</span></Link>
            <KeepsakeButton panel="book">翻页回忆册 <span aria-hidden="true">↗</span></KeepsakeButton>
          </HomeSlideshow>
        </div>
        <div id="home-radio" className="ms-radio"><span className="ms-paper-label">MURUI RADIO / 小窝电台</span><HomepageMusic /></div>
        <div className="ms-lyrics"><MusicLyrics variant="transparent" /></div>
      </div>
    </section>
    <TeyvatInvitation />
    <section className="ms-links ms-wrap" aria-labelledby="home-links-title"><div className="ms-section-heading"><div><span className="ms-kicker">EXPLORE</span><h2 id="home-links-title">小窝漫游<span aria-hidden="true"> ✧</span></h2></div></div><HomeDestinations initialGallery={gallery} /></section>
    </HomeLife>
  </main>;
}
