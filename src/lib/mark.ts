/** My mark, six pixels a side, row by row. The live mark and the favicon are both drawn from this. */
export const SIDE = 6;
export const WHITE = "#fff";
export const CYAN = "#10a7b2";

const K = "#000";
const G = "gray";
const T = "#004f51";
// prettier-ignore
export const GRID = [
	K, K,     K,     K,    K,    K,
	K, G,     WHITE, G,    G,    K,
	K, WHITE, G,     K,    K,    K,
	K, G,     K,     T,    CYAN, K,
	K, G,     K,     CYAN, T,    K,
	K, K,     K,     K,    K,    K,
];
