import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay } from "swiper";
import "swiper/css";

import style from "./style.module.css";

export default function HeroImageTextSlider(props) {
  return (
    <>
      <div className={`textSldr ${style.bnrImgTxtSldr}`}>
        <Swiper
          modules={[Autoplay]}
          slidesPerView={1}
          spaceBetween={0}
          speed={500}
          autoplay={{ delay: 3000 }}
          direction="vertical"
          loop
          allowTouchMove={false} // Disable touch/mouse swipe
          draggable={false} // Disable dragging with mouse
          keyboard={{ enabled: false }} // Disable keyboard navigation
        >
          <SwiperSlide>
            <span>arc of safety</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>ಸುರಕ್ಷತೆಯ ಕಿರಣ</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>സുരക്ഷയുടെ കിരണം</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>सुरक्षा की रेखा</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>सुरक्षिततेचा किरण</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>பாதுகாப்புக் கதிர்</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>ନିରାପତ୍ତାର କିରଣ</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>ਸੁਰੱਖਿਆ ਦੀ ਕਿਰਨ</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>భద్రత యొక్క కిరణం</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>নিরাপত্তার কম্বল</span>
          </SwiperSlide>
          <SwiperSlide>
            <span>સલામતીનું કિરણ</span>
          </SwiperSlide>
        </Swiper>
      </div>
    </>
  );
}