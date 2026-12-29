import React from "react";
import Image from "next/image";
import Link from "next/link";

import style from "./style.module.css";

export default function BimaInsightCard({
  imgSrc,
  title,
  description,
  date,
  readTime,
  author,
  url,
}) {
  return (
    <div className={style.blogCol}>
      <Link target="_blank" href={url} className={style.blogLink}>
        <div className={style.blogMedia}>
          <Image
            src={imgSrc}
            width={400}
            height={210}
            alt={title}
            className={style.blogImg}
            loading="lazy"
            fetchPriority="low"
          />
        </div>
        <div className={style.blogCntnt}>
          <div className={style.blogMeta}>
            <div className={style.blogMetaItem}>
              <span className={`font12-m ${style.blogMetaLabel}`}>Read Time:</span>
              <span className={`font12-m ${style.blogMetaValue}`}>{readTime || "—"}</span>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="10"
              height="4"
              viewBox="0 0 10 4"
              fill="none"
              aria-hidden="true"
              className={style.blogMetaDot}
            >
              <path fillRule="evenodd" clipRule="evenodd" d="M1.74083 1.5283C1.95966 1.5283 2.13706 1.35091 2.13706 1.13208C2.13706 0.913245 2.31446 0.735849 2.53329 0.735849H3.39516C3.59836 0.735849 3.76308 0.571124 3.76308 0.367924C3.76308 0.164725 3.92781 0 4.13101 0H5.71805C5.92125 0 6.08597 0.164725 6.08597 0.367924C6.08597 0.571124 6.2507 0.735849 6.4539 0.735849H7.5016C7.72043 0.735849 7.89783 0.913245 7.89783 1.13208C7.89783 1.35091 8.07522 1.5283 8.29405 1.5283H9.37736C9.63787 1.5283 9.84906 1.73949 9.84906 2C9.84906 2.26051 9.63787 2.4717 9.37736 2.4717L8.29405 2.4717C8.07522 2.4717 7.89783 2.64909 7.89783 2.86792C7.89783 3.08675 7.72043 3.26415 7.5016 3.26415H6.4539C6.2507 3.26415 6.08597 3.42888 6.08597 3.63208C6.08597 3.83527 5.92125 4 5.71805 4H4.13101C3.92781 4 3.76308 3.83527 3.76308 3.63208C3.76308 3.42888 3.59836 3.26415 3.39516 3.26415H2.53329C2.31446 3.26415 2.13706 3.08675 2.13706 2.86792C2.13706 2.64909 1.95966 2.4717 1.74083 2.4717H0.471698C0.211186 2.4717 0 2.26051 0 2C0 1.73949 0.211186 1.5283 0.471698 1.5283H1.74083ZM3.99537 1.99071C3.99537 2.21467 4.17693 2.39623 4.40088 2.39623L5.49463 2.39623C5.71859 2.39623 5.90014 2.21467 5.90014 1.99071C5.90014 1.76675 5.71859 1.5852 5.49463 1.5852H4.40088C4.17693 1.5852 3.99537 1.76675 3.99537 1.99071Z" fill="#A9ACB1" fillOpacity="0.6" />
            </svg>
            <div className={style.blogMetaItem}>
              <span className={`font12-m ${style.blogMetaLabel}`}>Author:</span>
              <span className={`font12-m ${style.blogMetaValue}`}>{author || "—"}</span>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="10"
              height="4"
              viewBox="0 0 10 4"
              fill="none"
              aria-hidden="true"
              className={style.blogMetaDot}
            >
              <path fillRule="evenodd" clipRule="evenodd" d="M1.74083 1.5283C1.95966 1.5283 2.13706 1.35091 2.13706 1.13208C2.13706 0.913245 2.31446 0.735849 2.53329 0.735849H3.39516C3.59836 0.735849 3.76308 0.571124 3.76308 0.367924C3.76308 0.164725 3.92781 0 4.13101 0H5.71805C5.92125 0 6.08597 0.164725 6.08597 0.367924C6.08597 0.571124 6.2507 0.735849 6.4539 0.735849H7.5016C7.72043 0.735849 7.89783 0.913245 7.89783 1.13208C7.89783 1.35091 8.07522 1.5283 8.29405 1.5283H9.37736C9.63787 1.5283 9.84906 1.73949 9.84906 2C9.84906 2.26051 9.63787 2.4717 9.37736 2.4717L8.29405 2.4717C8.07522 2.4717 7.89783 2.64909 7.89783 2.86792C7.89783 3.08675 7.72043 3.26415 7.5016 3.26415H6.4539C6.2507 3.26415 6.08597 3.42888 6.08597 3.63208C6.08597 3.83527 5.92125 4 5.71805 4H4.13101C3.92781 4 3.76308 3.83527 3.76308 3.63208C3.76308 3.42888 3.59836 3.26415 3.39516 3.26415H2.53329C2.31446 3.26415 2.13706 3.08675 2.13706 2.86792C2.13706 2.64909 1.95966 2.4717 1.74083 2.4717H0.471698C0.211186 2.4717 0 2.26051 0 2C0 1.73949 0.211186 1.5283 0.471698 1.5283H1.74083ZM3.99537 1.99071C3.99537 2.21467 4.17693 2.39623 4.40088 2.39623L5.49463 2.39623C5.71859 2.39623 5.90014 2.21467 5.90014 1.99071C5.90014 1.76675 5.71859 1.5852 5.49463 1.5852H4.40088C4.17693 1.5852 3.99537 1.76675 3.99537 1.99071Z" fill="#A9ACB1" fillOpacity="0.6" />
            </svg>
            <div className={style.blogMetaItem}>
              <span className={`font12-m ${style.blogMetaLabel}`}>Reading Time:</span>
              <span className={`font12-m ${style.blogMetaValue}`}>{date || "—"}</span>
            </div>
          </div>
          <div className={style.blogTextBlock}>
            <h4 className={`font20-m ${style.blogTitle}`}>{title}</h4>
            {description && (
              <p className={`font14-m ${style.blogDescription}`}>{description}</p>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
