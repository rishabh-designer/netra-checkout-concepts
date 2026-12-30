import { describe, expect, it } from "vitest";
import { PRODUCT_STEPS, productSteps } from "./product-steps";
import { answersInPlace, needsAnswers, placesOf, planQuestions, sameSections, type PlanQuestion } from "./question-plan";

/** One of the site's questions; `extra` as the API sends it. */
const q = (id: number, questionLabel: string, extra: Partial<PlanQuestion> = {}) => ({ id, questionLabel, questionType: "drop-down", ...extra });
const coverage = (id: number) => q(id, "How Much Coverage Do You Need?", { optionType: "limitOfLiability" });

/** The site's sections, by their number, in the order the API sends them. */
const load = (sections: Record<number, ReturnType<typeof q>[]>): PlanQuestion[][] =>
  Object.entries(sections).map(([section, list]) => list.map((x, i) => ({ sequence: i + 1, ...x, section: Number(section) })));

const NO = 2;
const insurer = q(19, "Name of Your Current Insurance Company", { enableWhenParentAnswerIs: 1 }) as PlanQuestion;
const business = (type: number, cover: number, turnover: number, nature: number) => [
  q(type, "Type of Business"),
  coverage(cover),
  q(turnover, "Company’s Annual Turnover"),
  q(nature, "What Is the Nature of Your Company?"),
];

const SITE: Record<string, PlanQuestion[][]> = {
  "contractor-plant-and-machinery-insurance": load({
    1: [q(72, "City"), q(73, "Total sum insured")],
    2: [
      q(74, "Policy Type"),
      q(75, "Plant and Machinery Type"),
      q(76, "Machinery details"),
      q(77, "Is your machinery RTO registered?"),
      q(78, "Is it used on public road?"),
      q(79, "", { questionType: "project-value" }),
    ],
  }),
  "fire-loss-of-profit-insurance-policy": load({
    1: [q(86, "Do you have an existing Fire policy in place?")],
    2: [
      q(90, "What is the annual Gross Profit of your business?"),
      q(106, "What is the Indemnity period you would like to opt for?"),
      q(107, "Buying poilicy for the first time?"),
      q(108, "Is there any Fire claims in last 3 Years?"),
    ],
  }),
  "machinery-loss-of-profit-insurance": load({
    1: [q(116, "Do you have a Machinery breakdown policy in place?")],
    2: [
      q(103, "What is the annual Gross Profit of your business?"),
      q(112, "What is the Indemnity period you would like to opt for?"),
      q(113, "Any of the machines covered is imported?"),
      q(115, "Do you have any existing Machinery Breakdown Loss of Profit Policy?"),
    ],
  }),
  "machinery-breakdown-insurance": load({
    1: [
      q(92, "", { questionType: "machinery-value" }),
      q(93, "Do you want to opt for Air Freight cover?"),
      q(94, "Do you want to opt for Custom Duty cover?"),
      q(95, "Do you have any existing Machinery Breakdown Policy?"),
    ],
  }),
  "product-liability-insurance": load({ 1: business(30, 31, 32, 198), 2: [q(38, "Does Your Business Have an Existing Product Liabilty Policy?")] }),
  "commercial-crime-insurance": load({
    1: business(51, 52, 53, 200),
    2: [q(59, "Does Your Business Have an Existing Crime Policy?")],
    3: [q(61, "Any Claims or Incidents in the Last 5 Years?")],
  }),
  "professional-indemnity-insurance": load({
    1: business(12, 13, 14, 196),
    2: [q(16, "Does Your Business Have Subsidiaries?")],
    3: [q(18, "Does Your Business Have an Existing Professional Indemnity Insurance Policy?", { children: [insurer] })],
    4: [q(20, "Any Claims or Incidents in the Last 5 Years?")],
  }),
  // Its section numbers have gaps.
  "general-liability-insurance": load({
    1: business(21, 22, 23, 197),
    2: [q(26, "Does Your Business Have Subsidiaries?")],
    4: [q(81, "Does Your Business Have an Existing Commercial General Liability Policy?")],
    5: [q(80, "Any Claims or Incidents in the Last 5 Years?")],
    6: [q(208, "Do You Want Insurance in Case Your Product Causes Harm or Loss?")],
  }),
  "cyber-insurance": load({
    1: business(41, 42, 43, 199),
    2: [q(44, "Does Your Business Have Subsidiaries?")],
    3: [q(48, "Does Your Business Have an Existing Cyber Policy?")],
    4: [q(50, "Any Claims or Incidents in the Last 5 Years?")],
  }),
  "workmens-compensation-insurance": load({
    1: [
      q(223, "Type of Business", { l1_question_group: { id: 9 } }),
      q(216, "Number of Workers", { l1_question_group: { id: 9 } }),
      q(217, "Monthly Salary of Workers", { l1_question_group: { id: 9 } }),
    ],
    2: [q(228, "Do You Need Medical Expenses Coverage?", { l1_question_group: { id: 12 } })],
    3: [q(225, "How Long Do You Need This Policy?", { l1_question_group: { id: 10 } })],
  }),
};

