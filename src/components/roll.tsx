/** The label rolls over to a second copy of itself on hover. */
export const Roll = ({ children }: { children: string }) => (
  <span className="roll" data-text={children}>
    <span>{children}</span>
  </span>
);
