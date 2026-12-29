import React, { useState } from 'react'
import Image from 'next/image'

import CheckIcon from "@/component/v3/Icons/CheckIcon";

import { productClients } from "@/staticData/lp/productClients";

import style from './style.module.css'

export default function ProductBannerContent(props) {
    const { icon, title, content, description, items, clients = true, isMobile = false, cover, startingPrice } = props;
    const [expanded, setExpanded] = useState(false);
    const descriptionText = description || content;
    return (
        <>
            <div className={style.lpPrdctBnrCntnt}>
                {title &&
                    <div className={isMobile ? "d-lg-none" : "d-none d-lg-block"}>
                        <div className={style.lpPrdctBnrTtl}>
                            <div>
                                <i>
                                    <Image
                                        src={icon}
                                        width={56}
                                        height={56}
                                        alt={title}
                                        loading="eager"
                                        fetchPriority="high"
                                    />
                                </i>
                                <h1 className='font32-b text-secondary' dangerouslySetInnerHTML={{ __html: title }}></h1>
                            </div>
                            {descriptionText && (
                            <div className={style.descWrapper}>
                                <p className={`${style.descText} ${expanded ? style.expanded : ""}`}>
                                    {descriptionText}
                                </p>

                                {!expanded && (
                                    <button
                                        type="button"
                                        className={`font14-m text-blue ${style.readMoreBtn}`}
                                        onClick={() => setExpanded(true)}
                                    >
                                        ... Read More
                                    </button>
                                )}

                                {/* {expanded && (
                                <button
                                    type="button"
                                    className={`${style.readLessBtn} text-blue`}
                                    onClick={() => setExpanded(false)}
                                >
                                    Read Less
                                </button>
                            )} */}
                            </div>
                            )}
                        </div>
                        {items?.length > 0 && (
                            <>
                                <div className={`${style.lpPrdctBnrList} d-none d-lg-block`}>
                                    <ul>
                                        {items.map((item, index) => (
                                            <li key={index} className="font20-m text-secondary"><i><CheckIcon /></i>{item.text}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className={`${style.lpPrdctBnrMblList} d-lg-none`}>
                                    <div className="marquee speed20">
                                        <div className="marqueeContent">
                                            {[...items, ...items].map((item, index) => (
                                                <div key={index} className={style.lpPrdctBnrMblItem}>
                                                    <p className="font16-m text-secondary"><i><CheckIcon /></i>{item.text}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                        {/* {cover && startingPrice ? (
                            <div className={style.lpPrdctBnrInfo}>
                                <h2 className='font40-b heading-sb-font'>
                                    Get <span className='heading-i-sb-font text-primary'>₹{cover}</span> Cover, <br />Starting At <span className='heading-i-sb-font'><span className='text-primary'>₹{startingPrice}*</span>/year</span>
                                </h2>
                            </div>
                        ) : (
                            null
                        )
                        } */}
                    </div>
                }
                {clients &&
                    <div className={style.lpPrdctBnrClntDiv}>
                        <h4 className="font18-m">20,000+ Policies <span className="text-secondaryLight m-0">Purchased by Companies Like</span></h4>
                        <div className={style.lpBnrClntOuter}>
                            {[...productClients].map((item, idx) => (
                                <div key={`${item.id}-${idx}`} className={style.lpBnrClntCol}>
                                    <Image
                                        src={item?.img}
                                        width={item?.width}
                                        height={item?.height}
                                        alt={item?.name}
                                        loading="lazy"
                                        fetchPriority="low"
                                        quality={100}
                                        className={style.lpBnrClntImg}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                }
            </div >
        </>
    )
}