const planOf = (route: string) => planQuestions(SITE[route], productSteps(route));
/** What each screen asks, by step: [step, question ids]. */
const screens = (route: string) => {
  const plan = planOf(route);
  return plan.screens.map((s) => [plan.labels[s.step], s.questions.map((x) => x.id)]);
};
/** The answers each save sends (the last one completes the form). */
const saves = (route: string) => planOf(route).sections.map((s) => s.map((x) => x.id));

describe("the questions each step asks, and the save its answers go in", () => {
  it("CPM: location, machinery (public road before RTO), then the value and its covers", () => {
    const route = "contractor-plant-and-machinery-insurance";
    expect(screens(route)).toEqual([
      ["Location", [72, 73]],
      ["Machinery", [74, 75, 76, 78, 77]],
      ["Cover", [79]],
    ]);
    // Machinery and Cover are one section on the site: saved together, from Cover, as before.
    expect(saves(route)).toEqual([[72, 73], [74, 75, 76, 78, 77, 79]]);
  });

  it("FLOP and MLOP: policy, cover, claims; cover and claims save together", () => {
    expect(screens("fire-loss-of-profit-insurance-policy")).toEqual([
      ["Policy", [86]],
      ["Cover", [90, 106]],
      ["Claims", [107, 108]],
    ]);
    expect(saves("fire-loss-of-profit-insurance-policy")).toEqual([[86], [90, 106, 107, 108]]);
    expect(screens("machinery-loss-of-profit-insurance")).toEqual([
      ["Policy", [116]],
      ["Cover", [103, 112, 113]],
      ["Claims", [115]],
    ]);
    expect(saves("machinery-loss-of-profit-insurance")).toEqual([[116], [103, 112, 113, 115]]);
  });

  it("MBD: machinery (custom duty before air freight), claims; one save", () => {
    expect(screens("machinery-breakdown-insurance")).toEqual([
      ["Machinery", [92, 94, 93]],
      ["Claims", [95]],
    ]);
    expect(saves("machinery-breakdown-insurance")).toEqual([[92, 94, 93, 95]]);
  });

  it("Product Liability and Crime: coverage on the first step, saved with its own section", () => {
    expect(screens("product-liability-insurance")).toEqual([
      ["Business", [30, 31, 32, 198]],
      ["Policy", [38]],
    ]);
    expect(saves("product-liability-insurance")).toEqual([[30, 31, 32, 198], [38]]);
    expect(screens("commercial-crime-insurance")).toEqual([
      ["Business", [51, 52, 53, 200]],
      ["Policy", [59]],
      ["Claims", [61]],
    ]);
    expect(saves("commercial-crime-insurance")).toEqual([[51, 52, 53, 200], [59], [61]]);
  });

  it("PI, CGL and Cyber: business with subsidiaries, then cover ending on the coverage; a save per step", () => {
    expect(screens("professional-indemnity-insurance")).toEqual([
      ["Business", [12, 14, 196, 16]],
      ["Cover", [18, 20, 13]],
    ]);
    expect(screens("general-liability-insurance")).toEqual([
      ["Business", [21, 23, 197, 26]],
      ["Cover", [81, 80, 208, 22]],
    ]);
    expect(screens("cyber-insurance")).toEqual([
      ["Business", [41, 43, 199, 44]],
      ["Cover", [48, 50, 42]],
    ]);
    for (const route of ["professional-indemnity-insurance", "general-liability-insurance", "cyber-insurance"]) {
      expect(saves(route)).toEqual(screens(route).map(([, ids]) => ids));
    }
  });

  it("WC: medical expenses and the policy period on one step, in the site's order", () => {
    expect(screens("workmens-compensation-insurance")).toEqual([
      ["Business", [223, 216, 217]],
      ["Cover", [228, 225]],
    ]);
    // The form draws numbered groups in number order; named ones as they come.
    const [, cover] = planOf("workmens-compensation-insurance").sections;
    expect(Object.keys(Object.fromEntries(cover.map((x) => [x.l1_question_group!.id, x])))).toEqual(["group-12", "group-10"]);
  });

  it("asks and saves every question once, with its own id, label and options", () => {
    for (const [route, site] of Object.entries(SITE)) {
      const { sections, screens: shown } = planOf(route);
      const given = site.flat().sort((a, b) => a.id - b.id);
      for (const list of [sections.flat(), shown.flatMap((s) => s.questions)]) {
        const asked = [...list].sort((a, b) => a.id - b.id);
        expect(asked.map((x) => [x.id, x.questionLabel, x.options, x.children])).toEqual(given.map((x) => [x.id, x.questionLabel, x.options, x.children]));
      }
    }
  });

  it("keeps each section in the form's own order, and planning it again changes nothing", () => {
    for (const route of Object.keys(SITE)) {
      const { sections } = planOf(route);
      sections.forEach((s, i) => {
        expect(s.every((x) => x.section === i + 1)).toBe(true);
        expect([...s].sort((a, b) => a.sequence - b.sequence)).toEqual(s);
      });
      expect(sameSections(planQuestions(sections, productSteps(route)).sections, sections)).toBe(true);
    }
  });

  it("asks a question the steps don't list in the last step, and skips a step with nothing to ask", () => {
    const steps = PRODUCT_STEPS["commercial-crime-insurance"];
    const plan = planQuestions(load({ 1: [q(1, "Type of Business")], 7: [q(2, "Something New")] }), steps);
    expect(plan.labels).toEqual(["Business", "Claims"]);
    expect(plan.screens.map((s) => [s.step, s.questions.map((x) => x.id)])).toEqual([[0, [1]], [1, [2]]]);
  });

  it("leaves a product without a design one screen per section", () => {
    const plan = planQuestions(load({ 1: [q(1, "A"), coverage(2)], 2: [q(3, "B")], 3: [q(4, "C")] }), productSteps("some-other-insurance"));
    expect(plan.screens.map((s) => [plan.labels[s.step], s.place, s.questions.map((x) => x.id)])).toEqual([
      ["Business", 1, [1]],
      ["Final Details", 2, [3]],
      ["Final Details", 3, [4, 2]],
    ]);
  });
});

