/** Minimal typings for the parts of Tau Prolog this site uses. */
declare module "tau-prolog" {
  export type TauAnswer = {
    lookup: (name: string) => { id: string } | undefined;
  };
  export type TauSession = {
    consult: (
      program: string,
      options: { success: () => void; error: (e: unknown) => void },
    ) => void;
    query: (
      goal: string,
      options: { success: () => void; error: (e: unknown) => void },
    ) => void;
    answer: (options: {
      success: (a: TauAnswer) => void;
      fail: () => void;
      error: (e: unknown) => void;
      limit: () => void;
    }) => void;
  };
  const pl: { create: (limit?: number) => TauSession };
  export default pl;
}

declare module "tau-prolog/modules/lists.js" {
  import type pl from "tau-prolog";
  const apply: (p: typeof pl) => void;
  export default apply;
}
