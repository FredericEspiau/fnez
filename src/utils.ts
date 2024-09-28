import type * as Fn from "./fn";

export type MethodKeys<T> = {
  [K in keyof T]: T[K] extends Fn.Fn ? K : never;
}[keyof T];
