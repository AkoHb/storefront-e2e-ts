import { z } from "zod";
import { get_schema } from "../zod_base";
import { createApiEnvelopeSchema } from "./common.contract";

let userRoleSchema = get_schema.user_role();

// User profile
export const UserSchema = z
    .object({
        id: get_schema.id(),
        email: get_schema.email(),
        name: get_schema.string(),
        role: userRoleSchema,
        isVerified: z.boolean(),
        createdAt: get_schema.date_iso8601(),
    })
    .strict();

// Login (email + password)
export const LoginRequestSchema = z
    .object({
        email: get_schema.email(),
        password: get_schema.password(),
    })
    .strict();

// OTP check
export const VerifyOtpRequestSchema = z
    .object({
        email: get_schema.email(),
        otpCode: get_schema.otp_code(),
    })
    .strict();

// Success auth
export const AuthTokensDataSchema = z
    .object({
        accessToken: get_schema.jwt(),
        refreshToken: get_schema.jwt(),
        expiresIn: get_schema.pos_int(),
        user: UserSchema,
    })
    .strict();

// API Contracts
export const LoginResponseSchema = createApiEnvelopeSchema(AuthTokensDataSchema);
export const MeResponseSchema = createApiEnvelopeSchema(UserSchema);

// Fabrics and Page Objects types
export type UserRole = z.infer<typeof userRoleSchema>;
export type User = z.infer<typeof UserSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type VerifyOtpRequest = z.infer<typeof VerifyOtpRequestSchema>;
export type AuthTokensData = z.infer<typeof AuthTokensDataSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type MeResponse = z.infer<typeof MeResponseSchema>;
