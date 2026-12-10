"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  calculateHourlyWage,
  type HourlyWageDeduction,
} from "@/lib/calculators/hourly-wage";
import { formatWon } from "@/lib/format";

function NumberField({
  label,
  hint,
  value,
  onChange,
  step = 1,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-base outline-none focus:border-primary"
          value={Number.isFinite(value) ? value : 0}
          min={0}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix && <span className="shrink-0 text-sm text-foreground/55">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </label>
  );
}

function Choice<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <span className="text-sm font-medium">{label}</span>
      <div
        className="mt-1.5 grid gap-2"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
              value === option.value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-primary-soft/40 text-foreground/70 hover:bg-primary-soft"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-foreground/75">
        {label}
        {sub && <span className="ml-1 text-xs text-muted">{sub}</span>}
      </span>
      <span className="shrink-0 tabular-nums">{value}</span>
    </div>
  );
}

const hoursText = (hours: number) =>
  `${Math.round(hours * 10) / 10}시간`;

export function HourlyWageCalculatorForm() {
  const [hourlyWage, setHourlyWage] = useState(10_320);
  const [dailyWorkHours, setDailyWorkHours] = useState(8);
  const [weeklyWorkDays, setWeeklyWorkDays] = useState(5);
  const [isFullAttendance, setIsFullAttendance] = useState(true);
  const [showExtra, setShowExtra] = useState(false);
  const [extraOvertime, setExtraOvertime] = useState(0);
  const [nightHours, setNightHours] = useState(0);
  const [holidayDays, setHolidayDays] = useState(0);
  const [holidayHours, setHolidayHours] = useState(8);
  const [isFivePlus, setIsFivePlus] = useState(true);
  const [deduction, setDeduction] = useState<HourlyWageDeduction>("none");

  const result = useMemo(
    () =>
      calculateHourlyWage({
        hourlyWage,
        dailyWorkHours,
        weeklyWorkDays,
        isFullAttendance,
        extraOvertimeHoursPerWeek: showExtra ? extraOvertime : 0,
        nightHoursPerWeek: showExtra ? nightHours : 0,
        holidayWorkDaysPerMonth: showExtra ? holidayDays : 0,
        holidayWorkHoursPerDay: holidayHours,
        isFivePlusWorkplace: isFivePlus,
        deduction,
      }),
    [
      hourlyWage,
      dailyWorkHours,
      weeklyWorkDays,
      isFullAttendance,
      showExtra,
      extraOvertime,
      nightHours,
      holidayDays,
      holidayHours,
      isFivePlus,
      deduction,
    ]
  );

  const { weekly, monthly } = result;
  const premiumPercent = Math.round(result.premiumRate * 100);
  const deductionLabel =
    deduction === "freelance" ? "3.3% 원천징수" : deduction === "insurance" ? "4대보험·소득세" : "";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
        <NumberField
          label="시급"
          hint="2026년 최저시급은 10,320원이에요."
          value={hourlyWage}
          onChange={setHourlyWage}
          step={10}
          suffix="원"
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="하루 근무시간"
            hint="휴게시간은 빼고 입력"
            value={dailyWorkHours}
            onChange={setDailyWorkHours}
            step={0.5}
            suffix="시간"
          />
          <NumberField
            label="주 근무일수"
            value={weeklyWorkDays}
            onChange={(v) => setWeeklyWorkDays(Math.round(v))}
            suffix="일"
          />
        </div>

        <label className="flex items-start gap-2.5 rounded-lg bg-primary-soft/50 px-3 py-2.5">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-foreground"
            checked={isFullAttendance}
            onChange={(e) => setIsFullAttendance(e.target.checked)}
          />
          <span className="text-sm">
            <span className="font-medium">매주 결근 없이 나가요(개근)</span>
            <span className="mt-0.5 block text-xs text-foreground/55">
              주 15시간 이상 + 개근이면 주휴수당이 붙어요.
            </span>
          </span>
        </label>

        <Choice
          label="사업장 규모"
          value={isFivePlus}
          onChange={setIsFivePlus}
          options={[
            { value: true, label: "직원 5명 이상" },
            { value: false, label: "5명 미만" },
          ]}
        />

        <Choice
          label="월급에서 떼는 돈"
          value={deduction}
          onChange={setDeduction}
          options={[
            { value: "none", label: "세전" },
            { value: "freelance", label: "3.3%" },
            { value: "insurance", label: "4대보험" },
          ]}
        />

        <div className="rounded-lg border border-border">
          <button
            type="button"
            aria-expanded={showExtra}
            onClick={() => setShowExtra((v) => !v)}
            className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium"
          >
            <span>
              야간·연장·휴일근로 추가하기
              <span className="mt-0.5 block text-xs font-normal text-foreground/55">
                밤 10시 이후, 정해진 시간보다 더, 쉬는 날에 일했다면
              </span>
            </span>
            <span aria-hidden className="text-foreground/50">
              {showExtra ? "▲" : "▼"}
            </span>
          </button>
          {showExtra && (
            <div className="space-y-4 border-t border-border px-3 py-4">
              <NumberField
                label="연장근로 (1주에 더 일한 시간)"
                hint="정해진 근무시간 외에 더 일한 시간. 하루 8시간·주 40시간을 넘는 부분은 위 입력값에서 자동으로 계산돼요."
                value={extraOvertime}
                onChange={setExtraOvertime}
                step={0.5}
                suffix="시간/주"
              />
              <NumberField
                label="야간근로 (밤 10시~아침 6시)"
                hint="위 근무시간 중 밤 10시~아침 6시에 일한 시간을 1주 기준으로 입력"
                value={nightHours}
                onChange={setNightHours}
                step={0.5}
                suffix="시간/주"
              />
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label="휴일근로 일수"
                  hint="한 달 기준"
                  value={holidayDays}
                  onChange={(v) => setHolidayDays(Math.round(v))}
                  suffix="일/월"
                />
                <NumberField
                  label="휴일 하루 근무"
                  value={holidayHours}
                  onChange={setHolidayHours}
                  step={0.5}
                  suffix="시간"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-foreground/55">
          {deduction === "none" ? "월급(세전)" : `월 실수령액 (${deductionLabel} 뺀 금액)`}
        </p>
        <p className="text-3xl font-bold sm:text-4xl">{formatWon(monthly.net)}</p>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-foreground/55">주급(세전)</p>
            <p className="font-semibold tabular-nums">
              {formatWon(
                weekly.basePay + weekly.holidayAllowancePay + weekly.overtimePay + weekly.nightPremiumPay
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-foreground/55">월급(세전)</p>
            <p className="font-semibold tabular-nums">{formatWon(monthly.gross)}</p>
          </div>
          <div>
            <p className="text-xs text-foreground/55">
              {deduction === "none" ? "연봉 환산" : "연 실수령액"}
            </p>
            <p className="font-semibold tabular-nums">{formatWon(result.annual.net)}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-primary-soft/50 px-4 py-3">
          <p className="text-sm font-medium">💡 실제로 1시간 일하면 받는 돈</p>
          <p className="mt-1 text-sm text-foreground/75">
            주휴·가산수당을 합치면 시급 {formatWon(hourlyWage)}이 아니라{" "}
            <strong className="text-foreground">{formatWon(result.effectiveHourlyGross)}</strong>
            {deduction !== "none" && (
              <>
                , 공제 후엔 <strong className="text-foreground">{formatWon(result.effectiveHourlyNet)}</strong>
              </>
            )}
            이에요.
          </p>
        </div>

        {result.isBelowMinimumWage ? (
          <div className="mt-4 rounded-lg bg-red-500/10 px-3 py-2.5 text-sm text-red-700 dark:text-red-400">
            ⚠️ 입력한 시급이 2026년 최저시급({formatWon(result.minimumHourlyWage)})보다 낮아요.
            최저임금법 위반일 수 있어요.
          </div>
        ) : null}
        {!isFivePlus && showExtra && (
          <div className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300">
            5명 미만 사업장은 연장·야간·휴일 가산수당(50%)이 법적 의무가 아니라서, 일한
            시간만큼의 시급만 계산했어요.
          </div>
        )}

        <details className="group mt-4" open>
          <summary className="cursor-pointer select-none list-none rounded-lg bg-primary-soft/50 px-3 py-2 text-sm font-medium">
            월급 계산 내역 펼쳐보기
          </summary>
          <div className="divide-y divide-border px-1 pt-2 text-sm">
            <Row
              label="기본급"
              sub={`주 ${hoursText(weekly.regularHours)}`}
              value={formatWon(monthly.basePay)}
            />
            <Row
              label="주휴수당"
              sub={`주 ${hoursText(weekly.holidayAllowanceHours)}`}
              value={formatWon(monthly.holidayAllowancePay)}
            />
            {weekly.overtimeHours > 0 && (
              <Row
                label="연장근로수당"
                sub={`주 ${hoursText(weekly.overtimeHours)} × ${1 + result.premiumRate}배`}
                value={formatWon(monthly.overtimePay)}
              />
            )}
            {monthly.nightPremiumPay > 0 && (
              <Row
                label="야간근로 가산"
                sub={`주 ${hoursText(weekly.nightHours)} × ${premiumPercent}%`}
                value={formatWon(monthly.nightPremiumPay)}
              />
            )}
            {monthly.holidayWorkPay > 0 && (
              <Row label="휴일근로수당" sub={`월 ${holidayDays}일`} value={formatWon(monthly.holidayWorkPay)} />
            )}
            <div className="flex items-baseline justify-between py-1.5">
              <span className="font-semibold">월급(세전)</span>
              <span className="text-lg font-bold tabular-nums">{formatWon(monthly.gross)}</span>
            </div>
            {deduction !== "none" && (
              <>
                <Row label={`공제(${deductionLabel})`} value={`- ${formatWon(monthly.deduction)}`} />
                <div className="flex items-baseline justify-between py-1.5">
                  <span className="font-semibold">월 실수령액</span>
                  <span className="text-lg font-bold tabular-nums">{formatWon(monthly.net)}</span>
                </div>
              </>
            )}
          </div>
          {weekly.autoOvertimeHours > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              하루 8시간·주 40시간을 넘는 {hoursText(weekly.autoOvertimeHours)}(주)은 법정
              근로시간을 넘긴 연장근로로 자동 계산했어요.
            </p>
          )}
        </details>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          월 금액은 1주 금액에 평균 4.345주를 곱한 값이에요(주 40시간이면 월 209시간).
          4대보험 공제는 본인 1명·비과세 0원 기준이고, 실제 급여는 회사의 급여 계산
          방식에 따라 다를 수 있어요.
        </p>

        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/calculators/weekly-holiday-pay"
            className="inline-flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
          >
            주휴수당 조건 자세히 확인하기 →
          </Link>
          <Link
            href="/calculators/freelance-tax"
            className="inline-flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
          >
            3.3% 원천징수 자세히 계산하기 →
          </Link>
        </div>
      </div>
    </div>
  );
}
