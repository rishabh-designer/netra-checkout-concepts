import Image from "next/image";
import style from "./style.module.css";

export default function AboutHeroSection() {
  return (
    <section className={style.hero}>
      <div className={style.heroBg} aria-hidden="true">
        <Image
          src="https://images.bimakavach.com/2026/about/about-hero-web.webp"
          fill
          alt=""
          priority
          fetchPriority="high"
          sizes="100vw"
          className={`${style.heroBgImg} ${style.heroBgImgWeb}`}
        />
        <Image
          src="https://images.bimakavach.com/2026/about/about-hero-mobile.webp"
          fill
          alt=""
          sizes="100vw"
          className={`${style.heroBgImg} ${style.heroBgImgMobile}`}
        />
        <div className={style.headerGlow} />
      </div>

      <div className={style.heroContent}>
        <h1 className={`is-serif is-serif-64 ${style.heroTitle}`}>
          Indian businesses are changing the world.{" "}
          <em className={`is-serif-i ${style.heroSub}`}>Their insurance should too.</em>
        </h1>
      </div>
    </section>
  );
}
