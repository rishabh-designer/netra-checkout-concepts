const GOOGLE_TAG_MANAGER_ID = "GTM-PNXFZLT";

export const initializationGTA = () => {
  const loadGTM = () => {
    (function (w, d, s, l, i) {
      w[l] = w[l] || [];
      w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      const f = d.getElementsByTagName(s)[0];
      const j = d.createElement(s);
      const dl = l != "dataLayer" ? "&l=" + l : "";
      j.async = true;
      j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
      f.parentNode.insertBefore(j, f);
    })(window, document, "script", "dataLayer", GOOGLE_TAG_MANAGER_ID);

    // Remove listeners after load
    window.removeEventListener("scroll", loadGTM);
    window.removeEventListener("mousemove", loadGTM);
    window.removeEventListener("touchstart", loadGTM);
  };

  if (typeof window !== "undefined") {
    window.addEventListener("scroll", loadGTM, { once: true });
    window.addEventListener("mousemove", loadGTM, { once: true });
    window.addEventListener("touchstart", loadGTM, { once: true });
  }
};

// /LeadSquared Tracking Code
export const initializationLeadTracker = () => {
  setTimeout(() => {
    var j = document.createElement("script");
    j.defer = true;
    j.id = "LeadSquaredTrackingCode";
    j.src = "https://web-in21.mxradon.com/t/Tracker.js";

    j.onload = () => {
      console.log("LeadSquared Tracker loaded ✅");
      if (typeof pidTracker === "function") {
        pidTracker("66484");
        console.log("pidTracker called");
      } else {
        console.warn("pidTracker not found!");
      }
    };
    document.body.appendChild(j);
  }, 4000);
};
