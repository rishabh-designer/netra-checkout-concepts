import { useEffect } from "react";
import { useRouter } from "next/router";

export function useFadeInOnScroll() {
  const router = useRouter();

  useEffect(() => {
    const fadeElements = document.querySelectorAll(
      ".fade-in, .fade-in-desktop"
    );

    // Reset all `.show` classes and delays
    fadeElements.forEach((el) => {
      el.classList.remove("show");
      el.style.transitionDelay = "";
    });

    // Fallback 1: Old browsers
    if (!("IntersectionObserver" in window)) {
      fadeElements.forEach((el, i) => {
        el.style.transitionDelay = `${i * 0.001}s`;
        el.classList.add("show");
      });
      return;
    }

    let index = 0; // for staggered animation
    const observer = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transitionDelay = `${index * 0.001}s`;
            el.classList.add("show");
            observer.unobserve(el);
            index++;
          }
        });
      },
      { threshold: 0.2 }
    );

    fadeElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

      if (isVisible) {
        el.style.transitionDelay = "0s";
        el.classList.add("show");
      } else {
        observer.observe(el);
      }
    });

    // Fallback: Retry for late-rendered items
    const retryTimeout = setTimeout(() => {
      let retryIndex = 0;
      document
        .querySelectorAll(".fade-in:not(.show), .fade-in-desktop:not(.show)")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.style.transitionDelay = `${retryIndex * 0.001}s`;
            el.classList.add("show");
          } else {
            observer.observe(el);
          }
          retryIndex++;
        });
    }, 500);

    return () => {
      observer.disconnect();
      clearTimeout(retryTimeout);
    };
  }, [router.asPath]);
}
