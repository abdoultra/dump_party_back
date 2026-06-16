import { z } from "zod";

export const providerDashboardSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    period: z.enum(["7d", "30d", "90d", "all"]).default("30d"),
  }),
});

