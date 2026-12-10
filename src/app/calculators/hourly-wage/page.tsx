import { CalculatorShell } from "@/components/calculator-shell";
import { HourlyWageCalculatorForm } from "@/components/calculators/hourly-wage-calculator-form";
import { HourlyWageInfoSections } from "@/components/calculators/hourly-wage-info";
import { FaqSection } from "@/components/calculators/faq-section";
import { AdUnit } from "@/components/ad-unit";
import { adSlots } from "@/lib/ad-slots";
import { hourlyWageFaq } from "@/lib/calculators/faq";
import { getTool } from "@/lib/tools";
import { buildToolMetadata } from "@/lib/metadata";

const tool = getTool("hourly-wage")!;

export const metadata = buildToolMetadata(tool);

export default function HourlyWageCalculatorPage() {
  return (
    <CalculatorShell activeSlug="hourly-wage">
      <HourlyWageCalculatorForm />
      <AdUnit slot={adSlots.afterResult} />
      <HourlyWageInfoSections />
      <FaqSection items={hourlyWageFaq} />
      <AdUnit slot={adSlots.pageBottom} />
    </CalculatorShell>
  );
}
