import { MINIMUM_WAGE_2026 } from "@/lib/calculators/rates";
import { calculateHourlyWage, type HourlyWageCalculatorInput } from "@/lib/calculators/hourly-wage";
import { formatWon } from "@/lib/format";
import { TrustSection } from "@/components/calculators/trust-section";

const SAMPLE_SCHEDULES = [
  { label: "주 2일 × 6시간 (12시간)", daily: 6, days: 2 },
  { label: "주 3일 × 5시간 (15시간)", daily: 5, days: 3 },
  { label: "주 5일 × 4시간 (20시간)", daily: 4, days: 5 },
  { label: "주 5일 × 6시간 (30시간)", daily: 6, days: 5 },
  { label: "주 5일 × 8시간 (40시간)", daily: 8, days: 5 },
];

export function HourlyWageInfoSections() {
  const hourlyWage = MINIMUM_WAGE_2026.hourlyWage;
  const base: HourlyWageCalculatorInput = {
    hourlyWage,
    dailyWorkHours: 8,
    weeklyWorkDays: 5,
    isFullAttendance: true,
    extraOvertimeHoursPerWeek: 0,
    nightHoursPerWeek: 0,
    holidayWorkDaysPerMonth: 0,
    holidayWorkHoursPerDay: 0,
    isFivePlusWorkplace: true,
    deduction: "none",
  };
  const rows = SAMPLE_SCHEDULES.map((s) => ({
    ...s,
    result: calculateHourlyWage({ ...base, dailyWorkHours: s.daily, weeklyWorkDays: s.days }),
  }));

  return (
    <div className="mt-10 space-y-10">
      <section aria-labelledby="howto-heading">
        <h2 id="howto-heading" className="text-xl font-bold">
          시급 계산기 사용법
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>시급(1시간에 받기로 한 돈)과 하루 몇 시간, 일주일에 며칠 일하는지 입력해요.</li>
          <li>
            직원이 5명 이상인 곳인지 골라요. 5명 미만이면 야간·연장·휴일에 일해도 50%를 더
            받는 &ldquo;가산수당&rdquo;이 법적 의무가 아니에요.
          </li>
          <li>
            월급에서 떼는 돈을 골라요. 알바비에서 3.3%를 뗀다면 &ldquo;3.3%&rdquo;, 4대보험에
            가입돼 있다면 &ldquo;4대보험&rdquo;을 누르면 실제로 통장에 들어오는 돈이 나와요.
          </li>
          <li>
            밤 10시 이후에 일하거나, 정해진 시간보다 더 일하거나, 쉬는 날 나와서 일했다면
            &ldquo;야간·연장·휴일근로 추가하기&rdquo;를 눌러 시간을 넣어요.
          </li>
        </ol>
      </section>

      <section aria-labelledby="formula-heading">
        <h2 id="formula-heading" className="text-xl font-bold">
          시급으로 월급은 어떻게 계산하나요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          월급 = 시급 × (일주일에 일한 시간 + 주휴시간) × 4.345주예요. 한 달은 평균 4.345주(1년
          365일 ÷ 7일 ÷ 12개월)라서 4주가 아니라 4.345를 곱해요. 하루 8시간씩 주 5일 일하면
          (40시간 + 주휴 8시간) × 4.345 ≈ <strong>209시간</strong>이 되고, 2026년 최저시급{" "}
          {formatWon(hourlyWage)}을 곱하면 <strong>{formatWon(hourlyWage * 209)}</strong>이에요.
          고용노동부가 발표한 2026년 최저 월급과 같은 금액이에요.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          그래서 주휴수당까지 합치면 실제로 1시간 일하고 받는 돈은 시급의 1.2배(48시간 ÷ 40시간)인{" "}
          <strong>{formatWon(hourlyWage * 1.2)}</strong>쯤 돼요.
        </p>
      </section>

      <section aria-labelledby="premium-heading">
        <h2 id="premium-heading" className="text-xl font-bold">
          야간·연장·휴일수당은 얼마나 더 받나요?
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>
            <strong>연장근로</strong>: 하루 8시간이나 일주일 40시간을 넘겨 일한 시간은 시급의{" "}
            <strong>1.5배</strong>를 받아요. 5명 이상 사업장의 단시간 알바라면, 계약서에 정한
            시간보다 더 일한 시간도 1.5배예요(기간제법 제6조).
          </li>
          <li>
            <strong>야간근로</strong>: 밤 10시부터 아침 6시 사이에 일하면 그 시간에 시급의{" "}
            <strong>50%를 더</strong> 받아요. 연장근로이면서 밤이라면 1.5배 + 0.5배 ={" "}
            <strong>2배</strong>예요.
          </li>
          <li>
            <strong>휴일근로</strong>: 쉬는 날(주휴일 등)에 나와서 일하면 8시간까지는{" "}
            <strong>1.5배</strong>, 8시간을 넘는 부분은 <strong>2배</strong>예요.
          </li>
          <li>
            단, <strong>직원이 5명 미만인 곳</strong>은 이 가산수당(50%)이 법적 의무가 아니에요
            (근로기준법 시행령 별표1). 그래도 일한 시간만큼의 시급과 주휴수당은 받아야 해요.
          </li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          예를 들어 시급 {formatWon(hourlyWage)}인 사람이 밤 11시에 1시간 일하면{" "}
          {formatWon(hourlyWage * 1.5)}(시급 + 50%)를 받아요.
        </p>
      </section>

      <section aria-labelledby="table-heading">
        <h2 id="table-heading" className="text-xl font-bold">
          근무시간별 알바 월급표 (2026년 최저시급 기준)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          시급 {formatWon(hourlyWage)}, 매주 개근, 세전 기준이에요. 주 15시간 미만이면 주휴수당이
          없어서 월급이 확 줄어드는 걸 볼 수 있어요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[440px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">근무 형태</th>
                <th className="px-4 py-2 text-right font-medium">주휴수당(월)</th>
                <th className="px-4 py-2 text-right font-medium">월급(세전)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ label, result }) => (
                <tr key={label}>
                  <td className="px-4 py-2">{label}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-foreground/60">
                    {result.monthly.holidayAllowancePay > 0
                      ? formatWon(result.monthly.holidayAllowancePay)
                      : "없음"}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums font-medium">
                    {formatWon(result.monthly.gross)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TrustSection
        assumptions={[
          "월 금액은 1주 금액에 1년 평균 주 수(365 ÷ 7 ÷ 12 ≈ 4.345주)를 곱해 계산해요. 실제 급여는 그 달의 날짜 수에 따라 조금씩 달라요.",
          "하루 8시간·주 40시간을 넘는 근무시간은 연장근로로 자동 계산해요.",
          "야간근로시간은 입력한 근무시간 안에 포함된 시간으로 보고 50%만 더해요. 휴일근로와 겹친 야간은 따로 계산하지 않아요.",
          "4대보험 공제는 연봉 계산기와 같은 방식(본인 1명, 비과세 0원)이에요. 생산직 야간근로수당 비과세나, 주 15시간 미만 근로자의 국민연금·건강보험 적용 제외는 반영하지 않았어요.",
        ]}
        legalBasis={[
          "근로기준법 제50조 — 법정 근로시간(1일 8시간, 1주 40시간)",
          "근로기준법 제55조, 시행령 제30조 — 주휴일·주휴수당",
          "근로기준법 제56조 — 연장·야간·휴일근로 가산임금",
          "근로기준법 시행령 제7조 및 별표1 — 상시 4명 이하 사업장 적용 범위",
          "기간제 및 단시간근로자 보호 등에 관한 법률 제6조 — 단시간근로자 초과근로 가산",
          "최저임금법 제5조 및 고용노동부 고시 — 2026년 시간급 최저임금 10,320원",
        ]}
        verifyLinks={[
          { label: "고용노동부(moel.go.kr)", url: "https://www.moel.go.kr" },
          { label: "최저임금위원회(minimumwage.go.kr)", url: "https://www.minimumwage.go.kr" },
          {
            label: "고용노동부 고객상담센터(국번없이 1350)",
            note: "임금·수당 미지급 신고·상담",
          },
        ]}
      />
    </div>
  );
}
