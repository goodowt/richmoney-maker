"use client";

import { useMemo, useState } from "react";
import { calculateSalary } from "@/lib/calculators/salary";
import { estimateTopPercent, formatTopPercent } from "@/lib/calculators/salary-percentile";
import { formatManLabel } from "@/lib/calculators/salary-amounts";
import { formatWon } from "@/lib/format";

const MAN = 10_000;
const RAISE_PRESETS = [3, 5, 7, 10, 15];

/** 연봉 인상 전후의 월 실수령액 차이를 계산합니다(비과세 식대 월 20만원·본인 1명 기준). */
export function SalaryRaiseCalculator({
  initialAnnualSalaryMan,
  monthlyNonTaxable = 200_000,
  dependents = 1,
  childrenUnder20 = 0,
}: {
  initialAnnualSalaryMan: number;
  monthlyNonTaxable?: number;
  dependents?: number;
  childrenUnder20?: number;
}) {
  const [currentMan, setCurrentMan] = useState(initialAnnualSalaryMan);
  const [raisePercent, setRaisePercent] = useState(5);

  const { before, after, newMan } = useMemo(() => {
    const safeCurrent = Math.max(currentMan, 0);
    const safeRaise = Math.min(Math.max(raisePercent, -50), 300);
    const nextMan = Math.round(safeCurrent * (1 + safeRaise / 100));
    const common = { monthlyNonTaxable, dependents, childrenUnder20 };
    return {
      newMan: nextMan,
      before: calculateSalary({ annualSalary: safeCurrent * MAN, ...common }),
      after: calculateSalary({ annualSalary: nextMan * MAN, ...common }),
    };
  }, [currentMan, raisePercent, monthlyNonTaxable, dependents, childrenUnder20]);

  const monthlyDiff = after.monthlyNetSalary - before.monthlyNetSalary;
  const annualDiff = after.annualNetSalary - before.annualNetSalary;
  const grossDiff = (newMan - Math.max(currentMan, 0)) * MAN;
  const keptRatio = grossDiff > 0 ? annualDiff / grossDiff : null;
  const beforeRank = estimateTopPercent(before.monthlyTaxableSalary * 12);
  const afterRank = estimateTopPercent(after.monthlyTaxableSalary * 12);

  return (
    <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="space-y-5">
        <label className="block">
          <span className="text-sm font-medium">지금 연봉(세전)</span>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-base outline-none focus:border-primary"
              value={Number.isFinite(currentMan) ? currentMan : 0}
              min={0}
              step={100}
              onChange={(e) => setCurrentMan(Number(e.target.value))}
            />
            <span className="text-sm text-foreground/55">만원</span>
          </div>
        </label>
        <div>
          <label className="block">
            <span className="text-sm font-medium">인상률</span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="number"
                inputMode="decimal"
                className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-base outline-none focus:border-primary"
                value={Number.isFinite(raisePercent) ? raisePercent : 0}
                step={0.5}
                onChange={(e) => setRaisePercent(Number(e.target.value))}
              />
              <span className="text-sm text-foreground/55">%</span>
            </div>
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {RAISE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRaisePercent(preset)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                  raisePercent === preset
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary-soft/40 text-foreground/70 hover:bg-primary-soft"
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-foreground/70">
          오른 뒤 연봉: <strong className="tabular-nums">{formatManLabel(newMan)}</strong>
        </p>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-foreground/55">월 실수령액 증가</p>
            <p className="text-2xl font-bold text-primary-hover tabular-nums sm:text-3xl">
              {monthlyDiff >= 0 ? "+" : "-"}
              {formatWon(Math.abs(monthlyDiff))}
            </p>
          </div>
          <div>
            <p className="text-sm text-foreground/55">1년 실수령액 증가</p>
            <p className="text-2xl font-bold tabular-nums sm:text-3xl">
              {annualDiff >= 0 ? "+" : "-"}
              {formatWon(Math.abs(annualDiff))}
            </p>
          </div>
        </div>
        <dl className="mt-4 divide-y divide-border text-sm">
          <div className="flex justify-between py-2">
            <dt className="text-foreground/70">월 실수령액</dt>
            <dd className="tabular-nums">
              {formatWon(before.monthlyNetSalary)} → <strong>{formatWon(after.monthlyNetSalary)}</strong>
            </dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-foreground/70">월 공제(4대보험+세금)</dt>
            <dd className="tabular-nums">
              {formatWon(before.monthlyDeductionTotal)} → {formatWon(after.monthlyDeductionTotal)}
            </dd>
          </div>
          {keptRatio !== null && (
            <div className="flex justify-between py-2">
              <dt className="text-foreground/70">오른 연봉 중 손에 남는 비율</dt>
              <dd className="tabular-nums font-medium">{(keptRatio * 100).toFixed(1)}%</dd>
            </div>
          )}
          <div className="flex justify-between py-2">
            <dt className="text-foreground/70">근로자 중 순위</dt>
            <dd className="tabular-nums">
              {formatTopPercent(beforeRank)} → <strong>{formatTopPercent(afterRank)}</strong>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          비과세 식대 월 {formatWon(monthlyNonTaxable)}, 부양가족 {dependents}명 기준이에요. 연봉이 오르면
          4대보험료와 소득세도 함께 늘어서, 오른 금액이 전부 통장에 들어오지는 않아요.
        </p>
      </div>
    </div>
  );
}

/** 금액별 페이지·연봉 계산기에 붙이는 "연봉이 오르면?" 섹션 */
export function SalaryRaiseSection({
  initialAnnualSalaryMan,
  heading,
}: {
  initialAnnualSalaryMan: number;
  heading: string;
}) {
  return (
    <section aria-labelledby="raise-heading" id="raise">
      <h2 id="raise-heading" className="text-xl font-bold">
        {heading}
      </h2>
      <p className="mt-3 mb-4 text-sm leading-relaxed text-foreground/75">
        연봉 협상 전에 &ldquo;몇 % 오르면 월급이 얼마나 늘까?&rdquo;를 미리 계산해 보세요. 인상률을
        누르면 바로 바뀌어요.
      </p>
      <SalaryRaiseCalculator initialAnnualSalaryMan={initialAnnualSalaryMan} />
    </section>
  );
}
