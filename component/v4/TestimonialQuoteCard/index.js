import React from "react";
import Image from "next/image";
import style from "./style.module.css";

export default function TestimonialQuoteCard({
  quote = "Deep teams hits rundown bandwagon wider request paradigm define issues. And productize unpack should site sandwich can't growth quick-win procrastinating.",
  name = "Noopur Porwal",
  role = "COO",
  company = "Local Ferment Co.",
  avatars = [
    "/images/v4/testimonialQuote/avatar-2.png",
    "/images/v4/testimonialQuote/avatar-1.png",
  ],
}) {
  return (
    <div className={style.card}>
      <p className={style.quote}>{quote}</p>

      <div className={style.footer}>
        <div className={style.divider} />

        <div className={style.meta}>
          <div className={style.person}>
            <span className={style.name}>{name}</span>
            <span className={style.subRow}>
              <span className={style.role}>{role}</span>
              <span className={style.dot} />
              <span className={style.role}>{company}</span>
            </span>
          </div>

          <div className={style.avatars}>
            {avatars.map((src, idx) => (
              <span className={style.avatar} key={idx}>
                <Image src={src} width={32} height={32} alt="" unoptimized />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
