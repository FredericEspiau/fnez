import type { Result } from "./dual";

/**
 * An arbitrary function
 */
export type Fn<R = any> = (...args: any[]) => R;

export const is = <R = any>(_: unknown): _ is Fn<R> => typeof _ === "function";
