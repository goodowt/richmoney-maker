import Link from "next/link";
import { INSURANCE_RATES_2026 } from "@/lib/calculators/rates";
import {
  calculateStandardSalary,
  formatManLabel,
  salaryAmountPath,
} from "@/lib/calculators/salary-amounts";
import { MONTHLY_SALARY_TABLE_PATH } from "@/lib/calculators/monthly-salary-amounts";
import { formatWon } from "@/lib/format";
import { TrustSection } from "@/components/calculators/trust-section";
import { SalaryRaiseSection } from "@/components/calculators/salary-raise-calculator";

const SAMPLE_ANNUAL_SALARIES_MAN = [
  2400, 2800, 3200, 3600, 4000, 4500, 5000, 5500, 6000, 7000, 8000, 10000,
];

/** 연봉 계산기와 금액별 실수령액 페이지·실수령액 표가 함께 쓰는 계산 근거 섹션. */
export function SalaryTrustSection() {
  return (
    <TrustSection
      assumptions={[
        "매달 같은 금액을 받는다고 가정하고(연봉÷12) 계산해요. 상여금·성과급처럼 달마다 금액이 달라지면 실제 원천징수액과 차이가 날 수 있어요.",
        "소득세는 회사가 월급에서 세금을 뗄 때 쓰는 근로소득 간이세액표의 금액과 같게 계산해요. 원천징수 비율은 기본값인 100%로 보았고, 80%나 120%를 골랐다면 실제로 떼는 세금은 그만큼 달라져요.",
        "4대보험료는 이번 달 월급(비과세 제외)에 요율을 그대로 곱해 계산해요. 실제로는 회사가 신고한 보수월액(국민연금은 전년도 소득)을 기준으로 매겨져서 조금 다를 수 있어요.",
        "부양가족은 간이세액표의 공제대상가족 수로만 반영하고, 경로우대·장애인 등 추가공제는 반영하지 않아요(이런 공제는 연말정산 때 반영돼요).",
        "지방소득세는 소득세의 10%(10원 미만은 버림)로 계산해요.",
      ]}
      legalBasis={[
        "소득세법 제134조, 소득세법 시행령 제189조·별표2 — 근로소득 간이세액표(2026. 2. 27. 개정, 2026. 3. 1. 이후 지급분부터 적용)",
        "소득세법 제47조·제55조·제59조 — 간이세액표에 반영된 근로소득공제·세율(8단계 누진세율)·근로소득세액공제",
        "소득세법 시행령 별표2 제3호 — 8세 이상 20세 이하 자녀 수에 따라 간이세액표 세액에서 빼는 금액",
        "국민연금법·국민건강보험법·고용보험법 및 그 시행령 — 4대보험 요율·기준소득월액 상하한(연 1회 이상 변경 고시)",
        "지방세법 제103조의13 — 지방소득세(소득세의 10%)",
      ]}
      verifyLinks={[
        {
          label: "국세청 홈택스(hometax.go.kr)",
          url: "https://www.hometax.go.kr",
          note: "근로소득 간이세액표로 내 조건에 맞는 원천징수세액을 직접 대조",
        },
        {
          label: "4대사회보험 정보연계센터(4insure.or.kr)",
          url: "https://www.4insure.or.kr",
          note: "4대보험료 모의계산",
        },
      ]}
    />
  );
}

