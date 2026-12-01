import { z, ZodTypeAny } from "zod";
import { get_schema } from "../zod_base";
import { ReqResContract, HttpStatusCode } from "./req_res";

// Collect Status Codes from ReqResContract
const validStatuses = Object.values(ReqResContract).map((r) => r.status) as [
    HttpStatusCode,
    ...HttpStatusCode[],
];

// Common srv error object
export const ApiErrorSchema = z
    .object({
        code: get_schema.string(), // as "AUTH_INVALID_TOKEN" or "VALIDATION_ERROR"
        message: get_schema.string(),
        details: z.record(z.string(), z.unknown()).optional(),
    })
    .strict();

// Pagination Meta
export const PaginationMetaSchema = z
    .object({
        total: get_schema.pos_int(),
        page: get_schema.pos_int(),
        limit: get_schema.pos_int(),
        hasNext: z.boolean(),
    })
    .strict();

const status_schema = z.union(
                    validStatuses.map((s) => z.literal(s)) as [
                        z.ZodLiteral<HttpStatusCode>,
                        z.ZodLiteral<HttpStatusCode>,
                        ...z.ZodLiteral<HttpStatusCode>[],
                    ],
                );

// Дженерик-обертка для любого ответа API (Envelope)
export const createApiEnvelopeSchema = <T extends ZodTypeAny>(dataSchema: T) =>
    z.discriminatedUnion("success", [
        // isSuccess: true
        z
            .object({
                success: z.literal(true),
                status: status_schema,
                data: dataSchema,
                error: z.null().optional(),
                timestamp: get_schema.date_iso8601().optional(),
            })
            .strict(),

        // isSuccess: false
        z
            .object({
                success: z.literal(false),
                status: status_schema,
                data: z.null(),
                error: ApiErrorSchema,
                timestamp: get_schema.date_iso8601().optional(),
            })
            .strict(),
    ]);

//
export const createPaginatedDataSchema = <T extends ZodTypeAny>(itemSchema: T) =>
    z
        .object({
            items: z.array(itemSchema),
            meta: PaginationMetaSchema,
        })
        .strict();

// Reusable TypeScript-types
export type ApiError = z.infer<typeof ApiErrorSchema>;
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;
export type ApiEnvelope<T> =
    | {
          success: true;
          status: HttpStatusCode;
          data: T;
          error?: null;
          timestamp?: string;
      }
    | {
          success: false;
          status: HttpStatusCode;
          data: null;
          error: ApiError;
          timestamp?: string;
      };
