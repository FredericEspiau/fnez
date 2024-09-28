import { expect, test } from "bun:test";
import * as Dual from "./dual";
import * as Fn from "./fn";

/**
 * Extracts the names of the methods of a class.
 */
type MethodKeys<T> = {
  [K in keyof T]: T[K] extends Fn.Fn ? K : never;
}[keyof T];

/**
 * Creates a dual method.
 */
type DualMethod<T, K extends keyof T> = T[K] extends (
  ...args: infer P
) => infer R
  ? Dual.Result<(...args: P) => (self: T) => R, (self: T, ...args: P) => R>
  : never;

/**
 * Turns all methods of a class into dual methods.
 */
type DualMethods<T> = {
  [K in MethodKeys<T>]: DualMethod<T, K>;
};

type StaticMethods<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? T[K] : never;
};

export const make: unique symbol = Symbol.for("fnez/make");

/**
 * Turns a class into a dual class.
 */
type DualCls<C extends new (...args: any[]) => any> = {
  [make]: (...args: ConstructorParameters<C>) => InstanceType<C>;
} & DualMethods<InstanceType<C>> &
  StaticMethods<C>;

export const cls = <C extends new (...args: any[]) => any>(_: C): DualCls<C> =>
  Object.fromEntries([
    ...testa(_),
    [make, (...args: any[]) => new _(...args)],
  ]) as DualCls<C>;

const extendsFromAnotherCls = <C extends new (...args: any[]) => any>(
  _: C,
): boolean => Reflect.getPrototypeOf(Reflect.getPrototypeOf(_) ?? {}) != null;

const testa = <C extends new (...args: any[]) => any>(
  _: C,
): Array<[string | symbol, Fn.Fn]> =>
  // @ts-expect-error cannot infer key names
  extendsFromAnotherCls(_)
    ? [
        // @ts-expect-error cannot infer key names
        ...testa(Reflect.getPrototypeOf(_)),
        ...clsOwnKeyToInstMethod(_),
        ...clsOwnKeyToStaticMethod(_),
      ]
    : [];

const clsOwnKeyToStaticMethod = <C extends new (...args: any[]) => any>(_: C) =>
  Reflect.ownKeys(_)
    // @ts-expect-error cannot infer key names
    .filter((key) => Fn.is(_[key]))
    // @ts-expect-error cannot infer key names
    .map((key) => [key, (...args: any[]) => _[key](...args)]);

const clsOwnKeyToInstMethod = <C extends new (...args: any[]) => any>(_: C) =>
  Reflect.ownKeys(_.prototype ?? {})
    .filter((key) => Fn.is(_.prototype[key]) && key !== "constructor")
    .map((key) => [key, Dual.dual(_.prototype[key])]);

class Root {
  rootMethod() {
    return 1;
  }

  static staticRootMethod() {}
}

class Sub extends Root {
  subMethod() {
    return 2;
  }

  static staticSubMethod() {}
}

console.log("testa", testa(Sub));

test("cls", () => {
  class C {
    public publicPropTs = 1;
    publicPropJs = 2;

    private privatePropTs = 3;
    #privatePropJs = 4;

    private static staticPrivateTsProp = 5;
    static #staticPrivateJsProp = 6;
    static staticPublicProp = 7;

    value: number;

    constructor(value: number) {
      this.value = value;
    }

    publicMethodJs() {
      return this.value;
    }

    publicMethodJsWithParams(param: number) {
      return this.value + param;
    }

    publicMethodJsWithTwoParams(param: number, str: string) {
      return this.value + param + str.length;
    }

    public publicMethodTs() {
      return this.value;
    }

    #privateMethodJs() {
      return this.value;
    }

    private privateMethodTs() {
      return this.value;
    }

    static staticMethodJs(toReturn: number) {
      return toReturn;
    }

    private static staticPrivateMethodTs(toReturn: number) {
      return toReturn;
    }

    static #staticPrivateMethodJs(toReturn: number) {
      return toReturn;
    }
  }

  class Sub extends C {
    subMethod(input: number) {
      return this.value + input;
    }
  }

  const D = cls(Sub);

  const d = D[make](3);
  expect(d.subMethod(10)).toBe(13);
  expect(d.publicMethodJs()).toBe(3);
  expect(d.publicMethodJsWithParams(5)).toBe(8);
  expect(d.publicMethodTs()).toBe(3);
  // @ts-expect-error cannot access private TS method but cannot prevent it from being included
  expect(d.privateMethodTs()).toBe(3);

  const {
    subMethod,
    publicMethodJs,
    publicMethodJsWithParams,
    publicMethodJsWithTwoParams,
    publicMethodTs,
    // @ts-expect-error cannot access private TS method but cannot prevent it from being included
    privateMethodTs,
    staticMethodJs,
    // @ts-expect-error cannot access private TS method but cannot prevent it from being included
    staticPrivateMethodTs,
  } = D;

  expect(subMethod(d, 10)).toBe(13);
  expect(publicMethodJs(d)).toBe(3);
  expect(publicMethodJsWithParams(d, 5)).toBe(8);
  expect(publicMethodJsWithParams(10)(d)).toBe(13);
  expect(publicMethodJsWithTwoParams(d, 5, "hello")).toBe(13);
  expect(publicMethodJsWithTwoParams(10, "hello")(d)).toBe(18);
  expect(publicMethodTs(d)).toBe(3);
  expect(privateMethodTs(d)).toBe(3);
  expect(staticMethodJs(8)).toBe(8);
  expect(staticPrivateMethodTs(10)).toBe(10);
});
