import style from "./style.module.css";

export const SPEED_ITEMS = [
  { text: "Speed",        font: "Anek Latin"      },
  { text: "रफ्तार",       font: "Anek Devanagari" },
  { text: "গতি",          font: "Anek Bangla"     },
  { text: "ઝડપ",          font: "Anek Gujarati"   },
  { text: "ਰਫ਼ਤਾਰ",       font: "Anek Gurmukhi"  },
  { text: "ವೇಗ",          font: "Anek Kannada"    },
  { text: "വേഗം",         font: "Anek Malayalam"  },
  { text: "ଗତି",          font: "Anek Odia"       },
  { text: "வேகம்",        font: "Anek Tamil"      },
  { text: "వేగం",         font: "Anek Telugu"     },
];

export const EXPERTISE_ITEMS = [
  { text: "Expertise",       font: "Anek Latin"      },
  { text: "विशेषज्ञता",      font: "Anek Devanagari" },
  { text: "দক্ষতা",          font: "Anek Bangla"     },
  { text: "નિષ્ણાતી",        font: "Anek Gujarati"   },
  { text: "ਮਾਹਰਤਾ",          font: "Anek Gurmukhi"  },
  { text: "ಪರಿಣತಿ",          font: "Anek Kannada"    },
  { text: "വിദഗ്ധത",         font: "Anek Malayalam"  },
  { text: "ପାରଦର୍ଶିତା",      font: "Anek Odia"       },
  { text: "நிபுணத்துவம்",    font: "Anek Tamil"      },
  { text: "నైపుణ్యం",        font: "Anek Telugu"     },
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

export default function StoryMarquee({ items = EXPERTISE_ITEMS }) {
  const all = [...items, ...items, ...items, ...items];

  return (
    <div className={style.marqueeOuter} aria-hidden="true">
      <div className={style.track}>
        {all.map((w, i) => (
          <span key={i} className={style.item}>
            <Divider />
            <span
              className={style.word}
              style={w.font ? { fontFamily: `"${w.font}", sans-serif` } : undefined}
            >
              {w.text}
            </span>
          </span>
        ))}
      </div>
      <span className={style.fadeLeft} />
      <span className={style.fadeRight} />
    </div>
  );
}
