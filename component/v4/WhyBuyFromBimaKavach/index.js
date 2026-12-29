import React from "react";
import Image from "next/image";
import style from "./style.module.css";

const items = [
  {
    icon: "/icons/whyBuy/speedIcon.svg",
    title: "Speed",
    description: "Quotes in seconds, coverage in minutes!",
  },
  {
    icon: "/icons/whyBuy/serviceIcon.svg",
    title: "Service",
    description: "Dedicated support, quick replies!",
  },
  {
    icon: "/icons/whyBuy/savingsIcon.svg",
    title: "Savings",
    description: "Best prices, maximum savings!",
  },
];

export default function WhyBuyFromBimaKavach() {
  return (
    <div className={style.card}>
      <h2 className={style.title}>
        <em className={style.titleItalic}>Why buy</em>
        <span className={style.titleNormal}> from Bimakavach?</span>
      </h2>

      <div className={style.dividerRow}>
        <Image
          src="/icons/whyBuy/divider.svg"
          width={667}
          height={1}
          alt=""
          className={style.dividerImg}
          unoptimized
        />
      </div>

      <div className={style.itemsRow}>
        {items.map((item, idx) => (
          <React.Fragment key={item.title}>
            <div className={style.item}>
              <Image
                src={item.icon}
                width={56}
                height={56}
                alt={item.title}
                unoptimized
              />
              <div className={style.itemText}>
                <span className={style.itemTitle}>{item.title}</span>
                <span className={style.itemDesc}>{item.description}</span>
              </div>
            </div>
            {idx < items.length - 1 && <div className={style.vDivider} />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
