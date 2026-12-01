import { z } from "zod";
import { NUMBER_ABS_LIM } from "../constants";

// Tiny helper to manage base cases
export const get_schema = {
    // Strings
    id: () => z.union([z.string().uuid(), get_schema.pos_int()]),
    jwt: () =>
        get_schema
            .string()
            .regex(
                /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/,
                "Invalid JWT format",
            ),
    url: () => get_schema.string().url(),
    uuid: () => z.string().uuid("Invalid UUID format"),
    email: () => get_schema.string().email(),
    string: () =>
        z
            .string()
            .trim()
            .min(1, "String can not be empty.")
            .max(400 * 1000, "String can not be longer than 400_000 chars."),
    password: () =>
        z
            .string()
            .min(8, "Password must be at least 8 chars")
            .max(128, "Password is too long"),
    date_iso8601: () => get_schema.string().datetime({ offset: true }),
    currency_iso: () =>
        z
            .string()
            .regex(
                /^[A-Z]{3}$/,
                "Currency must be 3-letter ISO code (e.g. USD, EUR)",
            ),

    // Numbers
    price: () =>
        get_schema
            .positive()
            .refine(
                (val) => Math.abs(Math.round(val * 100) - val * 100) < 1e-7,
                {
                    message: "Price must have at most 2 decimal places.",
                },
            ),
    number: () =>
        z
            .number()
            .min(-NUMBER_ABS_LIM, "Number value less than -2**32 - 1")
            .max(NUMBER_ABS_LIM, "Number value greater than 2**32 - 1"),
    pos_int: () => get_schema.positive().int("Passed value not a int"),
    otp_code: () => z.string().regex(/^\d{6}$/, "OTP code must be 6 digits"),
    positive: () =>
        z
            .number()
            .min(0, "Number value less than zero")
            .max(NUMBER_ABS_LIM, "Number value greater than 2**32 - 1"),
    //
    user_role: () =>
        z.enum(["customer", "admin", "manager"], {
            message: "Unsupported user role.",
        }),
    order_status: () =>
        z.enum([
            "PENDING",
            "PAID",
            "PROCESSING",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED",
        ]),
    //
    headers: () =>
        z
            .record(
                z
                    .string()
                    .min(2, "Req/res header key shorter than 2 chars.")
                    .max(128, "Req/res header key longer than 128 chars."),
                z.union([
                    z.string().max(8192, "Header value is too long."),
                    z.array(z.string().max(8192)),
                ]),
            )
            .refine(
                (record) => {
                    const count = Object.keys(record).length;
                    return count >= 4 && count <= 128;
                },
                {
                    message:
                        "Headers must contain keys count between 4 and 128.",
                },
            ),

    body: () =>
        z
            .record(
                z
                    .string()
                    .min(1, "Req/res body key shorter than 1 chars.")
                    .max(512, "Req/res body key longer than 512 chars."),
                z.unknown(),
            )
            .refine(
                (record) => {
                    const count = Object.keys(record).length;
                    return count <= 1024;
                },
                {
                    message:
                        "Body must contain keys count less than or equal to 1024.",
                },
            ),
    json_record: () => z.record(z.string(), z.unknown()),
};
