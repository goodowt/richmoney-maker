export type Tool = {
  slug:
    | "salary"
    | "severance"
    | "insurance"
    | "minimum-wage"
    | "hourly-wage"
    | "weekly-holiday-pay"
    | "annual-leave"
    | "freelance-tax"
    | "unemployment-benefit"
    | "parental-leave"
    | "year-end-tax"
    | "acquisition-tax";
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
};

export const tools: Tool[] = [
  {
    slug: "salary",
    title: "연봉 실수령액 계산기",
    shortTitle: "연봉 계산기",
    description:
      "연봉에서 4대보험료와 세금을 제외하고 실제로 받는 월급을 계산합니다.",
    emoji: "💰",
  },
  {
    slug: "severance",
    title: "퇴직금 계산기 · 퇴직소득세·세후 실수령액 계산 (2026)",
    shortTitle: "퇴직금 계산기",
    description:
      "입사일·퇴사일·평균임금만 넣으면 퇴직금과 퇴직소득세(근속연수공제·환산급여 방식)를 계산해, 세금 떼고 실제로 받는 퇴직금까지 알려 드려요.",
    emoji: "📦",
  },
  {
    slug: "insurance",
    title: "4대보험 계산기",
    shortTitle: "4대보험 계산기",
    description:
      "국민연금·건강보험·장기요양·고용보험의 근로자·사업주 부담액을 각각 계산합니다.",
    emoji: "🏥",
  },
  {
    slug: "minimum-wage",
    title: "최저임금 계산기",
    shortTitle: "최저임금 계산기",
    description:
      "시급을 입력하면 주휴수당을 포함한 월급을 계산하고, 2026년 최저임금 위반 여부를 확인합니다.",
    emoji: "⏱️",
  },
  {
    slug: "hourly-wage",
    title: "시급 계산기 (2026) · 알바 월급·주휴수당·야간수당 계산",
    shortTitle: "시급 계산기",
    description:
      "시급과 근무시간만 넣으면 주휴수당 포함 주급·월급·연봉을 계산하고, 야간·연장·휴일수당과 3.3%·4대보험을 뗀 실수령액까지 한 번에 알려 드려요.",
    emoji: "⏰",
  },
  {
    slug: "weekly-holiday-pay",
    title: "주휴수당 계산기",
    shortTitle: "주휴수당 계산기",
    description:
      "시급과 근무일수·개근 여부를 입력하면 1주치 주휴수당과 월·연 환산 금액을 계산합니다.",
    emoji: "🛌",
  },
  {
    slug: "annual-leave",
    title: "연차 계산기 · 연차수당 계산 (발생 연차일수 자동 계산)",
    shortTitle: "연차 계산기",
    description:
      "입사일만 넣으면 근로기준법 기준으로 생긴 연차가 며칠인지 자동 계산하고, 월급과 사용한 연차를 넣으면 남은 연차와 미사용 연차수당까지 알려 드려요.",
    emoji: "🌴",
  },
  {
    slug: "freelance-tax",
    title: "프리랜서 3.3% 원천징수 계산기",
    shortTitle: "프리랜서 3.3% 계산기",
    description:
      "세전 계약금액 또는 실수령액을 입력하면 프리랜서(사업소득) 3.3% 원천징수세액과 실수령액을 계산합니다.",
    emoji: "🧾",
  },
  {
    slug: "unemployment-benefit",
    title: "실업급여(구직급여) 계산기",
    shortTitle: "실업급여 계산기",
    description:
      "평균임금·가입기간·연령을 입력하면 2026년 기준 구직급여(실업급여) 예상 수급액을 계산합니다.",
    emoji: "💼",
  },
  {
    slug: "parental-leave",
    title: "육아휴직 급여 계산기 (2026) · 6+6 부모육아휴직제 월별 수령액",
    shortTitle: "육아휴직 급여 계산기",
    description:
      "월 통상임금과 휴직 기간을 넣으면 몇 개월째에 얼마를 받는지 한 달씩 계산하고, 6+6 부모육아휴직제로 부부가 함께 쓰면 얼마나 더 받는지까지 알려 드려요.",
    emoji: "👶",
  },
  {
    slug: "year-end-tax",
    title: "연말정산 계산기",
    shortTitle: "연말정산 계산기",
    description:
      "총급여와 신용카드·의료비·교육비·기부금·연금저축·주택자금 등 각종 공제 항목을 입력하면 예상 환급액(또는 추가납부액)을 계산합니다.",
    emoji: "🧮",
  },
  {
    slug: "acquisition-tax",
    title: "아파트 취득세 계산기",
    shortTitle: "취득세 계산기",
    description:
      "취득가격·취득원인·보유주택수를 입력하면 2026년 기준 아파트 취득세·지방교육세·농어촌특별세를 계산합니다.",
    emoji: "🏢",
  },
];

export function getTool(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

export const siteConfig = {
  name: "리치머니메이커",
  domain: "richmoney-maker.kr",
  url: "https://richmoney-maker.kr",
  description: "내 월급, 퇴직금, 보험료가 정확히 얼마 남을까? 실수령액 계산기 허브",
  /**
   * 문의/개인정보처리방침 페이지에 공개로 노출되는 연락처.
   * TODO: 도메인 이메일(예: contact@richmoney-maker.kr)이 준비되면 이 값만 바꾸면 됩니다.
   */
  contactEmail: "contact@richmoney-maker.kr",
  /** Google Analytics 4 측정 ID */
  gaMeasurementId: "G-FK11LNQ1C9",
  /** Google 애드센스 게시자 ID */
  adsensePublisherId: "ca-pub-4652077022263362",
};
