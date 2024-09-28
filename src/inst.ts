import { describe, expect, it } from "bun:test";
import * as Cls from "./cls.js";
import * as Fn from "./fn.js";
import type { MethodKeys } from "./utils.js";

export type Inst<T extends NonNullable<object>> = {
  [K in MethodKeys<T>]: T[K];
};

export const inst = <T extends NonNullable<object>>(_: T): Inst<T> =>
  Object.fromEntries(
    Reflect.ownKeys(Reflect.getPrototypeOf(_) ?? {})
      .concat(Reflect.ownKeys(_.constructor))
      .filter(
        (key) =>
          // @ts-expect-error cannot infer key names
          key !== "constructor" && (Fn.is(_.constructor[key]) || Fn.is(_[key])),
      )
      .map(
        (key) =>
          [
            key,
            (...args: any[]) =>
              // @ts-expect-error static methods can't be taken into account
              (Fn.is(_[key]) ? _[key] : _.constructor[key]).apply(_, args),
          ] as const,
      ),
  );

describe("inst", () => {
  it("should return an object with the same methods as the input object", () => {
    class MyClass {
      constructor(public value: number) {}

      fn(a: number, b: string) {
        return this.value + a + Number.parseInt(b);
      }

      static staticFn(arg: boolean) {
        return arg;
      }
    }

    const obj = new MyClass(10);
    const objInst = inst(obj);

    // @ts-expect-error static methods can't be taken into account
    const { fn, staticFn } = objInst;

    expect(fn(1, "2")).toBe(13);
    expect(staticFn(false)).toBe(false);
  });
});
