import type { ComponentPropsWithoutRef } from "react";

export interface LinkProps extends ComponentPropsWithoutRef<"a"> {
  href: string;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
}

export default function Link({ href, prefetch, replace, scroll, ...props }: LinkProps) {
  void prefetch;
  void replace;
  void scroll;
  return <a href={href} {...props} />;
}
