import Image from "next/image";
import Link from "next/link";
import type { GallerySnapshot } from "@/lib/gallery-types";
import "./HomeDestinations.css";

const destinations = [
  {
    href: "/gallery",
    title: "照片墙",
    image: "/images/artworks/kokomi-summer-camera.webp",
    position: "46% 26%",
  },
  {
    href: "/notes",
    title: "生活随笔",
    description: "翻开我的手记",
    image: "/images/artworks/teyvat-liyue-cover.webp",
    position: "47% 50%",
  },
  {
    href: "/megumin",
    title: "惠惠的小屋",
    description: "每日一句与爆裂魔法",
    image: "/images/megumin/megumin-chomusuke-rest.webp",
    position: "50% 32%",
  },
  {
    href: "/changelog",
    title: "小窝成长记",
    description: "记录每一次变化",
    image: "/images/artworks/teyvat-sumeru-cover.webp",
    position: "68% 50%",
  },
];

export default function HomeDestinations({ initialGallery }: { initialGallery: GallerySnapshot }) {
  return (
    <nav className="home-windows" aria-label="小窝栏目">
      {destinations.map(({ href, title, image, position, description }) => (
        <Link className="home-window" href={href} key={href} prefetch={false}>
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 1099px) 47vw, (max-width: 1300px) 23vw, 295px"
            style={{ objectPosition: position }}
          />
          <span className="home-window__caption">
            <svg aria-hidden="true" viewBox="0 0 120 20" fill="currentColor">
              <path d="M0 10 41 9v2ZM120 10 79 9v2ZM45 10l2-2 2 2-2 2ZM71 10l2-2 2 2-2 2Z" />
              <path fillRule="evenodd" d="M60 0Q61 9 69 10 61 11 60 20 59 11 51 10 59 9 60 0ZM60 6 57 10 60 14 63 10Z" />
            </svg>
            {title}
            <small>
              {description ?? (
                <>
                  <span>{initialGallery.categories.length} 个相册</span>
                  {" · "}
                  <span>{initialGallery.images.length} 张照片</span>
                </>
              )}
            </small>
          </span>
        </Link>
      ))}
    </nav>
  );
}
