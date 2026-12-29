/** One of a returning customer's companies (from the lead save's `user.companies`). */
export interface OwnCompany {
  id: number;
  companyName: string;
  /** Its CIN/LLPIN when it came from the MCA registry (the D&O prefill uses it). */
  cin_or_llp?: string | null;
  /** The last-used company is the one updated last (as the classic business name step). */
  updatedAt?: string;
}

/** Most recently used first, as the classic business name step (BusinessNameDropDown). */
export const byLastUsed = (companies: OwnCompany[]): OwnCompany[] =>
  [...companies].sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime());
