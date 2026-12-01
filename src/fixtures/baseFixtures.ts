import { test as base, expect, APIResponse } from "@playwright/test";
import { ZodType } from "zod";
import { createLoginPage, LoginPage } from "../pages/LoginPage";
import { createCheckoutPage, CheckoutPage } from "../pages/CheckoutPage";
import { mockEnvelope } from "../mocks/apiEnvelope";
import { testDataFactory } from "../utils/testDataFactory";

type CustomFixtures = {
    loginPage: LoginPage;
    checkoutPage: CheckoutPage;
    mocks: typeof mockEnvelope;
    dataFactory: typeof testDataFactory;
    assertContract: <T>(response: APIResponse, schema: ZodType<T>) => Promise<T>;
};

export const test = base.extend<CustomFixtures>({
    loginPage: async ({ page }, use) => {
        await use(createLoginPage(page));
    },

    checkoutPage: async ({ page }, use) => {
        await use(createCheckoutPage(page));
    },

    mocks: async ({}, use) => {
        await use(mockEnvelope);
    },

    dataFactory: async ({}, use) => {
        await use(testDataFactory);
    },

    assertContract: async ({}, use) => {
        const validate = async <T>(response: APIResponse, schema: ZodType<T>): Promise<T> => {
            const rawJson: unknown = await response.json();
            const parsed = schema.safeParse(rawJson);

            if (!parsed.success) {
                const formattedIssues = parsed.error.issues
                    .map((issue) => `• [${issue.path.join(".") || "root"}]: ${issue.message}`)
                    .join("\n");

                throw new Error(
                    `API Contract violation on ${response.url()} (HTTP ${response.status()}):\n${formattedIssues}`,
                );
            }

            return parsed.data;
        };

        await use(validate);
    },
});

export { expect };
