import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorShell } from "@/components/calculator-shell";
import { SalaryCalculatorForm } from "@/components/calculators/salary-calculator-form";
import {
  MonthlySalaryDetailSections,
  MonthlySalarySummary,
} from "@/components/calculators/monthly-salary-sections";
import { SalaryTrustSection } from "@/components/calculators/salary-info";
import { FaqSection } from "@/components/calculators/faq-section";
import { AdUnit } from "@/components/ad-unit";
import { adSlots } from "@/lib/ad-slots";
import {
  MONTHLY_SALARY_AMOUNTS_MAN,
  MONTHLY_SALARY_TABLE_PATH,
  annualManFromMonthly,
  buildMonthlySalaryFaq,
  calculateStandardMonthlySalary,
  monthlySalaryAmountPath,
  parseMonthlySalaryAmount,
} from "@/lib/calculators/monthly-salary-amounts";
import { formatApproxMan, formatManLabel } from "@/lib/calculators/salary-amounts";
import { MINIMUM_WAGE_2026 } from "@/lib/calculators/rates";
import { estimateTopPercent, formatTopPercent } from "@/lib/calculators/salary-percentile";
import { formatWon } from "@/lib/format";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/tools";

// 목록(MONTHLY_SALARY_AMOUNTS_MAN)에 있는 월급만 정적으로 만들고, 그 밖의 주소는 404로 보냅니다.
export const dynamicParams = false;

export function generateStaticParams() {
  return MONTHLY_SALARY_AMOUNTS_MAN.map((man) => ({ amount: String(man) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/calculators/salary/monthly/[amount]">): Promise<Metadata> {
  const { amount } = await params;
  const man = parseMonthlySalaryAmount(amount);
  if (man === null) return {};

  const result = calculateStandardMonthlySalary(man);
  const hourlyWage = result.monthlyGrossSalary / MINIMUM_WAGE_2026.standardMonthlyHours;
  const topPercent = estimateTopPercent(result.monthlyTaxableSalary * 12);
  const head = `월급 ${man} 실수령액 세후 ${formatApproxMan(result.monthlyNetSalary)}`;
  return buildStaticPageMetadata(
    topPercent <= 50
      ? `${head} · ${formatTopPercent(topPercent)} (2026년)`
      : `${head} (2026년) · 연봉 환산·시급`,
    `세전 월급 ${formatManLabel(man)}의 세후 실수령액은 ${formatWon(result.monthlyNetSalary)}(2026년 간이세액표, 식대 비과세 20만원 반영), 국세청 통계로 근로자 중 ${formatTopPercent(topPercent)} 수준이에요. 연봉 ${formatManLabel(annualManFromMonthly(man))}, 시급 약 ${formatWon(hourlyWage)}, 공제표와 연봉 인상 계산까지 한 번에 확인하세요.`,
    monthlySalaryAmountPath(man)
  );
}

export default async function MonthlySalaryAmountPage({
  params,
}: PageProps<"/calculators/salary/monthly/[amount]">) {
  const { amount } = await params;
  const man = parseMonthlySalaryAmount(amount);
  if (man === null) notFound();

  const label = formatManLabel(man);
  const annualMan = annualManFromMonthly(man);
  const result = calculateStandardMonthlySalary(man);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "월급 실수령액 표",
        item: `${siteConfig.url}${MONTHLY_SALARY_TABLE_PATH}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `월급 ${label} 실수령액`,
        item: `${siteConfig.url}${monthlySalaryAmountPath(man)}`,
      },
    ],
  };

  return (
    <CalculatorShell
      activeSlug="salary"
      title={`월급 ${label} 실수령액 (2026년)`}
      description={`세전 월급 ${label}이면 4대보험료와 세금을 떼고 통장에 약 ${formatApproxMan(result.monthlyNetSalary)}이 들어와요.`}
    >
      <MonthlySalarySummary man={man} />
      <AdUnit slot={adSlots.afterResult} />
      <MonthlySalaryDetailSections man={man} />

      <section aria-labelledby="custom-heading" className="mt-10">
        <h2 id="custom-heading" className="text-xl font-bold">
          내 조건으로 직접 계산해보기
        </h2>
        <p className="mt-3 mb-4 text-sm leading-relaxed text-foreground/75">
          계산기는 연봉으로 입력받아서, 월급 {label}을 12개월로 곱한 연봉{" "}
          {formatManLabel(annualMan)}이 미리 입력돼 있어요. 비과세액이나 부양가족 수를 내 상황에
          맞게 바꾸면 결과가 바로 달라져요.
        </p>
        <SalaryCalculatorForm initialAnnualSalaryMan={annualMan} />
      </section>

      <FaqSection items={buildMonthlySalaryFaq(man)} />
      <div className="mt-10">
        <SalaryTrustSection />
      </div>
      <AdUnit slot={adSlots.pageBottom} />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </CalculatorShell>
  );
}
