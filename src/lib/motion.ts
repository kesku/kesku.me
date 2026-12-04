/** True when the visitor has asked their system for less motion. Scripted effects check it; CSS ones use the media query. */
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
