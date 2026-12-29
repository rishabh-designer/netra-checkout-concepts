import { useEffect } from "react";

const restoreBodyScrollLock = () => {
  if (typeof document === "undefined") return;

  window.requestAnimationFrame(() => {
    const hasOpenOverlay = Boolean(
      document.querySelector(".modal.show, .offcanvas.show")
    );

    if (hasOpenOverlay) return;

    document.body.classList.remove("modal-open");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("padding-right");
    document.body.style.removeProperty("paddingRight");
  });
};

export default function useBootstrapModalScrollRecovery(show) {
  useEffect(() => {
    if (!show) {
      restoreBodyScrollLock();
    }

    return () => {
      restoreBodyScrollLock();
    };
  }, [show]);
}
