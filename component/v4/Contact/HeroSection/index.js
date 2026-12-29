import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import style from "./style.module.css";

const OFFICES = [
  {
    key: "0",
    city: "Bengaluru",
    state: "Karnataka",
    address: "BimaKavach, 1203A, 25th B Main Road, Sector 2, HSR Layout, Bengaluru, Karnataka - 560102",
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.989749300561!2d77.6505196!3d12.9083802!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae15ae01743417%3A0x6f3634334f1749d2!2sBimaKavach!5e0!3m2!1sen!2sin!4v1781086732794!5m2!1sen!2sin",
  },
  {
    key: "1",
    city: "Ahmedabad",
    state: "Gujarat",
    address: "Uncubate Phoenix, 601, Commerce Six Rd, opposite to Andhra Bank, N.K.Group Society, Sarvottam Nagar Society, Navrangpura, Ahmedabad, Gujarat - 380009",
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.511098598643!2d72.55186909999999!3d23.041716599999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e859cc90a6231%3A0x3f24e11e8a2a78c7!2sBimaKavach!5e0!3m2!1sen!2sin!4v1781086995766!5m2!1sen!2sin"
  },
  {
    key: "2",
    city: "Gurugram",
    state: "Haryana",
    address: "7th Floor, Welldone tech park, Cabin No E6, Worxspace Coworking, Badshahpur Sohna Rd, Sector 48, Gurugram, Haryana - 122018",
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3509.0196311882924!2d77.0380563!3d28.4186645!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d238f2f745191%3A0x5cc6097a85bdb7ef!2sBimaKavach!5e0!3m2!1sen!2sin!4v1781086955551!5m2!1sen!2sin",
  },
  {
    key: "3",
    city: "Indore",
    state: "Madhya Pradesh",
    address: "Office No. 601, Plot No, RCM - 09, Shanti Dazzle, Behind Agarwal Public School, Sector -E, Scheme No 140, Indore, Madhya Pradesh - 452016",
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3680.6672360987764!2d75.9160528!3d22.703428299999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fce162555555%3A0x43e5f2212b61c943!2sBimaKavach!5e0!3m2!1sen!2sin!4v1781086824430!5m2!1sen!2sin"
  },
  {
    key: "4",
    city: "Mumbai",
    state: "Maharashtra",
    address: "7th Floor, Skyline Icon, Andheri - Kurla Rd, Chimatpada, Marol, Andheri East, Mumbai, Maharashtra - 400059",
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3770.047609659585!2d72.8810912!3d19.1055672!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c9d70e009ef5%3A0x2db9fcc3e4e4a18e!2sBimaKavach!5e0!3m2!1sen!2sin!4v1781086917828!5m2!1sen!2sin",
  },
];

