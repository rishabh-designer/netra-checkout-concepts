import { useRef, useState, useEffect, memo } from "react";
import style from "./style.module.css";

const TRANSITION_MS = 500; // keep in sync with the .card CSS transition

const CITIES = [
  {
    id: "bengaluru",
    name: "Bengaluru",
    tagline: "India's Silicon Valley.",
    address: "BimaKavach, 1203A, 25th B Main Road, Sector 2, HSR Layout, Bengaluru, Karnataka - 560102",
    image: "/images/v4/about/city-bengaluru.png",
  },
  {
    id: "ahmedabad",
    name: "Ahmedabad",
    tagline: "India's first World Heritage City.",
    address: "Uncubate Phoenix, 601, Commerce Six Rd, opposite to Andhra Bank, N.K.Group Society, Sarvottam Nagar Society, Navrangpura, Ahmedabad, Gujarat - 380009",
    image: "/images/v4/about/city-ahmedabad.png",
  },
  {
    id: "mumbai",
    name: "Mumbai",
    tagline: "India's financial capital.",
    address: "7th Floor, Skyline Icon, Andheri - Kurla Rd, Chimatpada, Marol Andheri East, Mumbai, Maharashtra 400059",
    image: "/images/v4/about/city-mumbai.webp",
  },
  {
    id: "gurgaon",
    name: "Gurgaon",
    tagline: "India's corporate hub.",
    address: "7th Floor, Welldone tech park, Cabin No E6, Worxspace Coworking, Badshahpur Sohna Rd, Sector 48, Gurugram, Haryana - 122018",
    image: "/images/v4/about/city-gurgaon.png",
  },
  {
    id: "indore",
    name: "Indore",
    tagline: "The heart of India.",
    address: "Office No. 601, Plot No, RCM - 09, Shanti Dazzle, Behind Agarwal Public School, Sector -E, Scheme No 140, Indore, Madhya Pradesh - 452016",
    image: "/images/v4/about/city-indore.png",
  },
];

const MARQUEE_ITEMS = [
  { text: "Bengaluru",    font: "Anek Latin"        },
  { text: "बेंगलुरु",   font: "Anek Devanagari"   },
  { text: "বেঙ্গালুরু", font: "Anek Bangla"       },
  { text: "ಬೆಂಗಳೂರು",   font: "Anek Kannada"      },
  { text: "Mumbai",       font: "Anek Latin"        },
  { text: "मुंबई",        font: "Anek Devanagari"   },
  { text: "মুম্বই",       font: "Anek Bangla"       },
  { text: "ముంబై",        font: "Anek Telugu"       },
  { text: "Delhi",        font: "Anek Latin"        },
  { text: "दिल्ली",       font: "Anek Devanagari"   },
  { text: "দিল্লি",       font: "Anek Bangla"       },
  { text: "ਦਿੱਲੀ",       font: "Anek Gurmukhi"     },
  { text: "Ahmedabad",    font: "Anek Latin"        },
  { text: "अहमदाबाद",   font: "Anek Devanagari"   },
  { text: "અહમદાવાદ",   font: "Anek Gujarati"     },
  { text: "Gurgaon",      font: "Anek Latin"        },
  { text: "गुरुग्राम",  font: "Anek Devanagari"   },
  { text: "ਗੁਰੂਗ੍ਰਾਮ",  font: "Anek Gurmukhi"     },
  { text: "Indore",       font: "Anek Latin"        },
  { text: "इंदौर",       font: "Anek Devanagari"   },
  { text: "ઇન્દોર",      font: "Anek Gujarati"     },
];

function Divider() {
  return (
    <img
      src="/images/v3/marquee-divider.svg"
      width={14}
      height={6}
      alt=""
      aria-hidden="true"
      className={style.divider}
    />
  );
}

function ArrowLeft() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0.5" y="0.5" width="39" height="39" rx="8" ry="8" stroke="#E8E2FF" />
      <path d="M22 14L16 20L22 26" stroke="#1C1C1C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0.5" y="0.5" width="39" height="39" rx="8" ry="8" stroke="#E8E2FF" />
      <path d="M18 14L24 20L18 26" stroke="#1C1C1C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* The card row is rendered once and memoised so React never re-reconciles it.
   That lets us reorder it imperatively (appendChild / prepend) without React
   snapping the DOM back to its original key order. */
