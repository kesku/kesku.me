/** A mouse can hover; fingers and pens tap. Everything that reacts to hover asks this, so they all agree. */
export const hovers = (event: PointerEvent): boolean => event.pointerType === "mouse";
