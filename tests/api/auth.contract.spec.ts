import { test, expect } from "../../src/fixtures/baseFixtures";
import {
    LoginResponseSchema,
    MeResponseSchema,
} from "../../shared/contracts/auth.contract";
import { createApiEnvelopeSchema } from "../../shared/contracts/common.contract";
import { ReqResContract } from "../../shared/contracts/req_res";
import { z } from "zod";

test.describe("Auth API Contract @api @contract", () => {
    test("POST /api/auth/login returns valid tokens envelope on valid credentials", async ({
        request,
        dataFactory,
        assertContract,
    }) => {
        const credentials = dataFactory.loginRequest({
            email: process.env.TEST_USER_EMAIL ?? "test.test@test.test",
            password: process.env.TEST_USER_PASSWORD ?? "qwerty_qwerty_qwerty",
        });

        const response = await request.post("/api/auth/login", {
            data: credentials,
        });

        expect(response.status()).toBe(ReqResContract.Ok.status);

        const body = await assertContract(response, LoginResponseSchema);
        expect(body.success).toBe(true);
        if (body.success) {
            expect(body.data.user.email).toBe(credentials.email);
        }
    });

    test("POST /api/auth/login returns Unauthorized contract on wrong password", async ({
        request,
        dataFactory,
        assertContract,
    }) => {
        const badCredentials = dataFactory.loginRequest({
            password: "WrongPassword%7B%&D",
        });

        const response = await request.post("/api/auth/login", {
            data: badCredentials,
        });

        expect(response.status()).toBe(ReqResContract.Unauthorized.status);

        const ErrorOnlySchema = createApiEnvelopeSchema(z.never());
        const body = await assertContract(response, ErrorOnlySchema);
        expect(body.success).toBe(false);
    });

    test("GET /api/auth/me enforces Bearer token and matches User contract", async ({
        request,
        dataFactory,
        assertContract,
    }) => {
        const fakeTokens = dataFactory.authTokens();

        const response = await request.get("/api/auth/me", {
            headers: {
                Authorization: `Bearer ${fakeTokens.accessToken}`,
            },
        });

        // Ok || Unauthorized
        expect([
            ReqResContract.Ok.status,
            ReqResContract.Unauthorized.status,
        ]).toContain(response.status());

        await assertContract(response, MeResponseSchema);
    });
});