describe("a returning customer's saved answers", () => {
  it("move from the site's section numbers to where their questions are asked, follow-ups too", () => {
    const { sections } = planOf("professional-indemnity-insurance");
    const saved = { 1: { 12: "a", 13: "cover" }, 2: { 16: "b" }, 3: { 18: "c", 19: "insurer" }, 4: { 20: "d" } };
    const placed = answersInPlace(saved, placesOf(sections));
    expect(placed).toEqual({ 1: { 12: "a", 16: "b" }, 2: { 13: "cover", 18: "c", 19: "insurer", 20: "d" }, 3: {}, 4: {} });
    // In place already: the same answers back, so nothing re-renders.
    expect(answersInPlace(placed, placesOf(sections))).toBe(placed);
  });

  it("keep Product Liability's coverage with its section", () => {
    const { sections } = planOf("product-liability-insurance");
    const saved = { 1: { 30: "a", 31: "cover" }, 2: { 38: "b" } };
    expect(answersInPlace(saved, placesOf(sections))).toBe(saved);
  });
});

describe("whether a screen still needs an answer", () => {
  const [, cover] = planOf("professional-indemnity-insurance").screens;
  const all = { 18: { value: NO, name: "No" }, 20: { value: NO, name: "No" }, 13: { value: 5, name: "1 Crore" } };

  it("holds every required question on the screen that asks it", () => {
    expect(needsAnswers(cover.questions, {})).toBe(true);
    expect(needsAnswers(cover.questions, all)).toBe(false);
    for (const id of [18, 20, 13]) expect(needsAnswers(cover.questions, { ...all, [id]: undefined })).toBe(true);
    // Emptied again.
    expect(needsAnswers(cover.questions, { ...all, 20: { name: "", id: null } })).toBe(true);
  });

  it("asks a follow-up only when its answer applies", () => {
    expect(needsAnswers(cover.questions, { ...all, 18: { value: 1, name: "Yes" } })).toBe(true);
    expect(needsAnswers(cover.questions, { ...all, 18: { value: "1", name: "Yes" }, 19: { value: 7, name: "An Insurer" } })).toBe(false);
  });

  it("needs one at least of Fire's value cards", () => {
    const cards = [231, 232, 233].map((id) => ({ id, section: 2, sequence: id, questionType: "fire-component", isOptional: true }));
    expect(needsAnswers(cards, {})).toBe(true);
    expect(needsAnswers(cards, { 232: { name: "" } })).toBe(true);
    expect(needsAnswers(cards, { 232: { name: "500000" } })).toBe(false);
  });

  it("passes an optional question left empty", () => {
    expect(needsAnswers([{ id: 1, section: 1, sequence: 1, isOptional: true }], {})).toBe(false);
  });
});
