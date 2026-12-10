"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { calculateSalary } from "@/lib/calculators/salary";
import { formatWon } from "@/lib/format";
import { SalaryRankCard } from "./salary-rank";

const MAN = 10_000;

function NumberField({
  label,
  hint,
  value,
  onChange,
  min = 0,
  step = 1,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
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
          min={min}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix && <span className="text-sm text-foreground/55">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </label>
  );
}

function ResultRow({
  label,
  value,
  emphasis,
  negative,
}: {
  label: string;
  value: number;
  emphasis?: boolean;
  negative?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between py-1.5">
      <span className={emphasis ? "font-semibold" : "text-foreground/75"}>
        {label}
      </span>
      <span className={emphasis ? "text-lg font-bold" : "tabular-nums"}>
        {negative && value > 0 ? "-" : ""}
        {formatWon(value)}
      </span>
    </div>
  );
}

export function SalaryCalculatorForm({
  initialAnnualSalaryMan = 4000,
}: {
  /** 금액별 페이지에서 해당 연봉을 미리 채워 넣을 때 사용(만원 단위) */
  initialAnnualSalaryMan?: number;
}) {
  const [annualSalaryMan, setAnnualSalaryMan] = useState(initialAnnualSalaryMan);
  const [nonTaxableMan, setNonTaxableMan] = useState(20);
  const [dependents, setDependents] = useState(1);
  const [childrenUnder20, setChildrenUnder20] = useState(0);

  const result = useMemo(
    () =>
      calculateSalary({
        annualSalary: Math.max(annualSalaryMan, 0) * MAN,
        monthlyNonTaxable: Math.max(nonTaxableMan, 0) * MAN,
        dependents: Math.max(dependents, 1),
        childrenUnder20: Math.max(childrenUnder20, 0),
      }),
    [annualSalaryMan, nonTaxableMan, dependents, childrenUnder20]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
        <NumberField
          label="연봉(세전)"
          value={annualSalaryMan}
          onChange={setAnnualSalaryMan}
          min={0}
          step={100}
          suffix="만원"
        />
        <NumberField
          label="비과세액(식대 등, 월)"
          hint="식대 비과세 한도는 월 20만원입니다."
          value={nonTaxableMan}
          onChange={setNonTaxableMan}
          min={0}
          step={5}
          suffix="만원"
        />
        <NumberField
          label="부양가족 수(본인 포함)"
          value={dependents}
          onChange={(v) => setDependents(Math.round(v))}
          min={1}
          step={1}
          suffix="명"
        />
        <NumberField
          label="8세 이상 20세 이하 자녀 수"
          hint="7세 이하 자녀는 부양가족 수에만 포함해요."
          value={childrenUnder20}
          onChange={(v) => setChildrenUnder20(Math.round(v))}
          min={0}
          step={1}
          suffix="명"
        />
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-foreground/55">월 실수령액</p>
            <p className="text-2xl font-bold sm:text-3xl">
              {formatWon(result.monthlyNetSalary)}
            </p>
          </div>
          <div>
            <p className="text-sm text-foreground/55">연 실수령액</p>
            <p className="text-2xl font-bold sm:text-3xl">
              {formatWon(result.annualNetSalary)}
            </p>
          </div>
        </div>

        {annualSalaryMan > 0 && (
          <div className="mb-4">
            <SalaryRankCard
              annualTaxableSalary={result.monthlyTaxableSalary * 12}
              subject={`연봉 ${Math.max(annualSalaryMan, 0).toLocaleString("ko-KR")}만원`}
              compact
            />
          </div>
        )}

        <details className="group" open>
          <summary className="cursor-pointer select-none list-none rounded-lg bg-primary-soft/50 px-3 py-2 text-sm font-medium">
            공제 내역 펼쳐보기
          </summary>
          <div className="divide-y divide-border px-1 pt-2">
            <ResultRow label="세전 월급" value={result.monthlyGrossSalary} emphasis />
            <ResultRow label="국민연금" value={result.insurance.nationalPension} negative />
            <ResultRow label="건강보험" value={result.insurance.healthInsurance} negative />
            <ResultRow label="장기요양보험" value={result.insurance.longTermCare} negative />
            <ResultRow label="고용보험" value={result.insurance.employmentInsurance} negative />
            <ResultRow label="소득세" value={result.tax.monthlyIncomeTax} negative />
            <ResultRow label="지방소득세" value={result.tax.monthlyLocalIncomeTax} negative />
            <ResultRow label="공제 합계" value={result.monthlyDeductionTotal} negative />
            <ResultRow label="월 실수령액" value={result.monthlyNetSalary} emphasis />
          </div>
        </details>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          이 계산기는 2026년 4대보험 요율과 국세청 근로소득 간이세액표(2026년 2월
          개정)를 기준으로 계산합니다. 상여금이 있는 달이거나 원천징수 비율을 따로
          선택한 경우에는 실제 급여명세서와 다를 수 있습니다.
        </p>

        <Link
          href="/calculators/severance"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          이 연봉이면 퇴직금은 얼마일까요? →
        </Link>
      </div>
    </div>
  );
}
