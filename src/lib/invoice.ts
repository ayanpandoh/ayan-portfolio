// Illustrative pricing rules: 1,000 free units, then 2¢, then 1.5¢ past the breakpoint.
export function invoice(units: number, breakpoint: number) {
  return (
    (Math.max(0, Math.min(units, breakpoint) - 1000) * 4 +
      Math.max(0, units - breakpoint) * 3) /
    200
  );
}
export const spec = (units: number) => invoice(units, 50000);
export const impl = (units: number) => invoice(units, 30000);
