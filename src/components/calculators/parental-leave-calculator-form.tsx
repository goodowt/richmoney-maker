"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  calculateParentalLeave,
  MAX_LEAVE_MONTHS,
  type ParentalLeaveType,
} from "@/lib/calculators/parental-leave";
import { formatWon } from "@/lib/format";

const TYPE_OPTIONS: { value: ParentalLeaveType; label: string; hint: string }[] = [
  { value: "general", label: "일반", hint: "혼자 육아휴직을 쓰는 경우" },
  {
    value: "sixPlusSix",
    label: "6+6 부모 함께",
    hint: "생후 18개월 안에 엄마·아빠가 모두 육아휴직을 쓰는 경우(시기가 달라도 돼요)",
  },
  { value: "singleParent", label: "한부모", hint: "한부모가족지원법상 한부모인 경우" },
];

function NumberField({
  label,
  hint,
  value,
  onChange,
  step = 1,
  max,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-base outline-none focus:border-primary"
          value={Number.isFinite(value) ? value : 0}
          min={0}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix && <span className="shrink-0 text-sm text-foreground/55">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </label>
  );
}

const manwon = (value: number) => `${(value / 10_000).toLocaleString("ko-KR")}만원`;

export function ParentalLeaveCalculatorForm() {
  const [wage, setWage] = useState(3_000_000);
  const [leaveMonths, setLeaveMonths] = useState(12);
  const [type, setType] = useState<ParentalLeaveType>("general");
  const [spouseLeaveMonths, setSpouseLeaveMonths] = useState(6);
  const [spouseWage, setSpouseWage] = useState(4_000_000);

  const result = useMemo(
    () =>
      calculateParentalLeave({
        monthlyOrdinaryWage: wage,
        leaveMonths,
        type,
        spouseLeaveMonths,
      }),
    [wage, leaveMonths, type, spouseLeaveMonths]
  );

  const spouseResult = useMemo(
    () =>
      type === "sixPlusSix"
        ? calculateParentalLeave({
            monthlyOrdinaryWage: spouseWage,
            leaveMonths: spouseLeaveMonths,
            type,
            spouseLeaveMonths: leaveMonths,
          })
        : null,
    [type, spouseWage, spouseLeaveMonths, leaveMonths]
  );

  const sixPlusSixBonus = result.total - result.generalTotal;
  const activeType = TYPE_OPTIONS.find((o) => o.value === type)!;
  const monthsOverYear = leaveMonths > 12;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
        <NumberField
          label="월 통상임금"
          hint="육아휴직 시작 전 매달 고정으로 받는 급여(기본급 + 고정 수당). 성과급·연장수당은 빼요."
          value={wage}
          onChange={setWage}
          step={100_000}
          suffix="원"
        />
        <NumberField
          label="육아휴직 기간"
          hint="기본 최대 1년. 엄마·아빠가 각각 3개월 이상 쓰면 1년 6개월까지 가능해요."
          value={leaveMonths}
          onChange={(v) => setLeaveMonths(Math.round(v))}
          max={MAX_LEAVE_MONTHS}
          suffix="개월"
        />

        <div>
          <span className="text-sm font-medium">육아휴직 유형</span>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={type === option.value}
                onClick={() => setType(option.value)}
                className={`rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
                  type === option.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-primary-soft/40 text-foreground/70 hover:bg-primary-soft"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">{activeType.hint}</p>
        </div>

        {type === "sixPlusSix" && (
          <div className="space-y-4 rounded-lg bg-primary-soft/40 p-3">
            <NumberField
              label="배우자 육아휴직 기간"
              hint="두 사람이 공통으로 쓴 기간(최대 6개월)만큼 특례가 적용돼요."
              value={spouseLeaveMonths}
              onChange={(v) => setSpouseLeaveMonths(Math.round(v))}
              max={MAX_LEAVE_MONTHS}
              suffix="개월"
            />
            <NumberField
              label="배우자 월 통상임금"
              hint="부부가 받는 금액을 합쳐서 보여 드려요."
              value={spouseWage}
              onChange={setSpouseWage}
              step={100_000}
              suffix="원"
            />
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-foreground/55">육아휴직 급여 총액 ({leaveMonths}개월)</p>
        <p className="text-3xl font-bold sm:text-4xl">{formatWon(result.total)}</p>
        <p className="mt-1 text-sm text-foreground/60">
          한 달 평균 {formatWon(result.averageMonthly)} · 세금 없이 그대로 받아요
        </p>

        {type === "sixPlusSix" && spouseResult && (
          <div className="mt-4 rounded-xl bg-primary-soft/50 px-4 py-3 text-sm">
            <p className="font-medium">👨‍👩‍👧 부부 합산 {formatWon(result.total + spouseResult.total)}</p>
            <p className="mt-1 text-foreground/75">
              나 {formatWon(result.total)} + 배우자 {formatWon(spouseResult.total)}
            </p>
            {result.sixPlusSixMonths > 0 ? (
              <p className="mt-1 text-foreground/75">
                6+6 특례로 나 혼자만 일반 육아휴직보다{" "}
                <strong className="text-foreground">{formatWon(sixPlusSixBonus)}</strong> 더 받아요
                (특례 {result.sixPlusSixMonths}개월).
              </p>
            ) : (
              <p className="mt-1 text-foreground/75">
                배우자 기간이 0개월이면 6+6 특례가 적용되지 않아요.
              </p>
            )}
          </div>
        )}

        {monthsOverYear && (
          <div className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300">
            1년을 넘는 육아휴직은 엄마·아빠가 같은 자녀로 각각 3개월 이상 육아휴직을 썼을 때만
            가능해요.
          </div>
        )}

        <div className="mt-4 overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium">개월</th>
                <th className="px-3 py-2 text-left font-medium">기준</th>
                <th className="px-3 py-2 text-right font-medium">받는 돈</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.months.map((m) => (
                <tr key={m.month}>
                  <td className="whitespace-nowrap px-3 py-1.5 tabular-nums">{m.month}개월째</td>
                  <td className="px-2 py-1.5 text-xs text-foreground/60">
                    {m.rule === "sixPlusSix" && <span className="mr-1 font-medium text-primary">6+6</span>}
                    {Math.round(m.rate * 100)}%
                    {m.limitedBy === "cap" && ` · 상한 ${manwon(m.cap)}`}
                    {m.limitedBy === "floor" && " · 하한 70만원"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-1.5 text-right font-medium tabular-nums">
                    {formatWon(m.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          고용보험법 시행령 제95조·제95조의3(2026년 9월 시행본) 기준이에요. 매달 1개월을 다 채워
          쉰다고 보고 계산했고, 한 달을 다 못 채운 달은 쉰 날짜만큼 나눠서 줘요. 휴직 중 회사에서
          돈을 받으면 급여가 줄어들 수 있어요.
        </p>

        <Link
          href="/calculators/salary"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          휴직 전 월급 실수령액과 비교해보기 →
        </Link>
      </div>
    </div>
  );
}
