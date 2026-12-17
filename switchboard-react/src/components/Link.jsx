/** Plain anchor for hash routes. */
export function Link({ to, children }) {
  return <a href={to}>{children}</a>;
}
