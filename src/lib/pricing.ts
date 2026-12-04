// Reservation price calculation. In later milestones the same function runs
// on the server, which is the only source of truth for prices.

export const PLATFORM_COMMISSION_PERCENT = 10;

export function reservationPrice(pricePerHour: number, minutes: number): number {
  return Math.ceil((pricePerHour * minutes) / 60);
}

export function splitCommission(total: number, percent = PLATFORM_COMMISSION_PERCENT) {
  const commission = Math.round((total * percent) / 100);
  return { commission, operatorAmount: total - commission };
}
