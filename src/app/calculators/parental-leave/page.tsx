import { CalculatorShell } from "@/components/calculator-shell";
import { ParentalLeaveCalculatorForm } from "@/components/calculators/parental-leave-calculator-form";
import { ParentalLeaveInfoSections } from "@/components/calculators/parental-leave-info";
import { FaqSection } from "@/components/calculators/faq-section";
import { AdUnit } from "@/components/ad-unit";
import { adSlots } from "@/lib/ad-slots";
import { parentalLeaveFaq } from "@/lib/calculators/faq";
import { getTool } from "@/lib/tools";
import { buildToolMetadata } from "@/lib/metadata";

const tool = getTool("parental-leave")!;

export const metadata = buildToolMetadata(tool);

export default function ParentalLeaveCalculatorPage() {
  return (
    <CalculatorShell activeSlug="parental-leave">
      <ParentalLeaveCalculatorForm />
      <AdUnit slot={adSlots.afterResult} />
      <ParentalLeaveInfoSections />
      <FaqSection items={parentalLeaveFaq} />
      <AdUnit slot={adSlots.pageBottom} />
    </CalculatorShell>
  );
}
