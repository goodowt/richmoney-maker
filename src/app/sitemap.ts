import type { MetadataRoute } from "next";
import { tools, siteConfig } from "@/lib/tools";
import { SALARY_AMOUNTS_MAN, salaryAmountPath } from "@/lib/calculators/salary-amounts";
import {
  MONTHLY_SALARY_AMOUNTS_MAN,
  MONTHLY_SALARY_TABLE_PATH,
  monthlySalaryAmountPath,
} from "@/lib/calculators/monthly-salary-amounts";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteConfig.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${siteConfig.url}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteConfig.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteConfig.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const calculatorPages: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${siteConfig.url}/calculators/${tool.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const salaryAmountPages: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.url}/calculators/salary/table`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...SALARY_AMOUNTS_MAN.map((man) => ({
      url: `${siteConfig.url}${salaryAmountPath(man)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  const monthlySalaryPages: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.url}${MONTHLY_SALARY_TABLE_PATH}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...MONTHLY_SALARY_AMOUNTS_MAN.map((man) => ({
      url: `${siteConfig.url}${monthlySalaryAmountPath(man)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  return [...staticPages, ...calculatorPages, ...salaryAmountPages, ...monthlySalaryPages];
}
