import mixpanel from "mixpanel-browser";
import { removeEmptyMixpanelProperties } from "./helpers";

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
let isMixpanelInitialized = false;

// Initializes Mixpanel once per browser session. Keep vendor config in this file only.
export const initMixpanel = () => {
  if (isMixpanelInitialized) return;

  if (!MIXPANEL_TOKEN) {
    console.warn("Mixpanel token is missing! Check your .env file.");
    return;
  }

  mixpanel.init(MIXPANEL_TOKEN, { debug: true, autocapture: false });
  isMixpanelInitialized = true;
};

// Returns a ready Mixpanel instance, or null on SSR / missing-token paths.
export const getMixpanel = () => {
  if (typeof window === "undefined") return null;

  initMixpanel();
  return isMixpanelInitialized ? mixpanel : null;
};

// Generic escape hatch for future one-off events. Prefer named functions in events.js.
export const trackMixpanelEvent = (eventName, properties = {}) => {
  const mixpanelInstance = getMixpanel();
  if (!mixpanelInstance) return;

  mixpanelInstance.track(eventName, removeEmptyMixpanelProperties(properties));
};

// All identity calls should flow through this helper so user.id stays consistent.
export const identifyMixpanelUser = (user) => {
  const userId = user?.id;
  if (!userId) return;

  const mixpanelInstance = getMixpanel();
  if (!mixpanelInstance) return;

  mixpanelInstance.identify(String(userId));
  mixpanelInstance.people.set({
    $name: user.name || "",
    $email: user.email || "",
    $phone: user.mobile || "",
  });
};
