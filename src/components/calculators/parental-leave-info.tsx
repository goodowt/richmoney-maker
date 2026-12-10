import { calculateParentalLeave } from "@/lib/calculators/parental-leave";
import { formatWon } from "@/lib/format";
import { TrustSection } from "@/components/calculators/trust-section";

const SAMPLE_WAGES = [2_000_000, 2_500_000, 3_000_000, 4_000_000, 5_000_000];

export function ParentalLeaveInfoSections() {
  const rows = SAMPLE_WAGES.map((wage) => ({
    wage,
    general: calculateParentalLeave({ monthlyOrdinaryWage: wage, leaveMonths: 12, type: "general", spouseLeaveMonths: 0 }),
    sixPlusSix: calculateParentalLeave({ monthlyOrdinaryWage: wage, leaveMonths: 6, type: "sixPlusSix", spouseLeaveMonths: 6 }),
  }));

  return (
    <div className="mt-10 space-y-10">
      <section aria-labelledby="howto-heading">
        <h2 id="howto-heading" className="text-xl font-bold">
          육아휴직 급여 계산기 사용법
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>
            &ldquo;월 통상임금&rdquo;에 휴직 전 매달 고정으로 받던 월급(기본급 + 매달 똑같이 나오는
            수당)을 넣어요. 급여명세서에서 세금 떼기 전 금액을 보면 돼요.
          </li>
          <li>몇 개월 쉴지 입력해요.</li>
          <li>
            엄마·아빠가 둘 다 육아휴직을 쓴다면 &ldquo;6+6 부모 함께&rdquo;를 누르고 배우자 기간과
            월급도 넣어요. 부부가 합쳐서 얼마를 받는지, 혼자 쓸 때보다 얼마나 더 받는지 나와요.
          </li>
          <li>아래 표에서 몇 개월째에 얼마를 받는지 한 달씩 확인할 수 있어요.</li>
        </ol>
      </section>

      <section aria-labelledby="basics-heading">
        <h2 id="basics-heading" className="text-xl font-bold">
          육아휴직 급여는 얼마나 받나요? (2026년 기준)
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          육아휴직 급여는 아이를 키우려고 회사를 쉬는 동안 고용보험에서 주는 돈이에요. 2025년부터
          금액이 크게 올랐고, 예전처럼 일부를 복직 후에 나눠 주지 않고 쉬는 동안 매달 전부 줘요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">기간</th>
                <th className="px-4 py-2 text-right font-medium">지급률</th>
                <th className="px-4 py-2 text-right font-medium">한 달 최대</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-2">1~3개월</td>
                <td className="px-4 py-2 text-right">통상임금 100%</td>
                <td className="px-4 py-2 text-right font-medium">250만원</td>
              </tr>
              <tr>
                <td className="px-4 py-2">4~6개월</td>
                <td className="px-4 py-2 text-right">통상임금 100%</td>
                <td className="px-4 py-2 text-right font-medium">200만원</td>
              </tr>
              <tr>
                <td className="px-4 py-2">7개월째부터</td>
                <td className="px-4 py-2 text-right">통상임금 80%</td>
                <td className="px-4 py-2 text-right font-medium">160만원</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          월급이 적어도 한 달에 최소 70만원은 받아요(하한액). 한부모는 첫 3개월 상한이 300만원이에요.
        </p>
      </section>

      <section aria-labelledby="six-heading">
        <h2 id="six-heading" className="text-xl font-bold">
          6+6 부모육아휴직제는 뭐가 다른가요?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75">
          아이가 태어나고 18개월이 되기 전에 <strong>엄마와 아빠가 모두 육아휴직</strong>을 쓰면,
          처음 6개월 동안은 두 사람 모두 통상임금 100%를 받고 한 달 최대 금액이 매달 올라가요.
          꼭 같은 시기에 쉬지 않아도 되고, 한 사람이 먼저 쓰고 다른 사람이 나중에 써도 돼요.
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>한 달 최대: 1·2개월째 250만원 → 3개월째 300만원 → 4개월째 350만원 → 5개월째 400만원 → 6개월째 450만원</li>
          <li>6개월을 다 쓰면 부모 한 명당 최대 2,000만원, 부부 합쳐 최대 4,000만원이에요.</li>
          <li>
            두 사람의 휴직 기간이 다르면 <strong>같이 쓴 기간(짧은 쪽)</strong>만큼만 특례가 적용되고,
            나머지 달은 일반 육아휴직 급여로 계산해요.
          </li>
        </ul>
      </section>

      <section aria-labelledby="table-heading">
        <h2 id="table-heading" className="text-xl font-bold">
          월급별 육아휴직 급여 총액표
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          일반은 혼자 1년 쉬는 경우, 6+6은 엄마·아빠가 각각 6개월씩 쉬는 경우(한 사람 기준)예요.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[440px] text-sm">
            <thead className="bg-primary-soft/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">월 통상임금</th>
                <th className="px-4 py-2 text-right font-medium">일반 1년</th>
                <th className="px-4 py-2 text-right font-medium">6+6 (6개월)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ wage, general, sixPlusSix }) => (
                <tr key={wage}>
                  <td className="px-4 py-2">{formatWon(wage)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatWon(general.total)}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-medium">
                    {formatWon(sixPlusSix.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="condition-heading">
        <h2 id="condition-heading" className="text-xl font-bold">
          누가 받을 수 있나요?
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground/75">
          <li>
            만 8세 이하(초등학교 2학년 이하) 자녀가 있고, 회사에서 육아휴직을 30일 이상(1~2주씩 짧게
            쓰는 단기 육아휴직은 7일 이상) 받은 사람이에요.
          </li>
          <li>
            육아휴직을 시작하기 전까지 고용보험에 가입해 월급을 받은 날(피보험 단위기간)이 모두 합쳐
            180일 이상이어야 해요.
          </li>
          <li>
            신청은 고용24(work24.go.kr)에서 해요. 육아휴직을 시작한 뒤 1개월부터 매달 신청할 수 있고,
            육아휴직이 끝난 뒤 12개월 안에 신청하지 않으면 받을 수 없어요.
          </li>
        </ul>
      </section>

      <TrustSection
        assumptions={[
          "매달 1개월을 꽉 채워 쉰다고 보고 계산해요. 실제로는 한 달을 다 못 채운 달은 쉰 날짜만큼 나눠서 받아요(시행령 제95조제3항).",
          "월 통상임금에 지급률을 곱한 뒤 원 단위 미만은 버렸어요.",
          "6+6에서 두 사람의 휴직 기간이 다르면, 같이 쓴 기간(최대 6개월)에만 특례 상한을 적용하고 나머지 달은 일반 육아휴직 급여로 계산해요(고용노동부 안내 방식).",
          "휴직 중 회사에서 따로 받는 돈이 있으면 급여가 줄어들 수 있지만, 이 계산기는 반영하지 않아요.",
        ]}
        legalBasis={[
          "고용보험법 제70조 — 육아휴직 급여 지급 요건",
          "고용보험법 시행령 제95조 — 육아휴직 급여 월별 지급액(2024. 12. 24. 개정, 2026. 9. 18. 시행본 기준)",
          "고용보험법 시행령 제95조의3 — 6+6 부모육아휴직제·한부모 특례",
          "소득세법 제12조 — 육아휴직 급여 비과세",
        ]}
        verifyLinks={[
          { label: "고용24(work24.go.kr) — 육아휴직 급여 신청·모의계산", url: "https://www.work24.go.kr" },
          {
            label: "국가법령정보센터 — 고용보험법 시행령",
            url: "https://www.law.go.kr/법령/고용보험법시행령",
          },
          { label: "고용노동부 고객상담센터(국번없이 1350)", note: "육아휴직 급여 상담" },
        ]}
      />
    </div>
  );
}
