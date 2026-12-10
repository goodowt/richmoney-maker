import {
  EARNED_INCOME_PERCENTILE_SOURCE,
  estimateTopPercent,
  formatTopPercent,
  medianTaxableSalary,
  rankOutOf100,
  taxableSalaryAtTopPercent,
} from "@/lib/calculators/salary-percentile";
import { formatWon } from "@/lib/format";

const MAN = 10_000;
const workersInMan = Math.round(EARNED_INCOME_PERCENTILE_SOURCE.totalWorkers / MAN).toLocaleString("ko-KR");

/** 원 단위를 "약 4,960만원", "약 1억 1,560만원"처럼 줄여 씁니다. */
function formatApproxManWon(won: number): string {
  const man = Math.round(won / MAN);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  if (eok === 0) return `약 ${rest.toLocaleString("ko-KR")}만원`;
  if (rest === 0) return `약 ${eok}억원`;
  return `약 ${eok}억 ${rest.toLocaleString("ko-KR")}만원`;
}

/**
 * "상위 몇 %" 결과 카드. 1년 총급여(비과세 제외)를 받아 국세청 2024년 귀속 통계로 순위를 보여줍니다.
 * 훅을 쓰지 않아 서버 컴포넌트와 클라이언트 계산기 양쪽에서 함께 씁니다.
 */
export function SalaryRankCard({
  annualTaxableSalary,
  subject,
  compact = false,
}: {
  annualTaxableSalary: number;
  /** 문장 주어. 예: "연봉 5,200만원" */
  subject: string;
  compact?: boolean;
}) {
  const topPercent = estimateTopPercent(annualTaxableSalary);
  const rank = rankOutOf100(topPercent);
  const median = medianTaxableSalary();
  const aboveMedian = annualTaxableSalary >= median;
  // 막대에서 오른쪽 끝이 상위 0%(가장 많이 버는 쪽)가 되도록 그립니다.
  const markerPosition = Math.min(99, Math.max(1, 100 - topPercent));

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary-soft/30 p-5">
      <p className="text-sm text-foreground/60">
        근로자 {workersInMan}만 명 중 {subject}의 위치
      </p>
      <p className="mt-1 text-2xl font-bold text-primary-hover sm:text-3xl">
        {formatTopPercent(topPercent)}
      </p>
      <p className="mt-1 text-sm text-foreground/75">
        100명을 연봉 순으로 줄 세우면 <strong>{rank}번째</strong>쯤이에요.
      </p>

      <div className="mt-4" aria-hidden="true">
        <div className="relative h-3 rounded-full bg-gradient-to-r from-border via-primary/40 to-primary">
          <span
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary-hover shadow"
            style={{ left: `${markerPosition}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>적게 버는 쪽</span>
          <span>중간</span>
          <span>많이 버는 쪽</span>
        </div>
      </div>

      {!compact && (
        <p className="mt-4 text-sm leading-relaxed text-foreground/75">
          근로자 한가운데(중간값)의 1년 총급여는 {formatApproxManWon(median)}이에요. {subject}의
          총급여({formatApproxManWon(annualTaxableSalary)})는 중간값보다{" "}
          {aboveMedian
            ? `${formatApproxManWon(annualTaxableSalary - median)} 많아요.`
            : `${formatApproxManWon(median - annualTaxableSalary)} 적어요.`}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted">
        국세청 {EARNED_INCOME_PERCENTILE_SOURCE.incomeYear}년 귀속 근로소득 백분위 통계로 추정한 값이에요.
        비과세(식대 등)를 뺀 총급여로 비교하고, 중간에 입·퇴사했거나 짧게 일한 사람도 포함돼 있어서
        전일제 직장인끼리만 비교하면 순위가 이보다 조금 낮아요.
      </p>
    </div>
  );
}

const MILESTONES = [50, 30, 20, 10, 5, 1] as const;

/** 상위 50%·30%·…·1%에 해당하는 연봉 기준표(비과세 월 nonTaxableMonthly를 더해 연봉으로 환산). */
export function SalaryRankMilestoneTable({
  monthlyNonTaxable,
  highlightTaxableSalary,
}: {
  monthlyNonTaxable: number;
  highlightTaxableSalary?: number;
}) {
  const rows = MILESTONES.map((topPercent) => {
    const taxable = taxableSalaryAtTopPercent(topPercent);
    return { topPercent, taxable, annual: taxable + monthlyNonTaxable * 12 };
  });
  // 내가 넘어선 기준 중 가장 높은 줄을 강조합니다(예: 상위 30% 기준은 넘고 20%는 못 넘으면 30% 줄).
  let highlightIndex = -1;
  if (highlightTaxableSalary !== undefined) {
    rows.forEach((row, index) => {
      if (highlightTaxableSalary >= row.taxable) highlightIndex = index;
    });
  }

  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="bg-primary-soft/50">
          <tr>
            <th className="px-4 py-2 text-left font-medium">순위</th>
            <th className="px-4 py-2 text-right font-medium">총급여(비과세 제외)</th>
            <th className="px-4 py-2 text-right font-medium">연봉 환산(식대 포함)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, index) => (
            <tr
              key={row.topPercent}
              className={index === highlightIndex ? "bg-primary-soft/30 font-semibold" : undefined}
            >
              <td className="px-4 py-2">{row.topPercent === 50 ? "중간값 (상위 50%)" : `상위 ${row.topPercent}%`}</td>
              <td className="px-4 py-2 text-right whitespace-nowrap tabular-nums">
                {formatApproxManWon(row.taxable)}
              </td>
              <td className="px-4 py-2 text-right whitespace-nowrap tabular-nums text-foreground/60">
                {formatApproxManWon(row.annual)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 금액별 페이지용 "상위 몇 %?" 섹션 */
export function SalaryRankSection({
  subject,
  annualTaxableSalary,
  monthlyNonTaxable,
}: {
  subject: string;
  annualTaxableSalary: number;
  monthlyNonTaxable: number;
}) {
  return (
    <section aria-labelledby="rank-heading" id="rank">
      <h2 id="rank-heading" className="text-xl font-bold">
        {subject}은 상위 몇 %일까요?
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-foreground/75">
        국세청이 공개한 근로자 {workersInMan}만 명의 연봉(총급여) 분포와 비교해 봤어요. 비과세 식대(월{" "}
        {formatWon(monthlyNonTaxable)})를 뺀 1년 총급여 {formatWon(annualTaxableSalary)}으로 비교했어요.
      </p>
      <div className="mt-4">
        <SalaryRankCard annualTaxableSalary={annualTaxableSalary} subject={subject} />
      </div>
      <h3 className="mt-6 text-base font-semibold">상위 몇 %면 연봉이 얼마일까?</h3>
      <SalaryRankMilestoneTable
        monthlyNonTaxable={monthlyNonTaxable}
        highlightTaxableSalary={annualTaxableSalary}
      />
      <p className="mt-2 text-xs text-muted">
        출처:{" "}
        <a
          href={EARNED_INCOME_PERCENTILE_SOURCE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-primary/40 underline-offset-4 hover:text-primary"
        >
          공공데이터포털 「국세청 근로소득 백분위(천분위) 자료」
        </a>{" "}
        ({EARNED_INCOME_PERCENTILE_SOURCE.incomeYear}년 귀속). 구간별 평균값을 이어서 읽은 추정치예요.
      </p>
    </section>
  );
}
