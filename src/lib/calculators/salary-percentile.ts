import {
  EARNED_INCOME_PERCENTILE_POINTS,
  EARNED_INCOME_PERCENTILE_SOURCE,
} from "./earned-income-percentile-data";

export { EARNED_INCOME_PERCENTILE_SOURCE };

/**
 * 1년 총급여(비과세 제외, 원)가 국세청 2024년 귀속 근로소득자 가운데 상위 몇 %쯤인지 추정합니다.
 *
 * 원자료는 구간별 평균만 주므로, 각 구간의 평균 총급여를 그 구간 가운데 백분위에 놓고
 * 이웃한 두 점 사이를 직선으로 이어(선형 보간) 읽습니다. 결과는 0.05~99.5 사이의 "상위 %"입니다.
 */
export function estimateTopPercent(annualTaxableSalary: number): number {
  const points = EARNED_INCOME_PERCENTILE_POINTS;
  const first = points[0];
  const last = points[points.length - 1];
  if (annualTaxableSalary >= first[1]) return first[0];
  if (annualTaxableSalary <= last[1]) return last[0];

  for (let i = 0; i < points.length - 1; i++) {
    const [upperPercent, upperSalary] = points[i];
    const [lowerPercent, lowerSalary] = points[i + 1];
    if (annualTaxableSalary <= upperSalary && annualTaxableSalary >= lowerSalary) {
      const ratio = (upperSalary - annualTaxableSalary) / (upperSalary - lowerSalary);
      return upperPercent + ratio * (lowerPercent - upperPercent);
    }
  }
  return last[0];
}

/** "상위 31%", 상위 1% 안쪽은 "상위 0.4%"처럼 표기합니다. */
export function formatTopPercent(topPercent: number): string {
  if (topPercent < 0.1) return "상위 0.1% 이내";
  if (topPercent < 1) return `상위 ${topPercent.toFixed(1)}%`;
  return `상위 ${Math.max(1, Math.round(topPercent))}%`;
}

/** 100명을 줄 세웠을 때 몇 번째쯤인지(1~100). */
export function rankOutOf100(topPercent: number): number {
  return Math.min(100, Math.max(1, Math.ceil(topPercent)));
}

/** estimateTopPercent의 반대: "상위 p%"쯤에 해당하는 총급여 추정치(원). */
export function taxableSalaryAtTopPercent(topPercent: number): number {
  const points = EARNED_INCOME_PERCENTILE_POINTS;
  if (topPercent <= points[0][0]) return points[0][1];
  for (let i = 0; i < points.length - 1; i++) {
    const [p1, s1] = points[i];
    const [p2, s2] = points[i + 1];
    if (topPercent >= p1 && topPercent <= p2) {
      return s1 + ((topPercent - p1) / (p2 - p1)) * (s2 - s1);
    }
  }
  return points[points.length - 1][1];
}

/** 근로자 전체 중간값(상위 50%)에 해당하는 총급여 추정치(원). */
export function medianTaxableSalary(): number {
  return taxableSalaryAtTopPercent(50);
}
