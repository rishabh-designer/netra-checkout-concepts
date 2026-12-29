import { createContext } from "react";

/** Lets a page swap out the site header; a component that renders nothing hides it (used by BimaNetra product pages). */
/** @type {import("react").Context<import("react").ComponentType<any> | null>} */
const HomeHeaderOverride = createContext(null);

export default HomeHeaderOverride;
