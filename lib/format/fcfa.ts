/**
 * Formate un montant entier en F CFA selon la convention Bénin/FR
 * (espace insécable fine entre milliers, ex. "2 500 F CFA").
 */
export function formatFcfa(amount: number): string {
  const integerAmount = Math.round(amount);
  const formatted = integerAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
  return `${formatted} F CFA`;
}
