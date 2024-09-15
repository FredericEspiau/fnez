export type Result<
  DataLast extends (...args: any[]) => any,
  DataFirst extends (...args: any[]) => any,
> = DataLast & DataFirst;

export type Dual = <S, Args extends any[], R>(
  f: (self: S, ...args: Args) => R,
) => Result<(...args: Args) => (self: S) => R, (self: S, ...args: Args) => R>;

export const dual: Dual = <S, Args extends any[], R>(
  f: (self: S, ...args: Args) => R,
) =>
  ((...args: Args[]) =>
    args.length === f.length - 1
      ? (self: S) => f(self, ...args)
      : f(...args)) as any;
