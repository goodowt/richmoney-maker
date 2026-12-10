import {
  SERVICE_YEAR_DEDUCTION_BRACKETS,
  CONVERTED_SALARY_DEDUCTION_BRACKETS,
  INCOME_TAX_CONSTANTS,
} from "./rates";
import { progressiveTax } from "./tax-utils";

export type SeveranceCalculatorInput = {
  /** 입사일 (YYYY-MM-DD) */
  startDate: string;
  /** 퇴사일 (YYYY-MM-DD) */
  endDate: string;
  /** 1일 평균임금(원) — 퇴직 전 3개월 임금총액 ÷ 3개월 총일수 */
  averageDailyWage: number;
};

export type SeveranceCalculatorResult = {
  input: SeveranceCalculatorInput;
  serviceDays: number;
  serviceYears: number;
  /** 세법상 근속연수(1년 미만 올림, 최소 1년) */
  serviceYearsForTax: number;
  severancePay: number;
  tax: {
    serviceYearDeduction: number;
    convertedSalary: number;
    convertedSalaryDeduction: number;
    taxBase: number;
    convertedCalculatedTax: number;
    calculatedTax: number;
    localIncomeTax: number;
    total: number;
  };
  netSeverancePay: number;
};

function daysBetween(start: string, end: string) {
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);
  const diff = endDate.getTime() - startDate.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

/**
 * 세법상 근속연수(소득세법 제48조제1항: 1년 미만의 기간은 1년으로 봄).
 * 재직일수 ÷ 365로 구하면 윤년(2월 29일)이 낀 만 10년이 10.003년이 되어 11년으로
 * 올림되는 문제가 있어, 달력 기준으로 "입사일로부터 만 몇 년"인지 센 뒤 남는 날이
 * 있으면 1년을 더합니다(최소 1년).
 */
export function serviceYearsForTax(start: string, end: string) {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  if (![sy, sm, sd, ey, em, ed].every(Number.isFinite)) return 1;

  let fullYears = ey - sy;
  if (em < sm || (em === sm && ed < sd)) fullYears -= 1;
  fullYears = Math.max(fullYears, 0);

  const anniversary = new Date(Date.UTC(sy + fullYears, sm - 1, sd));
  const endDate = new Date(Date.UTC(ey, em - 1, ed));
  const hasRemainder = endDate.getTime() > anniversary.getTime();

  return Math.max(fullYears + (hasRemainder ? 1 : 0), 1);
}

function serviceYearDeduction(years: number) {
  const bracket =
    SERVICE_YEAR_DEDUCTION_BRACKETS.find((b) => years <= b.upToYears) ??
    SERVICE_YEAR_DEDUCTION_BRACKETS[SERVICE_YEAR_DEDUCTION_BRACKETS.length - 1];
  return Math.max(bracket.calc(years), 0);
}

function convertedSalaryDeduction(amount: number) {
  const bracket =
    CONVERTED_SALARY_DEDUCTION_BRACKETS.find((b) => amount <= b.upTo) ??
    CONVERTED_SALARY_DEDUCTION_BRACKETS[CONVERTED_SALARY_DEDUCTION_BRACKETS.length - 1];
  return Math.max(bracket.calc(amount), 0);
}

/**
 * 퇴직금과 퇴직소득세(현행 "환산급여" 방식, 2020년 이후 규정)를 계산합니다.
 *
 * 퇴직금 = 1일 평균임금 × 30일 × (재직일수 ÷ 365)
 * 퇴직소득세는 근속연수가 길수록, 퇴직금이 근속연수 대비 적을수록 세부담이
 * 크게 줄어드는 구조입니다(장기근속 우대). 근속연수공제 → 환산급여 → 환산급여공제
 * → 과세표준 → (근로소득세와 동일한 8단계 누진세율표 적용) → 근속연수만큼 재환산
 * 순서로 계산합니다.
 */
export function calculateSeverance(input: SeveranceCalculatorInput): SeveranceCalculatorResult {
  const serviceDays = Math.max(daysBetween(input.startDate, input.endDate), 0);
  const serviceYears = serviceDays / 365;
  const taxYears = serviceYearsForTax(input.startDate, input.endDate);

  const severancePay = input.averageDailyWage * 30 * serviceYears;

  const yearDeduction = serviceYearDeduction(taxYears);
  const convertedSalary = Math.max(
    ((severancePay - yearDeduction) * 12) / taxYears,
    0
  );
  const salaryDeduction = convertedSalaryDeduction(convertedSalary);
  const taxBase = Math.max(convertedSalary - salaryDeduction, 0);

  const convertedCalculatedTax = progressiveTax(taxBase);
  const calculatedTax = (convertedCalculatedTax * taxYears) / 12;
  const localIncomeTax = calculatedTax * INCOME_TAX_CONSTANTS.localTaxRate;
  const totalTax = calculatedTax + localIncomeTax;

  return {
    input,
    serviceDays,
    serviceYears,
    serviceYearsForTax: taxYears,
    severancePay,
    tax: {
      serviceYearDeduction: yearDeduction,
      convertedSalary,
      convertedSalaryDeduction: salaryDeduction,
      taxBase,
      convertedCalculatedTax,
      calculatedTax,
      localIncomeTax,
      total: totalTax,
    },
    netSeverancePay: severancePay - totalTax,
  };
}