function MapPinIcon() {
  return (
    <svg width="24" height="31" viewBox="0 0 24 31" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.25 13.6433C3.25 8.74427 7.15501 4.75 12 4.75C16.845 4.75 20.75 8.74427 20.75 13.6433C20.75 16.0084 20.076 18.5479 18.8844 20.7419C17.6944 22.9331 15.9556 24.8372 13.7805 25.8539C12.6506 26.382 11.3494 26.382 10.2195 25.8539C8.04437 24.8372 6.30562 22.9331 5.11556 20.7419C3.92403 18.5479 3.25 16.0084 3.25 13.6433ZM12 6.25C8.00843 6.25 4.75 9.54748 4.75 13.6433C4.75 15.7404 5.35263 18.0354 6.4337 20.026C7.51624 22.0192 9.04602 23.6496 10.8546 24.495C11.5821 24.835 12.4179 24.835 13.1454 24.495C14.954 23.6496 16.4838 22.0192 17.5663 20.026C18.6474 18.0354 19.25 15.7404 19.25 13.6433C19.25 9.54748 15.9916 6.25 12 6.25ZM12 11.25C10.7574 11.25 9.75 12.2574 9.75 13.5C9.75 14.7426 10.7574 15.75 12 15.75C13.2426 15.75 14.25 14.7426 14.25 13.5C14.25 12.2574 13.2426 11.25 12 11.25ZM8.25 13.5C8.25 11.4289 9.92893 9.75 12 9.75C14.0711 9.75 15.75 11.4289 15.75 13.5C15.75 15.5711 14.0711 17.25 12 17.25C9.92893 17.25 8.25 15.5711 8.25 13.5Z"
        fill="#0E2B72"
      />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.5 4L5.5 8L9.5 12" stroke="#1C1D1F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6.5 4L10.5 8L6.5 12" stroke="#1C1D1F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PinDot({ active }) {
  return (
    <svg width="12" height="5" viewBox="0 0 12 5" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z"
        fill={active ? "#FF9900" : "rgba(169,172,177,0.6)"}
      />
    </svg>
  );
}

export default function ContactHeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabsRef = useRef(null);
  const tabRefsArr = useRef([]);

  const active = OFFICES[activeIndex];
  const prev = () => setActiveIndex((i) => (i - 1 + OFFICES.length) % OFFICES.length);
  const next = () => setActiveIndex((i) => (i + 1) % OFFICES.length);

  useEffect(() => {
    const tab = tabRefsArr.current[activeIndex];
    if (tab) tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeIndex]);

  return (
    <section className={style.section}>
      <Image
        src="/images/v4/common/header-gradient.webp"
        width={1440}
        height={258}
        alt=""
        aria-hidden="true"
        priority
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: -1, pointerEvents: "none" }}
      />
      <div className={style.inner}>

        {/* ── Left column ── */}
        <div className={style.leftCol}>
          <nav className={style.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={style.breadcrumbLink}>HOME</Link>
            <span className={style.breadcrumbSep}>/</span>
            <span className={style.breadcrumbCurrent}>CONTACT</span>
          </nav>

          <div className={style.headingBlock}>
            <h1 className={`is-serif ${style.heading}`}>
              Connect With Bimakavach<br />
              <em className={`is-serif-i ${style.headingItalic}`}>Across India</em>
            </h1>
            <p className={style.body}>
              Our expert team is ready to help with any Business insurance questions,
              quotes, or claims—contact us and get a response within 24 hours.
            </p>
          </div>
        </div>

        {/* ── Right column ── */}
        <div className={style.rightCol}>

          {/* Map iframe */}
          <div className={style.mapFrame}>
            <iframe
              key={active.key}
              src={active.map}
              className={style.mapIframe}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`BimaKavach ${active.city} office location`}
            />
          </div>

          <div className={style.bottomBlock}>
            {/* City pill tabs */}
            <div className={style.cityTabs} ref={tabsRef}>
              {OFFICES.map((office, i) => (
                <button
                  key={office.key}
                  ref={(el) => (tabRefsArr.current[i] = el)}
                  className={`${style.cityTab} ${i === activeIndex ? style.cityTabActive : ""}`}
                  onClick={() => setActiveIndex(i)}
                >
                  <PinDot active={i === activeIndex} />
                  <span className={style.cityTabLabel}>{office.city}</span>
                </button>
              ))}
            </div>

            {/* Address block */}
            <div className={style.addressBlock}>
              <div className={style.addressHeader}>
                <div className={style.cityNameRow}>
                  <MapPinIcon />
                  <span className={style.cityName}>{active.city}, {active.state}</span>
                </div>
                <div className={style.arrowRow}>
                  <button className={style.arrowBtn} onClick={prev} aria-label="Previous city">
                    <ChevronLeft />
                  </button>
                  <button className={style.arrowBtn} onClick={next} aria-label="Next city">
                    <ChevronRight />
                  </button>
                </div>
              </div>

              <hr className={style.divider} />

              <p className={style.address}>{active.address}</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