export function SalaryInfoSections() {
  const rates = INSURANCE_RATES_2026;

  const salaryTable = SAMPLE_ANNUAL_SALARIES_MAN.map((man) => ({
    man,
    result: calculateStandardSalary(man),
  }));

  return (
    <div className="mt-10 space-y-10">
      <SalaryRaiseSection initialAnnualSalaryMan={4000} heading="연봉이 오르면 월급은 얼마나 늘까요?" />

      <section aria-labelledby="howto-heading">
        <h2 id="howto-heading" className="text-xl font-bold">
          이 계산기 사용법
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>회사와 계약할 때 정한 1년치 월급(세전 연봉)을 &ldquo;연봉&rdquo; 칸에 입력해요.</li>
          <li>
            밥값처럼 세금을 매기지 않는 돈이 있다면 &ldquo;비과세액&rdquo; 칸에 입력해요. 잘 모르면
            기본값(20만원)을 그대로 둬도 괜찮아요.
          </li>
          <li>나를 포함해서 내가 책임지고 있는 가족 수를 &ldquo;부양가족 수&rdquo;에 입력해요.</li>
          <li>결과 화면의 &ldquo;공제 내역 펼쳐보기&rdquo;를 누르면 어디에 돈이 빠져나가는지 하나씩 볼 수 있어요.</li>
        </ol>
      </section>

      <section aria-labelledby="basics-heading">
        <h2 id="basics-heading" className="text-xl font-bold">
          왜 월급이 연봉의 1/12보다 적게 들어올까요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          연봉이 4,000만원이면 한 달 월급은 4,000만원 ÷ 12 = 약 333만원이에요. 그런데 통장에는
          그보다 적은 돈이 들어와요. 회사가 월급을 주기 전에 두 가지를 미리 떼어 나라에 대신
          내주기 때문이에요.
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/75">
          <li>
            <strong>① 4대보험료</strong> — 아프거나, 나이 들거나, 회사를 그만뒀을 때를 대비해서
            미리 조금씩 모아두는 보험료예요.
          </li>
          <li>
            <strong>② 소득세 + 지방소득세</strong> — 돈을 번 것에 대해 나라와 사는 지역에 내는
            세금이에요.
          </li>
        </ul>
      </section>

      <section aria-labelledby="rate-heading">
        <h2 id="rate-heading" className="text-xl font-bold">
          2026년 기준 4대보험료율 — 각각 무엇인가요?
        </h2>
        <dl className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/75">
          <div>
            <dt className="font-medium text-foreground">국민연금</dt>
            <dd>지금 낸 돈을 나중에 나이가 들었을 때(보통 만 65세부터) 매달 연금으로 돌려받아요.</dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">건강보험</dt>
            <dd>병원에 갈 때 진료비·약값을 훨씬 싸게 내도록 도와주는 보험이에요.</dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">장기요양보험</dt>
            <dd>
              나이가 많이 들어 혼자 씻거나 움직이기 힘들 때 도움을 받을 수 있는 보험이에요.
              건강보험료에 일정 비율을 더해서 함께 걷어요.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">고용보험</dt>
            <dd>회사를 그만두고 다음 일자리를 구하는 동안 &ldquo;실업급여&rdquo;를 받을 수 있게 해줘요.</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-foreground/60">
          아래 표는 근로자(나)가 내는 비율입니다. 국민연금과 건강보험은 회사(사업주)도 나와
          똑같은 비율만큼 따로 내줘요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">항목</th>
                <th className="px-4 py-2 text-right font-medium">근로자 부담률</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-2">국민연금</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {(rates.nationalPension.employeeRate * 100).toFixed(2)}%
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2">건강보험</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {(rates.healthInsurance.employeeRate * 100).toFixed(3)}%
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2">장기요양보험(건강보험료 대비)</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {(rates.longTermCare.rateOfHealthInsurance * 100).toFixed(2)}%
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2">고용보험(실업급여분)</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {(rates.employmentInsurance.employeeRate * 100).toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          국민연금은 아무리 월급이 많아도 일정 금액까지만 보험료를 매겨요. 그 최대 기준이
          {" "}
          {formatWon(rates.nationalPension.maxMonthlyBase)}
          (2026년 7월~2027년 6월 기준), 최소 기준이 {formatWon(rates.nationalPension.minMonthlyBase)}
          예요.
        </p>
      </section>

      <section aria-labelledby="table-heading">
        <h2 id="table-heading" className="text-xl font-bold">
          연봉별 실수령액표
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          내 연봉과 비슷한 줄을 찾아보면 대략 얼마가 통장에 들어오는지 감을 잡을 수 있어요.
          아래 표는 비과세액 월 20만원, 부양가족 1인(본인만), 8~20세 자녀 0명인 경우를
          기준으로 만들었어요. 조건이 다르면 위 계산기에 직접 입력해서 더 정확한 값을
          확인하세요. 연봉을 누르면 그 금액의 공제 내역을 자세히 볼 수 있어요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">연봉</th>
                <th className="px-4 py-2 text-right font-medium">월 실수령액</th>
                <th className="px-4 py-2 text-right font-medium">공제 합계(월)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {salaryTable.map(({ man, result }) => (
                <tr key={man}>
                  <td className="px-4 py-2">
                    <Link
                      href={salaryAmountPath(man)}
                      className="underline decoration-primary/40 underline-offset-4 hover:text-primary"
                    >
                      {formatManLabel(man)}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums font-medium">
                    {formatWon(result.monthlyNetSalary)}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-foreground/60">
                    {formatWon(result.monthlyDeductionTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link
          href="/calculators/salary/table"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          100만원 단위 전체 연봉 실수령액 표 보기 →
        </Link>
        <Link
          href={MONTHLY_SALARY_TABLE_PATH}
          className="mt-2 flex items-center gap-1 text-sm font-medium text-foreground/75 underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          세전 월급으로 찾기: 월급 실수령액 표 보기 →
        </Link>
      </section>

      <SalaryTrustSection />
    </div>
  );
}
