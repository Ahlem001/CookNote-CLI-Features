export function scaleQuantity(quantity: number, original: number, requested: number) {
  return Math.round(quantity * requested / original * 100) / 100;
}
