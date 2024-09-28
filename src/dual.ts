export type Result<
  DataLast extends (...args: any[]) => any,
  DataFirst extends (...args: any[]) => any,
> = DataLast & DataFirst;

export type Dual = <S, Args extends any[], R>(
  f: (self: S, ...args: Args) => R,
) => Result<(...args: Args) => (self: S) => R, (self: S, ...args: Args) => R>;

export const dual: Dual =
  (f: (...args: any) => any) =>
  (...args: any[]) =>
    args.length === f.length
      ? (self: any) => f.apply(self, args)
      : f.apply(args[0], args.slice(1));
