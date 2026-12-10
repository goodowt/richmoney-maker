import type { SalaryCalculatorInput, SalaryCalculatorResult } from "./salary";
import type { FaqItem } from "./faq";
import { MINIMUM_WAGE_2026 } from "./rates";
import {
  SALARY_AMOUNTS_MAN,
  buildRankFaq,
  calculateStandardSalary,
  formatManLabel,
  range,
  salaryAmountPath,
} from "./salary-amounts";
import { formatWon } from "../format";

/**
 * 월급별 실수령액 페이지(/calculators/salary/monthly/[amount])를 만드는 세전 월급 목록(만원 단위).
 * 이 목록이 곧 정적 생성 대상·사이트맵·월급 실수령액 표의 행이 됩니다.
 *
 * 800만원(연봉 9,600만원)까지만 넣어, 연봉 금액별 페이지처럼 1억원을 넘지 않게 맞췄습니다.
 */
export const MONTHLY_SALARY_AMOUNTS_MAN: number[] = range(200, 800, 10);

/** 홈·월급별 페이지에서 바로가기로 노출하는 대표 월급(만원 단위). */
export const POPULAR_MONTHLY_SALARY_AMOUNTS_MAN: number[] = [200, 250, 300, 350, 400, 500, 600];

export const MONTHLY_SALARY_TABLE_PATH = "/calculators/salary/monthly";

export function monthlySalaryAmountPath(man: number): string {
  return `${MONTHLY_SALARY_TABLE_PATH}/${man}`;
}

/** URL의 [amount] 값이 목록에 있는 월급이면 만원 단위 숫자로, 아니면 null을 돌려줍니다. */
export function parseMonthlySalaryAmount(param: string): number | null {
  if (!/^\d+$/.test(param)) return null;
  const man = Number(param);
  return MONTHLY_SALARY_AMOUNTS_MAN.includes(man) ? man : null;
}

/** 월급(만원)을 12개월 치 연봉(만원)으로 바꿉니다. 300 → 3600 */
export function annualManFromMonthly(man: number): number {
  return man * 12;
}

/** 같은 금액의 연봉 금액별 페이지가 있으면 그 주소를, 없으면 null을 돌려줍니다. */
export function matchingAnnualSalaryPath(man: number): string | null {
  const annualMan = annualManFromMonthly(man);
  return SALARY_AMOUNTS_MAN.includes(annualMan) ? salaryAmountPath(annualMan) : null;
}

/**
 * 세전 월급(만원)을 기준 조건(비과세 식대 월 20만원·부양가족 1명·8~20세 자녀 0명)으로 계산합니다.
 * 월급 × 12를 연봉으로 넣어 연봉 금액별 페이지와 똑같은 계산식(calculateSalary)을 씁니다.
 */
export function calculateStandardMonthlySalary(
  man: number,
  overrides: Partial<Omit<SalaryCalculatorInput, "annualSalary">> = {}
): SalaryCalculatorResult {
  return calculateStandardSalary(annualManFromMonthly(man), overrides);
}

/** 목록에서 바로 앞뒤 월급을 count개씩 돌려줍니다(주변 월급 비교표용). */
export function neighborMonthlySalaryAmounts(
  man: number,
  count = 2
): { lower: number[]; higher: number[] } {
  const index = MONTHLY_SALARY_AMOUNTS_MAN.indexOf(man);
  if (index === -1) return { lower: [], higher: [] };
  return {
    lower: MONTHLY_SALARY_AMOUNTS_MAN.slice(Math.max(index - count, 0), index),
    higher: MONTHLY_SALARY_AMOUNTS_MAN.slice(index + 1, index + 1 + count),
  };
}

/** 주 40시간 전일제로 일할 때 2026년 최저임금으로 받는 월급(주휴 포함 209시간, 원). */
export const MINIMUM_MONTHLY_WAGE_2026 =
  MINIMUM_WAGE_2026.hourlyWage * MINIMUM_WAGE_2026.standardMonthlyHours;

export function buildMonthlySalaryFaq(man: number): FaqItem[] {
  const label = formatManLabel(man);
  const annualLabel = formatManLabel(annualManFromMonthly(man));
  const result = calculateStandardMonthlySalary(man);
  const noMealAllowance = calculateStandardMonthlySalary(man, { monthlyNonTaxable: 0 });
  const taxTotal = result.tax.monthlyIncomeTax + result.tax.monthlyLocalIncomeTax;

  return [
    {
      question: `월급 ${label}이면 세후 실수령액은 얼마인가요?`,
      answer: `2026년 기준 세전 월급 ${label}의 실수령액은 약 ${formatWon(result.monthlyNetSalary)}입니다. 4대보험료 ${formatWon(result.insurance.total)}과 소득세·지방소득세 ${formatWon(taxTotal)}, 합계 ${formatWon(result.monthlyDeductionTotal)}이 빠집니다. 월급 중 식대 20만원이 비과세이고 부양가족이 1명(본인)인 경우입니다.`,
    },
    {
      question: `월급 ${label}은 연봉으로 얼마인가요?`,
      answer: `매달 ${label}을 12개월 받으면 연봉은 ${annualLabel}입니다. 상여금이나 성과급이 따로 있다면 그만큼 연봉이 더 많아집니다. 1년 동안 실제로 손에 들어오는 돈은 약 ${formatWon(result.annualNetSalary)}입니다.`,
    },
    {
      question: `월급 ${label}에 식대가 따로 없으면 실수령액이 줄어드나요?`,
      answer: `네. 식대처럼 세금을 매기지 않는 돈(비과세액)이 없으면 월급 전체에 4대보험료와 세금이 붙습니다. 비과세 식대가 없을 때 실수령액은 약 ${formatWon(noMealAllowance.monthlyNetSalary)}으로, 식대 20만원이 비과세일 때보다 ${formatWon(result.monthlyNetSalary - noMealAllowance.monthlyNetSalary)} 적습니다.`,
    },
    {
      question: `월급 ${label}에서 4대보험료는 각각 얼마인가요?`,
      answer: `국민연금 ${formatWon(result.insurance.nationalPension)}, 건강보험 ${formatWon(result.insurance.healthInsurance)}, 장기요양보험 ${formatWon(result.insurance.longTermCare)}, 고용보험 ${formatWon(result.insurance.employmentInsurance)}으로 합계 ${formatWon(result.insurance.total)}입니다. 회사도 이와 비슷한 금액을 따로 내고, 실제 보험료는 회사가 신고한 보수월액을 기준으로 매겨져 조금 다를 수 있습니다.`,
    },
    buildRankFaq(`월급 ${label}`, result.monthlyTaxableSalary * 12),
  ];
}
