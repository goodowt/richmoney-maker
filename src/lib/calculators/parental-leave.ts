/**
 * 육아휴직 급여 계산 (고용보험법 제70조, 같은 법 시행령 제95조·제95조의3).
 *
 * 2026-12-11 국가법령정보센터 원문 확인([시행 2026. 9. 18.] 대통령령 제36588호):
 * - 제95조제1항(일반): 1~3개월 월 통상임금 100%(상한 250만원), 4~6개월 100%(상한 200만원),
 *   7개월째부터 80%(상한 160만원). 하한은 모두 70만원.
 * - 제95조의3제1항(6+6 부모육아휴직제): 자녀 출생 후 18개월이 될 때까지 부모가 모두 육아휴직을
 *   하면, 시작일부터 6개월까지 월 통상임금 100%. 상한은 1·2번째 달 250만원, 3번째 300만원,
 *   4번째 350만원, 5번째 400만원, 6번째 450만원(부모 각각). 7개월째부터는 80%(상한 160만원).
 * - 제95조의3제3항(한부모): 1~3개월 100%(상한 300만원), 4~6개월 100%(상한 200만원),
 *   7개월째부터 80%(상한 160만원).
 *
 * 6+6에서 부모의 휴직 기간이 다르면 "공통으로 사용한 기간"(최대 6개월)에만 특례 상한을
 * 적용하고, 나머지 달은 일반 육아휴직 급여(제95조) 기준으로 계산합니다(고용노동부 안내 방식).
 */

const MIN_MONTHLY = 700_000;
const SIX_PLUS_SIX_CAPS = [2_500_000, 2_500_000, 3_000_000, 3_500_000, 4_000_000, 4_500_000];
export const MAX_LEAVE_MONTHS = 18;

export type ParentalLeaveType = "general" | "sixPlusSix" | "singleParent";

export type ParentalLeaveInput = {
  /** 육아휴직 시작일 기준 월 통상임금(원) */
  monthlyOrdinaryWage: number;
  /** 육아휴직 기간(개월) */
  leaveMonths: number;
  type: ParentalLeaveType;
  /** 6+6일 때 배우자의 육아휴직 기간(개월) */
  spouseLeaveMonths: number;
};

export type ParentalLeaveRule = "general" | "sixPlusSix" | "singleParent";

export type ParentalLeaveMonth = {
  month: number;
  /** 통상임금 대비 지급률(1 = 100%) */
  rate: number;
  cap: number;
  amount: number;
  rule: ParentalLeaveRule;
  /** 상한액 또는 하한액에 걸렸는지 */
  limitedBy: "cap" | "floor" | null;
};

export type ParentalLeaveResult = {
  input: ParentalLeaveInput;
  months: ParentalLeaveMonth[];
  total: number;
  averageMonthly: number;
  /** 6+6 특례가 적용된 개월 수(부모 공통 사용 기간, 최대 6) */
  sixPlusSixMonths: number;
  /** 같은 조건을 일반 육아휴직으로 계산한 총액(비교용) */
  generalTotal: number;
};

function clampMonths(value: number) {
  return Number.isFinite(value) ? Math.min(Math.max(Math.round(value), 0), MAX_LEAVE_MONTHS) : 0;
}

function generalRule(month: number, singleParent: boolean) {
  if (month <= 3) return { rate: 1, cap: singleParent ? 3_000_000 : 2_500_000 };
  if (month <= 6) return { rate: 1, cap: 2_000_000 };
  return { rate: 0.8, cap: 1_600_000 };
}

function payFor(wage: number, rate: number, cap: number) {
  const raw = Math.floor(wage * rate);
  if (raw > cap) return { amount: cap, limitedBy: "cap" as const };
  if (raw < MIN_MONTHLY) return { amount: MIN_MONTHLY, limitedBy: "floor" as const };
  return { amount: raw, limitedBy: null };
}

export function calculateParentalLeave(input: ParentalLeaveInput): ParentalLeaveResult {
  const wage = Number.isFinite(input.monthlyOrdinaryWage) ? Math.max(input.monthlyOrdinaryWage, 0) : 0;
  const leaveMonths = clampMonths(input.leaveMonths);
  const sixPlusSixMonths =
    input.type === "sixPlusSix" ? Math.min(leaveMonths, clampMonths(input.spouseLeaveMonths), 6) : 0;
  const singleParent = input.type === "singleParent";

  const months: ParentalLeaveMonth[] = [];
  let generalTotal = 0;
  for (let month = 1; month <= leaveMonths; month++) {
    const general = generalRule(month, singleParent);
    generalTotal += payFor(wage, general.rate, general.cap).amount;

    let rule: ParentalLeaveRule = singleParent ? "singleParent" : "general";
    let { rate, cap } = general;
    if (month <= sixPlusSixMonths) {
      rule = "sixPlusSix";
      rate = 1;
      cap = SIX_PLUS_SIX_CAPS[month - 1];
    }
    const { amount, limitedBy } = payFor(wage, rate, cap);
    months.push({ month, rate, cap, amount, rule, limitedBy });
  }

  const total = months.reduce((sum, m) => sum + m.amount, 0);

  return {
    input,
    months,
    total,
    averageMonthly: leaveMonths > 0 ? Math.round(total / leaveMonths) : 0,
    sixPlusSixMonths,
    generalTotal,
  };
}
