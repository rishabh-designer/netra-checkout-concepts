/*
 * New-UI flow pages, loaded by pages/netra-ui/* with next/dynamic so classic-UI
 * users never download them. Import only FlowLoading directly; import the rest
 * through next/dynamic, or the code split is lost.
 */
export { FlowLoading } from "./FlowLoading";
