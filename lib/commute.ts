export type CommuteOption = { price: number; oneWayMiles: number };
export function commuteCost(option: CommuteOption, mpg: number, fuelCost: number, workDays: number, remoteDays = 0) {
  if (!(mpg > 0) || fuelCost < 0 || workDays < 0) throw new Error("Enter valid commute inputs.");
  const days = Math.max(0, Math.min(7, workDays - remoteDays));
  const monthly = option.oneWayMiles * 2 * days * 52 / 12 / mpg * fuelCost;
  return { monthly, annual: monthly * 12, fiveYear: monthly * 60 };
}
export function compareCommute(a: CommuteOption, b: CommuteOption, mpg: number, fuelCost: number, workDays: number, remoteDays = 0) {
  const costA = commuteCost(a, mpg, fuelCost, workDays, remoteDays);
  const costB = commuteCost(b, mpg, fuelCost, workDays, remoteDays);
  return { a: costA, b: costB, monthlyDifference: costB.monthly - costA.monthly, annualDifference: costB.annual - costA.annual, fiveYearNet: (b.price - a.price) + (costB.fiveYear - costA.fiveYear) };
}
