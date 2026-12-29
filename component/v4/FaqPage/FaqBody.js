import React, { useContext, useEffect, useMemo, useState } from "react";
import { Container } from "react-bootstrap";

import StateContext from "@/StateContext";
import { getProductsByShortName } from "@/services/productService";

import { FAQ_DATA } from "./faqData";

import style from "./FaqBody.module.css";

const GENERAL_KEYS = ["BimaKavach", "Business Insurance", "Insurance Policies"];

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M7.5 12.5C10.2614 12.5 12.5 10.2614 12.5 7.5C12.5 4.73858 10.2614 2.5 7.5 2.5C4.73858 2.5 2.5 4.73858 2.5 7.5C2.5 10.2614 4.73858 12.5 7.5 12.5Z"
        stroke="rgba(169, 172, 177, 0.6)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13.5 13.5L11 11"
        stroke="rgba(169, 172, 177, 0.6)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronRight({ active }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M6 4L10 8L6 12"
        stroke={active ? "#1C1D1F" : "rgba(169, 172, 177, 0.6)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M8 3V13M3 8H13"
        stroke="rgba(169, 172, 177, 0.6)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M4 4L12 12M12 4L4 12"
        stroke="#1C1D1F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChevronUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function FaqBody() {
  const { productGroups } = useContext(StateContext);
  const [faqData, setFaqData] = useState(FAQ_DATA);
  const [selectedFAQ, setSelectedFAQ] = useState("BimaKavach");
  const [search, setSearch] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Reset open accordion when category changes
  useEffect(() => {
    setActiveIdx(0);
  }, [selectedFAQ]);

  const handleProductClick = async (product) => {
    if (!faqData[product.name]) {
      try {
        const productDetails = await getProductsByShortName(product.shortName);
        const faqList = productDetails?.[0]?.productMeta?.faq || [];
        setFaqData((prev) => ({ ...prev, [product.name]: faqList }));
      } catch (e) {
        setFaqData((prev) => ({ ...prev, [product.name]: [] }));
      }
    }
    setSelectedFAQ(product.name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const searchResults = useMemo(() => {
    if (!search.trim() || !productGroups) return [];
    const q = search.toLowerCase();
    const matches = [];
    productGroups.forEach((g) =>
      g.products.forEach((p) => {
        if (
          p.name.toLowerCase().includes(q) ||
          (p.shortName || "").toLowerCase().includes(q)
        )
          matches.push(p);
      })
    );
    return matches;
  }, [search, productGroups]);

  const items = faqData[selectedFAQ] || [];

  const filterContent = (
    <div className={style.filters}>
      {search.trim() ? (
        <div className={style.catSection}>
          <div className={style.sectionHeading}>Search Results</div>
          <div className={style.itemList}>
            {searchResults.length === 0 ? (
              <span className={style.emptyState}>No products match "{search}".</span>
            ) : (
              searchResults.map((p) => (
                <CategoryItem
                  key={p.shortName}
                  label={p.name}
                  active={selectedFAQ === p.name}
                  onClick={() => { handleProductClick(p); setMobileMenuOpen(false); }}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <>
          <CategorySection
            title="General"
            items={GENERAL_KEYS.map((k) => ({ name: k }))}
            selected={selectedFAQ}
            onPick={(it) => { setSelectedFAQ(it.name); setMobileMenuOpen(false); }}
          />
          {productGroups?.map((group) => (
            <CategorySection
              key={group.name}
              title={group.name}
              items={group.products}
              selected={selectedFAQ}
              onPick={(it) => { handleProductClick(it); setMobileMenuOpen(false); }}
            />
          ))}
        </>
      )}
    </div>
  );

  return (
    <section className={style.section}>
      <Container className="containerNew">
        <div className={style.row}>
          {/* ── Left rail: search + filters (desktop) ── */}
          <aside className={style.leftRail}>
            <div className={style.searchBar}>
              <input
                type="text"
                placeholder='Search "Renewals"'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={style.searchInput}
              />
              <span className={style.searchIcon} aria-hidden="true">
                <SearchIcon />
              </span>
            </div>
            <p className={style.helper}>
              We help you understand every aspect of Business Insurance:
            </p>
            {filterContent}
          </aside>

          {/* ── Right: FAQ accordion ── */}
          <div className={style.rightCol}>
            <h2 className={style.faqHeading}>{selectedFAQ}</h2>
            <div className={style.faqStack}>
              {items.length === 0 ? (
                <p className={style.emptyAnswer}>No FAQs available for this category yet.</p>
              ) : (
                items.map((item, i) => {
                  const isOpen = i === activeIdx;
                  return (
                    <div
                      key={i}
                      className={`${style.faqItem} ${isOpen ? style.faqItemOpen : ""}`}
                    >
                      <button
                        type="button"
                        className={`${style.faqHead} ${isOpen ? style.faqHeadOpen : ""}`}
                        onClick={() => setActiveIdx((cur) => (cur === i ? -1 : i))}
                        aria-expanded={isOpen}
                      >
                        <span className={style.faqQuestion}>{item.title}</span>
                        <span
                          className={`${style.faqIconBtn} ${isOpen ? style.faqIconBtnOpen : ""}`}
                          aria-hidden="true"
                        >
                          {isOpen ? <CrossIcon /> : <PlusIcon />}
                        </span>
                      </button>
                      {isOpen && (
                        <div className={style.faqBody}>
                          <div className={style.faqDivider} />
                          <div
                            className={style.faqAnswer}
                            dangerouslySetInnerHTML={{ __html: item.content }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </Container>

      {/* ── Mobile bottom bar ── */}
      <div className={style.mobileBar}>
        <button
          type="button"
          className={style.mobileBarBtn}
          onClick={() => setMobileMenuOpen(true)}
        >
          <FilterIcon />
          <span className={style.mobileBarLabel}>{selectedFAQ}</span>
          <ChevronUp />
        </button>
      </div>

      {/* ── Mobile bottom drawer ── */}
      {mobileMenuOpen && (
        <>
          <div className={style.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
          <div className={style.mobileDrawer}>
            <div className={style.mobileDrawerHandle} />
            <div className={style.mobileDrawerSearch}>
              <div className={style.searchBar}>
                <input
                  type="text"
                  placeholder='Search "Renewals"'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={style.searchInput}
                  autoFocus
                />
                <span className={style.searchIcon} aria-hidden="true">
                  <SearchIcon />
                </span>
              </div>
            </div>
            <div className={style.mobileDrawerBody}>
              {filterContent}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function CategorySection({ title, items, selected, onPick }) {
  return (
    <div className={style.catSection}>
      <div className={style.sectionHeading}>{title}</div>
      <div className={style.itemList}>
        {items.map((it) => (
          <CategoryItem
            key={it.name}
            label={it.name}
            active={selected === it.name}
            onClick={() => onPick(it)}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryItem({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${style.catItem} ${active ? style.catItemActive : ""}`}
    >
      <span className={style.catItemLabel}>{label}</span>
      <span className={style.catItemIcon} aria-hidden="true">
        <ChevronRight active={active} />
      </span>
    </button>
  );
}
