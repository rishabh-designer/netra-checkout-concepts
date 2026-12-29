import React, { useRef, useState, useEffect, useMemo, forwardRef } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide, useSwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/pagination";

import style from "./style.module.css";

const AuthSlider = forwardRef(({ customClass, ...props }, ref) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const [isSwiperReady, setSwiperReady] = useState(false);

    useEffect(() => {
        setSwiperReady(true);
    }, []);

    const paginationRef = useRef(null);

    const swiperSettings = useMemo(
        () => ({
            modules: [Autoplay, Pagination],
            spaceBetween: 60,
            loop: true,
            speed: 1500,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            breakpoints: {
                320: { slidesPerView: 1 },
            },
            pagination: {
                clickable: true,
                el: paginationRef.current,
            },
            onBeforeInit: (swiper) => {
                swiper.params.pagination.el = paginationRef.current;
            },
            onSlideChange: (swiper) => {
                setActiveIndex(swiper.realIndex);
            },
        }),
        []
    );

    const authSlideData = [
        {
            id: "AS1",
            description: "View all policies, submit policy change requests & upload documents in one place",
            img: `https://${NEXT_IMAGE_BASE_URL}/v4/login/Endorsement_Declaration_Img.webp`,
            altText: "Endorsement Declaration"
        },
        {
            id: "AS2",
            description: "Organise quotes, manage documents & control employee access in one place",
            img: `https://${NEXT_IMAGE_BASE_URL}/v4/login/Lives_Claims_Img.webp`,
            altText: "Lives Claims"
        },
        {
            id: "AS3",
            description: "Fill out forms digitally, review details & e-sign in seconds",
            img: `https://${NEXT_IMAGE_BASE_URL}/v4/login/Review_Signature_Img.webp`,
            altText: "Review Signature"
        },
        {
            id: "AS4",
            description: "Track claims, upload documents & get notified of every update",
            img: `https://${NEXT_IMAGE_BASE_URL}/v4/login/Claims_RM_Img.webp`,
            altText: "Claims RM",
        },
    ];

    const realActiveIndex = activeIndex % authSlideData.length;
    const activeReview = authSlideData[realActiveIndex];

    return (
        <>
            <AuthSlideTitle
                key={`active-${activeIndex}`}
                item={activeReview}
                isOutside={true}
            />
            <div className={`authSldr ${style.authSldr}`}>
                <div className={`authSldr ${style.authSldr}`}>
                    {isSwiperReady && (
                        <Swiper {...swiperSettings}>
                            {authSlideData.map((item, index) => (
                                <SwiperSlide key={`${item.id}-${index}`}>
                                    <AuthSlide item={item} />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    )}
                    <div ref={paginationRef} className="swiper-pagination"></div>
                </div>
            </div>
        </>
    );
});

function AuthSlideTitle({ item, isOutside = false }) {
    const swiperSlide = useSwiperSlide?.();
    const isActive = isOutside || swiperSlide?.isActive;

    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isActive) {
            setShow(false);
            const timer = setTimeout(() => setShow(true), 10); // re-trigger transition
            return () => clearTimeout(timer);
        }
    }, [item.id, isActive]); // Re-run when active slide changes

    return (
        <div className={`${style.authLeftTtl} ${show ? style.active : ""}`}>
            <h3 className="font32-b text-white">One Dashboard for All Your Insurance Needs</h3>
            <p className="font18-m">{item.description}</p>
        </div>
    );
}

function AuthSlide({ item }) {
    const swiperSlide = useSwiperSlide();
    return (
        <div className={style.authSldrCol}>
            <i>
                <Image
                    src={item.img}
                    width={520}
                    height={448}
                    alt={item.altText}
                />
            </i>
        </div>
    );
}

AuthSlider.displayName = "AuthSlider";

export default AuthSlider;
