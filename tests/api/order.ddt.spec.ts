import { test, expect } from "../../src/fixtures/baseFixtures";
import { OrderResponseSchema } from "../../shared/contracts/order.contract";
import { createApiEnvelopeSchema } from "../../shared/contracts/common.contract";
import { ReqResContract } from "../../shared/contracts/req_res";
import { z } from "zod";
import { testDataFactory } from "@utils/testDataFactory";

test.describe("Order API Data-Driven Tests @api @ddt", () => {
    test("POST /api/orders creates order with valid payload", async ({
        request,
        dataFactory,
        assertContract,
    }) => {
        const orderPayload = dataFactory.createOrderRequest();

        const response = await request.post("/api/orders", {
            data: orderPayload,
        });

        expect(response.status()).toBe(ReqResContract.Created.status);

        const body = await assertContract(response, OrderResponseSchema);
        expect(body.success).toBe(true);
        if (body.success) {
            expect(body.data.status).toBe("PENDING");
            expect(body.data.currency).toBe(orderPayload.currency);
        }
    });

    for (const {
        caseName,
        payload,
        expectedStatus,
    } of testDataFactory.ddt.createOrderNegativeCases()) {
        test(`POST /api/orders rejects invalid payload: ${caseName}`, async ({
            request,
            assertContract,
        }) => {
            const response = await request.post("/api/orders", {
                data: payload,
            });

            expect(response.status()).toBe(expectedStatus);

            const ErrorEnvelopeSchema = createApiEnvelopeSchema(z.never());
            const body = await assertContract(response, ErrorEnvelopeSchema);
            expect(body.success).toBe(false);
        });
    }
});
