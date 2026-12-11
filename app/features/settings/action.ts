"use server";

import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/withPermission";
import { revalidatePath } from "next/cache";

export async function getCommissionSettings() {
  await requirePermission("VIEW_USERS");
  const settings = await prisma.commissionSettings.findUnique({ where: { id: 1 } });
  return {
    lowRate: Number(settings?.lowRate ?? 7),
    highRate: Number(settings?.highRate ?? 10),
    commissionThreshold: Number(settings?.commissionThreshold ?? 500_000),
  };
}

function hasAtMostTwoDecimals(value: number) {
  return Math.abs(value - Math.round(value * 100) / 100) < 1e-9;
}

export async function saveCommissionSettings(lowPercent: number, highPercent: number, commissionThreshold: number) {
  await requirePermission("UPDATE_USERS");
  if (![lowPercent, highPercent].every((value) => Number.isFinite(value) && value >= 0 && value <= 100 && hasAtMostTwoDecimals(value))) {
    throw new Error("Rates must be between 0 and 100 percent, with at most two decimal places");
  }
  if (!Number.isFinite(commissionThreshold) || commissionThreshold <= 0 || commissionThreshold > 9_999_999_999.99 || !hasAtMostTwoDecimals(commissionThreshold)) {
    throw new Error("Commission threshold must be positive and have at most two decimal places");
  }
  await prisma.commissionSettings.upsert({
    where: { id: 1 },
    create: { id: 1, lowRate: lowPercent, highRate: highPercent, commissionThreshold },
    update: { lowRate: lowPercent, highRate: highPercent, commissionThreshold },
  });
  revalidatePath("/features/settings");
  revalidatePath("/features/hr/ho-payroll");
}
