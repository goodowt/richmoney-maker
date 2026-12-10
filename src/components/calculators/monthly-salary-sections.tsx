import Link from "next/link";
import type { ReactNode } from "react";
import { MINIMUM_WAGE_2026 } from "@/lib/calculators/rates";
import {
  MINIMUM_MONTHLY_WAGE_2026,
  MONTHLY_SALARY_TABLE_PATH,
  POPULAR_MONTHLY_SALARY_AMOUNTS_MAN,
  annualManFromMonthly,
  calculateStandardMonthlySalary,
  matchingAnnualSalaryPath,
  monthlySalaryAmountPath,
  neighborMonthlySalaryAmounts,
} from "@/lib/calculators/monthly-salary-amounts";
import { formatManLabel } from "@/lib/calculators/salary-amounts";
import { formatWon } from "@/lib/format";
import { SalaryRankCard, SalaryRankSection } from "./salary-rank";
import { SalaryRaiseSection } from "./salary-raise-calculator";
import {
  ComparisonTable,
  FAMILY_SCENARIOS,
  formatDiff,
  formatPercent,
  linkClass,
  monthlyTax,
} from "./salary-amount-sections";

/** 월급별 페이지 맨 위: 결론(세후 월급·연 실수령액)과 항목별 공제 내역 */
export function MonthlySalarySummary({ man }: { man: number }) {
  const label = formatManLabel(man);
  const result = calculateStandardMonthlySalary(man);
  const taxTotal = monthlyTax(result);

  const rows: { label: string; value: number; negative?: boolean; emphasis?: boolean }[] = [
    { label: "세전 월급", value: result.monthlyGrossSalary, emphasis: true },
    { label: "국민연금", value: result.insurance.nationalPension, negative: true },
    { label: "건강보험", value: result.insurance.healthInsurance, negative: true },
    { label: "장기요양보험", value: result.insurance.longTermCare, negative: true },
    { label: "고용보험", value: result.insurance.employmentInsurance, negative: true },
    { label: "소득세", value: result.tax.monthlyIncomeTax, negative: true },
    { label: "지방소득세", value: result.tax.monthlyLocalIncomeTax, negative: true },
    { label: "공제 합계", value: result.monthlyDeductionTotal, negative: true },
    { label: "세후 실수령액", value: result.monthlyNetSalary, emphasis: true },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-6 lg:grid-cols-4">
        <div>
          <p className="text-sm text-foreground/55">세후 월급</p>
          <p className="text-xl font-bold whitespace-nowrap text-primary-hover sm:text-3xl">
            {formatWon(result.monthlyNetSalary)}
          </p>
        </div>
        <div>
          <p className="text-sm text-foreground/55">월 공제 합계</p>
          <p className="text-xl font-bold whitespace-nowrap sm:text-3xl">
            {formatWon(result.monthlyDeductionTotal)}
          </p>
        </div>
        <div>
          <p className="text-sm text-foreground/55">연봉으로 환산</p>
          <p className="text-lg font-semibold sm:text-2xl">
            {formatManLabel(annualManFromMonthly(man))}
          </p>
        </div>
        <div>
          <p className="text-sm text-foreground/55">세전 대비 실수령 비율</p>
          <p className="text-lg font-semibold sm:text-2xl">
            {formatPercent(result.monthlyNetSalary / result.monthlyGrossSalary)}
          </p>
        </div>
      </div>

      <SalaryRankCard
        annualTaxableSalary={result.monthlyTaxableSalary * 12}
        subject={`월급 ${label}`}
        compact
      />

      <section aria-labelledby="breakdown-heading">
        <h2 id="breakdown-heading" className="text-xl font-bold">
          월급 {label}, 어디서 얼마가 빠질까요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          세전 월급 {label}에서 4대보험료 {formatWon(result.insurance.total)}과 세금(소득세+지방소득세){" "}
          {formatWon(taxTotal)}, 합쳐서 {formatWon(result.monthlyDeductionTotal)}이 먼저 빠지고 통장에는{" "}
          {formatWon(result.monthlyNetSalary)}이 들어와요. 월급의 약{" "}
          {formatPercent(result.monthlyDeductionTotal / result.monthlyGrossSalary)}가 공제되는 셈이에요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">항목</th>
                <th className="px-4 py-2 text-right font-medium">한 달</th>
                <th className="px-4 py-2 text-right font-medium">1년</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.label} className={row.emphasis ? "font-semibold" : undefined}>
                  <td className="px-4 py-2">{row.label}</td>
                  <td className="px-4 py-2 text-right whitespace-nowrap tabular-nums">
                    {row.negative && row.value > 0 ? "-" : ""}
                    {formatWon(row.value)}
                  </td>
                  <td className="px-4 py-2 text-right whitespace-nowrap tabular-nums text-foreground/60">
                    {row.negative && row.value > 0 ? "-" : ""}
                    {formatWon(row.value * 12)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          2026년 4대보험 요율 기준, 월급 중 식대 20만원이 비과세이고 부양가족 1명(본인)·8~20세 자녀
          0명일 때의 계산이에요.
        </p>
      </section>
    </div>
  );
}