const CardsRow = memo(function CardsRow({ wrapperRef }) {
  const mid = Math.floor(CITIES.length / 2);
  return (
    <div className={style.cards} ref={wrapperRef}>
      {CITIES.map((city, i) => (
        <button
          key={city.id}
          data-id={city.id}
          className={`${style.card} ${i === mid ? style.cardActive : style.cardInactive}`}
          aria-label={`View ${city.name}`}
        >
          <img src={city.image} alt={city.name} className={style.cardImg} />
        </button>
      ))}
    </div>
  );
});

export default function AboutLocationSection() {
  const marqueeItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  const wrapperRef = useRef(null);
  const animating = useRef(false);
  const [activeId, setActiveId] = useState(
    CITIES[Math.floor(CITIES.length / 2)].id
  );
  const active = CITIES.find((c) => c.id === activeId) || CITIES[0];

  // Size a set of cards from their order: middle card = active, rest inactive.
  // Also syncs the info panel to the new centre city.
  const classify = (cards) => {
    const mid = Math.floor(cards.length / 2);
    cards.forEach((card, i) => {
      card.classList.remove(style.cardHidden, style.cardNoTrans);
      card.classList.toggle(style.cardActive, i === mid);
      card.classList.toggle(style.cardInactive, i !== mid);
    });
    if (cards[mid]) setActiveId(cards[mid].dataset.id);
  };

  useEffect(() => {
    if (wrapperRef.current) {
      classify(Array.from(wrapperRef.current.children));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Single phase: a clone of the leaving card is staged collapsed on the
  // entering side, then in ONE transition the original collapses ("hides"),
  // the clone grows in ("appears"), and the rest resize toward the new centre.
  // Afterwards the now-invisible original is removed.
  const step = (dir) => {
    const wrapper = wrapperRef.current;
    if (!wrapper || animating.current) return;
    animating.current = true;

    const leaving =
      dir === "next" ? wrapper.firstElementChild : wrapper.lastElementChild;

    // Stage the clone collapsed on the opposite edge (no transition yet).
    const clone = leaving.cloneNode(true);
    clone.classList.remove(style.cardActive, style.cardInactive);
    clone.classList.add(style.cardNoTrans, style.cardHidden);
    if (dir === "next") wrapper.appendChild(clone);
    else wrapper.prepend(clone);
    void wrapper.offsetWidth; // commit the staged state
    clone.classList.remove(style.cardNoTrans); // re-enable transitions

    // Kick off everything together in the same frame.
    leaving.classList.remove(style.cardActive, style.cardInactive);
    leaving.classList.add(style.cardHidden); // collapse the original
    classify(Array.from(wrapper.children).filter((c) => c !== leaving));

    window.setTimeout(() => {
      if (leaving.parentNode === wrapper) wrapper.removeChild(leaving);
      animating.current = false;
    }, TRANSITION_MS);
  };

  const next = () => step("next");
  const prev = () => step("prev");

  return (
    <section className={style.section}>
   
      {/* 532px zone — all children absolutely positioned */}
      <div className={style.carouselSection}>
        {/* City cards — centered, bottom-aligned above marquee */}
        <CardsRow wrapperRef={wrapperRef} />

        {/* City info — top right, arrows inside */}
        <div className={style.cityInfo}>
          <p className={style.cityTagline}>{active.tagline}</p>
          <p className={style.cityAddress}>{active.address}</p>
          <div className={style.arrowRow}>
            <button className={style.arrowBtn} onClick={prev} aria-label="Previous city">
              <ArrowLeft />
            </button>
            <button className={style.arrowBtn} onClick={next} aria-label="Next city">
              <ArrowRight />
            </button>
          </div>
        </div>

        {/* City name marquee — pinned to bottom of this zone */}
        <div className={style.marqueeOuter} aria-hidden="true">
          <div className={style.track}>
            {marqueeItems.map((w, i) => (
              <span key={i} className={style.item}>
                <Divider />
                <span
                  className={style.word}
                  style={{ fontFamily: `"${w.font}", sans-serif` }}
                >
                  {w.text}
                </span>
              </span>
            ))}
          </div>
          <span className={style.fadeLeft} />
          <span className={style.fadeRight} />
        </div>
      </div>

      {/* Heading block */}
      <div className={style.inner}>
        <h2 className={`is-serif ${style.heading}`}>
         Built across India, close to the businesses{" "}
          <em className={`is-serif-i ${style.headingItalic}`}>we protect.</em>.
        </h2>
        <p className={style.body}>
          With teams across India&apos;s major cities, we&apos;re close enough
          to understand your business, your risks, and the market you&apos;re
          operating in.
        </p>
      </div>
    </section>
  );
}
