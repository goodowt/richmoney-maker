import { MINIMUM_WAGE_2026 } from "./rates";
import { calculateWeeklyHolidayHours } from "./weekly-holiday-pay";
import { calculateFreelanceTax } from "./freelance-tax";
import { calculateSalary } from "./salary";

/** 1년 평균 주 수 ÷ 12 ≈ 4.345 (최저임금·주휴수당 계산기와 같은 값) */
const WEEKS_PER_MONTH = 365 / 7 / 12;

/** 법정 근로시간(근로기준법 제50조): 1일 8시간, 1주 40시간 */
const LEGAL_DAILY_HOURS = 8;
const LEGAL_WEEKLY_HOURS = 40;

/**
 * 가산율(근로기준법 제56조): 연장·야간·휴일(8시간 이내)은 통상임금의 50%,
 * 휴일 8시간 초과분은 100%를 더 줍니다. 상시 4명 이하 사업장은 같은 법 시행령
 * 별표1에 제56조가 없어 가산이 적용되지 않습니다(일한 시간만큼의 시급은 그대로 지급).
 */
const PREMIUM_RATE = 0.5;

export type HourlyWageDeduction = "none" | "freelance" | "insurance";

export type HourlyWageCalculatorInput = {
  /** 시급(원) */
  hourlyWage: number;
  /** 하루에 일하기로 정한 시간(8시간을 넘으면 넘는 부분은 연장근로로 자동 계산) */
  dailyWorkHours: number;
  /** 주 근무일수 */
  weeklyWorkDays: number;
  /** 매주 결근 없이 개근하는지(주휴수당 조건) */
  isFullAttendance: boolean;
  /** 정해진 시간 외에 한 주에 더 일한 시간(연장근로) */
  extraOvertimeHoursPerWeek: number;
  /** 한 주에 밤 10시~아침 6시 사이에 일한 시간(위 근무시간에 포함된 시간) */
  nightHoursPerWeek: number;
  /** 한 달에 휴일(쉬는 날)에 나와서 일한 날 수 */
  holidayWorkDaysPerMonth: number;
  /** 휴일에 일한 날 하루 근무시간 */
  holidayWorkHoursPerDay: number;
  /** 상시 근로자 5명 이상 사업장인지(가산수당 적용 여부) */
  isFivePlusWorkplace: boolean;
  /** 공제 방식: 세전 그대로 / 3.3% 원천징수 / 4대보험+소득세 */
  deduction: HourlyWageDeduction;
};

export type HourlyWageWeekly = {
  /** 소정근로시간(법정 8시간·40시간 이내로 정해진 시간) */
  regularHours: number;
  /** 하루 8시간·주 40시간을 넘겨서 자동으로 연장근로가 된 시간 */
  autoOvertimeHours: number;
  /** 연장근로시간 합계(자동 + 직접 입력) */
  overtimeHours: number;
  /** 야간근로시간(전체 근무시간을 넘지 않도록 맞춘 값) */
  nightHours: number;
  /** 주휴시간 */
  holidayAllowanceHours: number;
  basePay: number;
  holidayAllowancePay: number;
  overtimePay: number;
  nightPremiumPay: number;
};

export type HourlyWageCalculatorResult = {
  input: HourlyWageCalculatorInput;
  weekly: HourlyWageWeekly;
  monthly: {
    /** 월 환산 유급시간(소정근로 + 주휴). 주 40시간이면 209시간 */
    paidHours: number;
    basePay: number;
    holidayAllowancePay: number;
    overtimePay: number;
    nightPremiumPay: number;
    holidayWorkPay: number;
    gross: number;
    deduction: number;
    net: number;
    /** 실제로 일한 시간(주휴시간 제외, 야간은 이미 포함돼 있어 따로 더하지 않음) */
    workedHours: number;
  };
  annual: { gross: number; net: number };
  /** 실제로 일한 1시간당 세전 금액(주휴·가산수당 포함) */
  effectiveHourlyGross: number;
  /** 실제로 일한 1시간당 세후 금액 */
  effectiveHourlyNet: number;
  minimumHourlyWage: number;
  isBelowMinimumWage: boolean;
  premiumRate: number;
};

function nonNegative(value: number, max = Infinity) {
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
}

/**
 * 시급과 근무 형태(연장·야간·휴일근로 포함)로 주급·월급·연봉과 세후 실수령액을 계산합니다.
 *
 * - 하루 8시간·주 40시간까지가 소정근로시간이고, 넘는 시간은 연장근로로 자동 분리합니다.
 * - 주휴수당: 소정근로 주 15시간 이상 + 개근이면 (주 소정근로시간 ÷ 40) × 8시간(최대 8시간).
 *   5인 미만 사업장은 법정 근로시간(제50조)이 적용되지 않아 정해진 근무시간 전체를 기준으로 봅니다.
 * - 연장근로: 시급 × 1.5배(5인 미만은 1배).
 * - 야간근로: 이미 시급을 받는 시간에 50%만 더합니다(연장과 겹치면 1.5 + 0.5 = 2배).
 * - 휴일근로: 하루 8시간까지 1.5배, 8시간 넘는 부분은 2배(5인 미만은 1배).
 * - 월 환산: 주 단위 금액 × 4.345주. 소정근로+주휴는 최저임금 계산기와 같게
 *   "월 유급시간(반올림) × 시급"으로 구해, 주 40시간이면 209시간이 됩니다.
 * - 공제: 3.3%는 프리랜서 계산기, 4대보험+소득세는 연봉 계산기(본인 1명, 비과세 0원)와 같은 로직.
 */
