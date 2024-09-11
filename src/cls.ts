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

export const make: unique symbol = Symbol.for("fnez/make");

/**
 * Turns a class into a dual class.
 */
type DualCls<C extends new (...args: any[]) => any> = {
  [make]: (...args: ConstructorParameters<C>) => InstanceType<C>;
} & DualMethods<InstanceType<C>>;

export const cls = <C extends new (...args: any[]) => any>(_: C): DualCls<C> =>
  Object.fromEntries([
    ...Reflect.ownKeys(_.prototype)
      .filter((key) => key !== "constructor" && Fn.is(_.prototype[key]))
      .map(
        (key) =>
          [
            key,
            Dual.dual((self: any, ...args: any[]) =>
              _.prototype[key].apply(self, args),
            ),
          ] as const,
      ),
    [make, (...args: any[]) => new _(...args)],
  ]) as DualCls<C>;

class Root {
  #propRoot: string;
  propRoot: string;
  static propRootStatic: string;
  static #propRootStatic: string;

  constructor(propRoot: string) {
    this.#propRoot = propRoot;
    this.propRoot = propRoot;
  }

  static methodRootStatic() {}
  static #methodRootStatic() {}

  #methodRoot() {}
  methodRoot() {}
}

class Sub {
  #propSub: string;
  propSub: string;
  static propSubStatic: string;
  static #propSubStatic: string;

  constructor(propSub: string, other: number) {
    this.#propSub = propSub;
    this.propSub = propSub;
  }

  static methodSubStatic() {}
  static #methodSubStatic() {}

  #methodSub() {}
  methodSub() {}
  methodSubWithParam(param: number) {}
}

const fns = cls(Sub);
const toMake = fns[make];
const sub = fns.make("coucou", 1);

type B = typeof Sub;
type A = GetCtor<Sub>;

type Paaa<_> = _ extends new (...args: infer P) => any ? P : never;

type AA = Paaa<Sub>;
