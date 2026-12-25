export type StageProps = {
  /** Motion off: draw still frames only when something changes. */
  still: boolean;
  /** Gentle motion in place: no opening, no camera moves. */
  calm: boolean;
  /** Phones and small GPUs: fewer points, no post-processing. */
  lite: boolean;
};

/** The page marks where 3D belongs with data-anchor; the stage follows the element. */
const found = new Map<string, HTMLElement>();
export function anchorRect(name: string): DOMRect | null {
  let el = found.get(name);
  if (!el?.isConnected) {
    el = document.querySelector<HTMLElement>(`[data-anchor="${name}"]`) ?? undefined;
    if (!el) { found.delete(name); return null; }
    found.set(name, el);
  }
  return el.getBoundingClientRect();
}