export function calculateHourlyWage(input: HourlyWageCalculatorInput): HourlyWageCalculatorResult {
  const wage = nonNegative(input.hourlyWage);
  const daily = nonNegative(input.dailyWorkHours, 24);
  const days = Math.round(nonNegative(input.weeklyWorkDays, 7));
  const premiumRate = input.isFivePlusWorkplace ? PREMIUM_RATE : 0;

  // 1) 소정근로와 자동 연장근로 나누기
  const regularDaily = Math.min(daily, LEGAL_DAILY_HOURS);
  const dailyExcess = (daily - regularDaily) * days;
  const regularHours = Math.min(regularDaily * days, LEGAL_WEEKLY_HOURS);
  const weeklyExcess = regularDaily * days - regularHours;
  const autoOvertimeHours = dailyExcess + weeklyExcess;
  const overtimeHours = autoOvertimeHours + nonNegative(input.extraOvertimeHoursPerWeek, 168);

  // 2) 주휴시간
  const holidayBasisHours = input.isFivePlusWorkplace ? regularHours : daily * days;
  const holidayAllowanceHours = input.isFullAttendance
    ? calculateWeeklyHolidayHours(holidayBasisHours)
    : 0;

  // 3) 야간근로는 실제 일한 시간을 넘을 수 없음
  const nightHours = nonNegative(input.nightHoursPerWeek, regularHours + overtimeHours);

  const weekly: HourlyWageWeekly = {
    regularHours,
    autoOvertimeHours,
    overtimeHours,
    nightHours,
    holidayAllowanceHours,
    basePay: regularHours * wage,
    holidayAllowancePay: holidayAllowanceHours * wage,
    overtimePay: overtimeHours * wage * (1 + premiumRate),
    nightPremiumPay: nightHours * wage * premiumRate,
  };

  // 4) 월 환산
  const paidHours = Math.round((regularHours + holidayAllowanceHours) * WEEKS_PER_MONTH);
  const regularAndHolidayPay = paidHours * wage;
  const holidayAllowancePay = Math.round(weekly.holidayAllowancePay * WEEKS_PER_MONTH);
  const basePay = regularAndHolidayPay - holidayAllowancePay;
  const overtimePay = Math.round(weekly.overtimePay * WEEKS_PER_MONTH);
  const nightPremiumPay = Math.round(weekly.nightPremiumPay * WEEKS_PER_MONTH);

  const holidayDays = Math.round(nonNegative(input.holidayWorkDaysPerMonth, 31));
  const holidayHoursPerDay = nonNegative(input.holidayWorkHoursPerDay, 24);
  const holidayWithin8 = Math.min(holidayHoursPerDay, LEGAL_DAILY_HOURS);
  const holidayOver8 = holidayHoursPerDay - holidayWithin8;
  const holidayWorkPay = Math.round(
    holidayDays *
      wage *
      (holidayWithin8 * (1 + premiumRate) + holidayOver8 * (1 + premiumRate * 2))
  );

  const gross = basePay + holidayAllowancePay + overtimePay + nightPremiumPay + holidayWorkPay;

  let deduction = 0;
  if (gross > 0 && input.deduction === "freelance") {
    deduction = calculateFreelanceTax({ amount: gross, mode: "gross" }).totalWithholding;
  } else if (gross > 0 && input.deduction === "insurance") {
    deduction = calculateSalary({
      annualSalary: gross * 12,
      monthlyNonTaxable: 0,
      dependents: 1,
      childrenUnder20: 0,
    }).monthlyDeductionTotal;
  }
  const net = gross - deduction;

  const workedHours =
    (regularHours + overtimeHours) * WEEKS_PER_MONTH + holidayDays * holidayHoursPerDay;

  // 실제 시급은 209시간 반올림의 영향을 받지 않도록 주 단위 금액으로 계산합니다
  // (주 40시간이면 시급 × 48 ÷ 40 = 시급 × 1.2).
  const exactMonthlyGross =
    (weekly.basePay + weekly.holidayAllowancePay + weekly.overtimePay + weekly.nightPremiumPay) *
      WEEKS_PER_MONTH +
    holidayWorkPay;
  const effectiveHourlyGross = workedHours > 0 ? exactMonthlyGross / workedHours : 0;
  const effectiveHourlyNet = gross > 0 ? (effectiveHourlyGross * net) / gross : 0;

  const minimumHourlyWage = MINIMUM_WAGE_2026.hourlyWage;

  return {
    input,
    weekly,
    monthly: {
      paidHours,
      basePay,
      holidayAllowancePay,
      overtimePay,
      nightPremiumPay,
      holidayWorkPay,
      gross,
      deduction,
      net,
      workedHours,
    },
    annual: { gross: gross * 12, net: net * 12 },
    effectiveHourlyGross: Math.round(effectiveHourlyGross),
    effectiveHourlyNet: Math.round(effectiveHourlyNet),
    minimumHourlyWage,
    isBelowMinimumWage: wage < minimumHourlyWage,
    premiumRate,
  };
}
