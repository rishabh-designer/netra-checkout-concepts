import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import style from "./style.module.css";

function Badge({ src }) {
  return (
    <span className={style.badge} aria-hidden="true">
      <img src={src} alt="" className={style.badgeImg} />
    </span>
  );
}

export default function AboutExpertiseSection() {
  return (
    <section className={style.section}>
      <div className={style.inner}>
         {/* Row 2: Two cards */}
        <div className={style.row2}>
          {/* Card 1: Team photo */}
          <div className={style.card1}>
            <Image
              src="/images/v4/about/card1-team.webp"
              fill
              alt="BimaKavach team"
              className={style.card1Img}
              loading="lazy"
            />
          </div>

          {/* Card 2: Quote + CEO footer */}
          <div className={style.card2}>
            <img
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
              alt=""
              className={style.card2Kozam}
              aria-hidden="true"
            />
            <div className={style.card2Quote}>
              <p className={style.quoteText}>
                Indian businesses take on enormous risk every single day and
                they&apos;ve been underserved for just as long.
                <br />
                <br />
                We&apos;re not just digitising old insurance. We&apos;re
                reimagining what coverage looks like for the world&apos;s most
                ambitious economy.
              </p>
            </div>

            <div className={style.card2Footer}>
              <div className={style.ceoPill}>
                <div className={style.ceoInfo}>
                  <div className={style.ceoAvatarCircle}>
                    <Image
                      src="/images/v4/about/ceo-avatar-3be41e.png"
                      fill
                      alt="Tejas Jain"
                      className={style.ceoAvatar}
                      loading="lazy"
                    />
                  </div>
                  <div className={style.ceoNames}>
                    <span className={style.ceoName}>Tejas Jain</span>
                    <span className={style.ceoTitle}>Founder &amp; CEO</span>
                  </div>
                </div>
                <a
                  href="https://in.linkedin.com/in/tejasjain18"
                  target="_blank"
                >
                  <img
                    src="/images/v4/about/linkedin-btn.svg"
                    alt="LinkedIn"
                    className={style.linkedinBtn}
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
        
        {/* Row 1: Headings + Body */}
        <div className={style.row1}>
          <div className={style.feedTitle}>
            <h2 className={`is-serif ${style.heading}`}>
              <em className={`is-serif-i ${style.headingItalic}`}>
                Intelligence
              </em>{" "}
              that underwrites{" "}
              <Badge src="/images/v4/about/badge-orange.png" />
            </h2>
            <h2 className={`is-serif ${style.heading}`}>
              service that never stops{" "}
              <Badge src="/images/v4/about/badge-green.png" />
            </h2>
          </div>

          <div className={style.feedBody}>
            <p className={style.bodyText}>
              BimaKavach uses AI to understand your business and price the cover
              that truly fits it, then places it with India's leading insurers
              in minutes instead of weeks. That means protection built around
              your real risk, not a one-size template.
              <br />
              <br />
              And the work doesn't stop once you're covered. From claims to
              renewals, everything after is handled just as quickly, with
              experienced people on the cases that genuinely need them.
            </p>
          </div>
        </div>
       
      </div>
    </section>
  );
}
