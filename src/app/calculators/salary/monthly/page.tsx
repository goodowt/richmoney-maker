import Link from "next/link";
import { CalculatorShell } from "@/components/calculator-shell";
import { SalaryTrustSection } from "@/components/calculators/salary-info";
import { FaqSection } from "@/components/calculators/faq-section";
import { AdUnit } from "@/components/ad-unit";
import { adSlots } from "@/lib/ad-slots";
import type { FaqItem } from "@/lib/calculators/faq";
import {
  MINIMUM_MONTHLY_WAGE_2026,
  MONTHLY_SALARY_AMOUNTS_MAN,
  MONTHLY_SALARY_TABLE_PATH,
  annualManFromMonthly,
  calculateStandardMonthlySalary,
  monthlySalaryAmountPath,
} from "@/lib/calculators/monthly-salary-amounts";
import { formatManLabel } from "@/lib/calculators/salary-amounts";
import { formatWon } from "@/lib/format";
import { buildStaticPageMetadata } from "@/lib/metadata";

const linkClass = "underline decoration-primary/40 underline-offset-4 hover:text-primary";

const firstLabel = formatManLabel(MONTHLY_SALARY_AMOUNTS_MAN[0]);
const lastLabel = formatManLabel(MONTHLY_SALARY_AMOUNTS_MAN[MONTHLY_SALARY_AMOUNTS_MAN.length - 1]);

const title = "2026년 월급 실수령액 표 (세전 월급별 세후 금액)";
const description = `세전 월급 ${firstLabel}부터 ${lastLabel}까지 10만원 단위로, 2026년 4대보험 요율과 근로소득 간이세액표 기준 세후 실수령액과 항목별 공제액을 표로 정리했습니다.`;

export const metadata = buildStaticPageMetadata(title, description, MONTHLY_SALARY_TABLE_PATH);

const tableFaq: FaqItem[] = [
  {
    question: "이 표의 월급은 세전인가요, 세후인가요?",
    answer:
      "왼쪽 '세전 월급'은 회사와 정한, 세금을 떼기 전 한 달 급여예요. 오른쪽 '세후 월급'이 4대보험료와 소득세·지방소득세를 모두 뺀 뒤 통장에 실제로 들어오는 금액입니다.",
  },
  {
    question: "이 표는 어떤 조건으로 계산했나요?",
    answer:
      "2026년 4대보험 요율을 적용하고, 월급 중 식대 20만원이 비과세이며 부양가족 1명(본인)·8~20세 자녀 0명인 경우를 기준으로 계산했습니다. 조건이 다르면 월급을 눌러 들어간 페이지 아래의 계산기에서 직접 바꿔 계산할 수 있습니다.",
  },
  {
    question: "표의 금액과 실제 급여명세서가 다른 이유는 무엇인가요?",
    answer:
      "소득세는 근로소득 간이세액표(2026년 2월 개정) 금액과 같게 계산했지만, 매달 같은 월급을 받는다고 가정한 값입니다. 상여금·야근수당처럼 달마다 달라지는 급여가 있거나 비과세액·부양가족 수가 다르면 차이가 납니다. 4대보험료도 회사가 신고한 보수월액을 기준으로 매겨져 조금 다를 수 있습니다.",
  },
];

export default function MonthlySalaryTablePage() {
  const rows = MONTHLY_SALARY_AMOUNTS_MAN.map((man) => ({
    man,
    result: calculateStandardMonthlySalary(man),
  }));

  return (
    <CalculatorShell activeSlug="salary" title="2026년 월급 실수령액 표" description={description}>
      <p className="text-sm leading-relaxed text-foreground/75">
        내 세전 월급과 같은 줄을 찾으면 통장에 실제로 얼마가 들어오는지(세후 월급), 어떤 항목으로
        얼마가 빠지는지 한눈에 볼 수 있어요. 월급 중 식대 20만원이 비과세이고, 부양가족 1명(본인만),
        8~20세 자녀 0명인 경우를 기준으로 만들었어요. 월급을 누르면 그 금액의 자세한 설명을 볼 수
        있어요. 연봉으로 찾고 싶다면{" "}
        <Link href="/calculators/salary/table" className={linkClass}>
          연봉 실수령액 표
        </Link>
        를 보세요.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/75">
        주 40시간 전일제로 일할 때 2026년 최저임금으로 받는 월급은 {formatWon(MINIMUM_MONTHLY_WAGE_2026)}
        이에요. 표에서 이보다 적은 월급은 전일제라면 최저임금에 못 미칠 수 있어요.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[1040px] text-sm">
          <thead className="bg-primary-soft/50">
            <tr>
              <th className="px-3 py-2 text-left font-medium">세전 월급</th>
              <th className="px-3 py-2 text-right font-medium">세후 월급</th>
              <th className="px-3 py-2 text-right font-medium">연봉 환산</th>
              <th className="px-3 py-2 text-right font-medium">국민연금</th>
              <th className="px-3 py-2 text-right font-medium">건강보험</th>
              <th className="px-3 py-2 text-right font-medium">장기요양</th>
              <th className="px-3 py-2 text-right font-medium">고용보험</th>
              <th className="px-3 py-2 text-right font-medium">소득세</th>
              <th className="px-3 py-2 text-right font-medium">지방소득세</th>
              <th className="px-3 py-2 text-right font-medium">공제 합계</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(({ man, result }) => (
              <tr key={man}>
                <td className="px-3 py-2 whitespace-nowrap">
                  <Link href={monthlySalaryAmountPath(man)} className={linkClass}>
                    {formatManLabel(man)}
                  </Link>
                </td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold">
                  {formatWon(result.monthlyNetSalary)}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap text-foreground/60">
                  {formatManLabel(annualManFromMonthly(man))}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.insurance.nationalPension)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.insurance.healthInsurance)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.insurance.longTermCare)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.insurance.employmentInsurance)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.tax.monthlyIncomeTax)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatWon(result.tax.monthlyLocalIncomeTax)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-foreground/60">
                  {formatWon(result.monthlyDeductionTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        공제 금액은 모두 한 달 기준이에요. 화면이 좁으면 표를 옆으로 밀어서 볼 수 있어요.
      </p>

      <AdUnit slot={adSlots.afterResult} />
      <FaqSection items={tableFaq} />
      <div className="mt-10">
        <SalaryTrustSection />
      </div>
      <AdUnit slot={adSlots.pageBottom} />
    </CalculatorShell>
  );
}
