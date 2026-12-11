import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/requireAdmin";
import { toDbEnum } from "@/lib/dbEnum";
import { isRecordNotFound, isUniqueViolation } from "@/lib/prisma-errors";
import { fail, ok, Result } from "@/lib/result";
import { getActiveProductForRfq } from "@/features/products/server/service";
import { rfqSubmissionSchema, RfqFields, RfqResult } from "../schema";
import { rfqStatuses, RfqRecord, RfqStatus } from "../types";
import { toRfqRecord } from "./mappers";
import { countRfqsGroupedByStatus, findRfqById, findRfqPage, insertRfq, updateRfqById } from "./repository";
import { sendRfqNotification } from "./notify";

const MIN_FILL_MS = 2000;

export function makeReference(now = new Date()): string {
  const ymd = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
  return `RFQ-${ymd}-${rand}`;
}

type NewRfq = {
  data: RfqFields;
  locale: string;
  product: { id: string; slug: string; name: string };
};

export async function saveRfqWithReference({ data, locale, product }: NewRfq, generate: () => string = makeReference, maxAttempts = 5) {
  for (let attempt = 1; ; attempt++) {
    const reference = generate();
    try {
      return await insertRfq({
        reference,
        fullName: data.fullName,
        company: data.company,
        email: data.email,
        phone: data.phone,
        country: data.country,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        volume: data.volume,
        incoterm: data.incoterm,
        frequency: toDbEnum(data.frequency) as Prisma.RfqUncheckedCreateInput["frequency"],
        paymentTerms: toDbEnum(data.paymentTerms) as Prisma.RfqUncheckedCreateInput["paymentTerms"],
        message: data.message,
        locale,
      });
    } catch (error) {
      if (isUniqueViolation(error) && attempt < maxAttempts) continue;
      throw error;
    }
  }
}

export async function processRfq(raw: unknown): Promise<RfqResult> {
  try {
    const parsed = rfqSubmissionSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, code: "invalid" };
    const { website, elapsedMs, locale, ...data } = parsed.data;

    if (website || elapsedMs < MIN_FILL_MS) return { ok: true, reference: "RFQ-RECEIVED" };

    const product = await getActiveProductForRfq(data.product);
    if (!product) return { ok: false, code: "invalid" };

    const saved = await saveRfqWithReference({
      data,
      locale,
      product: { id: product.id, slug: product.slug, name: product.name.en },
    });

    try {
      await sendRfqNotification({
        reference: saved.reference,
        productName: product.name.en,
        locale,
        data,
      });
    } catch (error) {
      console.error(`[RFQ] ${saved.reference} saved, but the notification failed`, error);
    }

    return { ok: true, reference: saved.reference };
  } catch (error) {
    console.error("[RFQ] failed to process inquiry", error);
    return { ok: false, code: "server" };
  }
}

export type RfqListQuery = {
  status?: RfqStatus;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type RfqListResult = {
  items: RfqRecord[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export async function listRfqs(query: RfqListQuery = {}): Promise<RfqListResult> {
  await requireAdmin();

  const pageSize = Math.min(Math.max(Math.trunc(query.pageSize ?? DEFAULT_PAGE_SIZE) || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
  const requested = Math.max(Math.trunc(query.page ?? 1) || 1, 1);

  let { rows, total } = await findRfqPage({
    status: query.status,
    search: query.search,
    skip: (requested - 1) * pageSize,
    take: pageSize,
  });

  const pageCount = Math.max(Math.ceil(total / pageSize), 1);
  let page = requested;
  if (requested > pageCount) {
    page = pageCount;
    ({ rows, total } = await findRfqPage({
      status: query.status,
      search: query.search,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  }

  return { items: rows.map(toRfqRecord), total, page, pageSize, pageCount };
}

export async function getRfqById(id: string): Promise<RfqRecord | null> {
  await requireAdmin();
  const row = await findRfqById(id);
  return row ? toRfqRecord(row) : null;
}

export async function countRfqsByStatus(): Promise<Record<RfqStatus, number>> {
  await requireAdmin();
  const grouped = await countRfqsGroupedByStatus();
  return Object.fromEntries(rfqStatuses.map((status) => [status, grouped[toDbEnum(status)] ?? 0])) as Record<RfqStatus, number>;
}

export async function updateRfqPipeline(id: string, input: { status: RfqStatus; internalNote: string }): Promise<Result<{ id: string }>> {
  await requireAdmin();

  const note = input.internalNote.trim();
  try {
    await updateRfqById(id, {
      status: toDbEnum(input.status) as Prisma.RfqUpdateInput["status"],
      internalNote: note === "" ? null : note,
    });
    return ok({ id });
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", "Inquiry not found.");
    throw error;
  }
}

export type { RfqRecord };