/** 월급별 페이지 본문: 연봉 환산, 조건(부양가족·비과세)별 비교, 시급·최저임금, 주변 월급 비교 */
export function MonthlySalaryDetailSections({ man }: { man: number }) {
  const label = formatManLabel(man);
  const annualMan = annualManFromMonthly(man);
  const annualLabel = formatManLabel(annualMan);
  const annualPath = matchingAnnualSalaryPath(man);
  const base = calculateStandardMonthlySalary(man);

  const familyRows = FAMILY_SCENARIOS.map((scenario) => {
    const result = calculateStandardMonthlySalary(man, scenario);
    return {
      key: scenario.label,
      cells: [
        scenario.label,
        formatWon(monthlyTax(result)),
        formatWon(result.monthlyNetSalary),
        formatDiff(result.monthlyNetSalary - base.monthlyNetSalary),
      ] as [string, string, string, string],
    };
  });

  const noMealAllowance = calculateStandardMonthlySalary(man, { monthlyNonTaxable: 0 });
  const nonTaxableRows = [
    { label: "식대 20만원 비과세", result: base },
    { label: "비과세 없음 (0원)", result: noMealAllowance },
  ].map(({ label: rowLabel, result }) => ({
    key: rowLabel,
    cells: [
      rowLabel,
      formatWon(result.monthlyDeductionTotal),
      formatWon(result.monthlyNetSalary),
      formatDiff(result.monthlyNetSalary - base.monthlyNetSalary),
    ] as [string, string, string, string],
  }));

  const monthlyHours = MINIMUM_WAGE_2026.standardMonthlyHours;
  const hourlyWage = base.monthlyGrossSalary / monthlyHours;
  const belowMinimumWage = base.monthlyGrossSalary < MINIMUM_MONTHLY_WAGE_2026;

  const { lower, higher } = neighborMonthlySalaryAmounts(man);
  const neighborRows = [...lower, man, ...higher].map((amount) => {
    const result = amount === man ? base : calculateStandardMonthlySalary(amount);
    return {
      key: String(amount),
      highlight: amount === man,
      cells: [
        amount === man ? (
          formatManLabel(amount)
        ) : (
          <Link href={monthlySalaryAmountPath(amount)} className={linkClass}>
            {formatManLabel(amount)}
          </Link>
        ),
        formatWon(result.monthlyDeductionTotal),
        formatWon(result.monthlyNetSalary),
        formatDiff(result.monthlyNetSalary - base.monthlyNetSalary),
      ] as [ReactNode, string, string, string],
    };
  });

  const next = higher[0];
  const nextResult = next ? calculateStandardMonthlySalary(next) : null;

  return (
    <div className="mt-10 space-y-10">
      <SalaryRankSection
        subject={`월급 ${label}`}
        annualTaxableSalary={base.monthlyTaxableSalary * 12}
        monthlyNonTaxable={base.input.monthlyNonTaxable}
      />

      <section aria-labelledby="annual-heading">
        <h2 id="annual-heading" className="text-xl font-bold">
          월급 {label}은 연봉으로 얼마일까요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          매달 {label}씩 12개월을 받으면 연봉은 <strong>{annualLabel}</strong>이에요. 1년 동안
          4대보험료와 세금으로 약 {formatWon(base.monthlyDeductionTotal * 12)}이 빠지고, 실제로 손에
          들어오는 돈은 약 {formatWon(base.annualNetSalary)}이에요. 상여금·성과급을 따로 받는다면
          연봉은 그만큼 더 많아져요.
        </p>
        {annualPath && (
          <p className="mt-3 text-sm leading-relaxed text-foreground/75">
            연봉 기준으로 설명한{" "}
            <Link href={annualPath} className={linkClass}>
              연봉 {annualLabel} 실수령액
            </Link>{" "}
            페이지에서도 같은 금액을 확인할 수 있어요.
          </p>
        )}
      </section>

      <section aria-labelledby="family-heading">
        <h2 id="family-heading" className="text-xl font-bold">
          부양가족 수에 따라 달라지는 세후 월급
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          같은 월급 {label}이라도 책임지는 가족이 많으면 소득세를 덜 떼서 통장에 들어오는 돈이
          늘어나요. 4대보험료는 가족 수와 상관없이 똑같아요.
        </p>
        <ComparisonTable
          headers={["부양가족 수(본인 포함)", "세금(월)", "세후 월급", "본인만일 때와 차이"]}
          rows={familyRows}
        />
      </section>

      <section aria-labelledby="nontaxable-heading">
        <h2 id="nontaxable-heading" className="text-xl font-bold">
          월급에 식대가 포함돼 있나요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          많은 회사가 월급 안에 식대를 넣어 주는데, 식대는 월 20만원까지 세금을 매기지 않는 돈(비과세)이라
          그만큼 4대보험료와 세금이 줄어요. 월급 {label} 전체가 비과세 없이 과세된다면 세후 월급은{" "}
          {formatWon(noMealAllowance.monthlyNetSalary)}으로, 식대 20만원이 비과세일 때보다{" "}
          {formatWon(base.monthlyNetSalary - noMealAllowance.monthlyNetSalary)} 적어요. 급여명세서에
          &lsquo;식대&rsquo; 항목이 있는지 확인해 보세요.
        </p>
        <ComparisonTable
          headers={[`월급 ${label} 중 비과세`, "공제 합계(월)", "세후 월급", "차이"]}
          rows={nonTaxableRows}
        />
      </section>

      <section aria-labelledby="hourly-heading">
        <h2 id="hourly-heading" className="text-xl font-bold">
          월급 {label}을 시급으로 바꾸면?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          주 40시간 일하면 쉬는 날에 받는 주휴수당 시간까지 넣어 한 달을 {monthlyHours}시간으로
          계산해요. 세전 월급 {label}을 {monthlyHours}시간으로 나누면 시급은 약{" "}
          <strong>{formatWon(hourlyWage)}</strong>이에요. 2026년 최저시급(
          {formatWon(MINIMUM_WAGE_2026.hourlyWage)})의 약{" "}
          {(hourlyWage / MINIMUM_WAGE_2026.hourlyWage).toFixed(1)}배예요.
        </p>
        {belowMinimumWage && (
          <p className="mt-3 rounded-xl bg-primary-soft/50 px-4 py-3 text-sm leading-relaxed text-foreground/80">
            주 40시간 전일제로 일하면 2026년 최저임금으로 받는 월급은{" "}
            {formatWon(MINIMUM_MONTHLY_WAGE_2026)}이에요. 월급 {label}은 이보다 적어서, 전일제로
            일하고 있다면 최저임금에 못 미칠 수 있어요.{" "}
            <Link href="/calculators/minimum-wage" className={linkClass}>
              최저임금 계산기
            </Link>
            로 내 근무시간에 맞춰 확인해 보세요.
          </p>
        )}
        <p className="mt-2 text-xs text-muted">
          월급 전체가 매달 똑같이 나오는 기본급이라고 보고 계산한 값이에요. 최저임금에 들어가는
          임금의 범위는 따로 정해져 있어서, 실제 위반 여부는 급여 항목에 따라 달라질 수 있어요.
        </p>
      </section>

      <section aria-labelledby="neighbor-heading">
        <h2 id="neighbor-heading" className="text-xl font-bold">
          비슷한 월급과 비교하기
        </h2>
        {next && nextResult && (
          <p className="mt-3 text-sm leading-relaxed text-foreground/75">
            월급이 {formatManLabel(next)}으로 {formatManLabel(next - man)} 오르면 세후 월급은{" "}
            {formatWon(nextResult.monthlyNetSalary - base.monthlyNetSalary)} 늘어요. 오른 금액 중 약{" "}
            {formatPercent(
              (nextResult.monthlyNetSalary - base.monthlyNetSalary) / ((next - man) * 10_000)
            )}
            만 실제로 손에 들어오고, 나머지는 4대보험료와 세금으로 빠져요.
          </p>
        )}
        <ComparisonTable
          headers={["세전 월급", "공제 합계(월)", "세후 월급", `${label}과 차이`]}
          rows={neighborRows}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {POPULAR_MONTHLY_SALARY_AMOUNTS_MAN.filter((amount) => amount !== man).map((amount) => (
            <Link
              key={amount}
              href={monthlySalaryAmountPath(amount)}
              className="rounded-full bg-primary-soft/40 px-4 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-primary-soft"
            >
              월급 {formatManLabel(amount)}
            </Link>
          ))}
          <Link
            href={MONTHLY_SALARY_TABLE_PATH}
            className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground/70 transition-colors hover:border-primary hover:text-primary-hover"
          >
            전체 월급 실수령액 표 →
          </Link>
        </div>
      </section>

      <SalaryRaiseSection
        initialAnnualSalaryMan={annualMan}
        heading={`월급 ${label}에서 연봉이 오르면 얼마나 늘까요?`}
      />

      <section aria-labelledby="severance-heading">
        <h2 id="severance-heading" className="text-xl font-bold">
          이 월급으로 1년 넘게 일하면 퇴직금도 쌓여요
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          한 회사에서 1년 이상, 주 15시간 이상 일하고 그만두면 퇴직금을 받아요. 퇴직금은 1년 일할
          때마다 대략 한 달 치 평균임금(그만두기 전 3개월 동안 받은 돈을 하루 단위로 나눈 금액의
          30일분)이 쌓이는 구조예요. 상여금·연차수당도 평균임금에 들어갈 수 있어서 정확한 금액은
          입사일·퇴사일을 넣어{" "}
          <Link href="/calculators/severance" className={linkClass}>
            퇴직금 계산기
          </Link>
          에서 확인해 보세요.
        </p>
      </section>
    </div>
  );
}
