/** Four-pointed cut-paper star, drawn in a 48-unit box. */
export const STAR = "M24 1c2.600 13.500 9.500 20.400 23 23-13.500 2.600-20.400 9.500-23 23C21.400 33.500 14.500 26.600 1 24 14.500 21.400 21.400 14.500 24 1Z";

export function Star({ className }: { className?: string }) {
  return <svg className={className} viewBox="-2 -2 52 52" aria-hidden="true"><path d={STAR} /></svg>;
}
