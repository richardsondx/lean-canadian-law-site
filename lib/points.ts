export const awards = [100, 25, 1] as const;
export function score(blocks: number, checks: number, rules: number) {
  return blocks * awards[0] + checks * awards[1] + rules * awards[2];
}
