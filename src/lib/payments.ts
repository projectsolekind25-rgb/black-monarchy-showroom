/** Payflex splits a purchase into four equal interest-free instalments. */
export const PAYFLEX_INSTALMENTS = 4;

export const payflexInstalment = (total: number) => Math.round((total / PAYFLEX_INSTALMENTS) * 100) / 100;