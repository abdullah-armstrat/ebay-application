const { z } = require("zod");

const buyerAccountCreateSchema = z.object({
  name: z.string().min(2).max(80),
});

const bulkOrdersSchema = z.object({
  buyer_account: z.string().min(1),
  order_numbers: z.array(z.string().min(5)).min(1),
});

const claimSchema = z.object({
  buyer_account: z.string().min(1),
  claimed_by: z.string().min(1),
  limit: z.number().int().min(1).max(200),
});

const reportSchema = z.object({
  state: z.enum(["pending", "parsed", "failed", "skipped"]).or(z.string().min(1)),
  status_log: z.string().optional().nullable(),
  listings: z.array(z.any()).optional(),
});

module.exports = {
  buyerAccountCreateSchema,
  bulkOrdersSchema,
  claimSchema,
  reportSchema,
};
