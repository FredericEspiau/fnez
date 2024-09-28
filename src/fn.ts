/**
 * An arbitrary function
 */
export type Fn = (...args: any[]) => any;

export const is = (_: unknown): _ is Fn => typeof _ === "function";
