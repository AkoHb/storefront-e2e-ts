import { Page, expect } from "@playwright/test";
import { createBasePage } from "./BasePage";
import { LoginRequest, VerifyOtpRequest } from "../../shared/contracts/auth.contract";

export const createLoginPage = (page: Page) => {
    const base = createBasePage(page);

    const emailInput = page.getByLabel(/email/i);
    const passwordInput = page.getByLabel(/password/i);
    const submitButton = page.getByRole("button", { name: /sign in|log in/i });
    const otpInput = page.getByLabel(/otp|verification code/i);
    const verifyOtpButton = page.getByRole("button", { name: /verify|confirm/i });
    const errorMessage = page.getByTestId("auth-error");

    return {
        ...base,
        locators: {
            ...base.locators,
            emailInput,
            passwordInput,
            submitButton,
            otpInput,
            verifyOtpButton,
            errorMessage,
        },
        async open(): Promise<void> {
            await base.goto("/login");
        },
        async login(credentials: LoginRequest): Promise<void> {
            await emailInput.fill(credentials.email);
            await passwordInput.fill(credentials.password);
            await submitButton.click();
        },
        async submitOtp(payload: Pick<VerifyOtpRequest, "otpCode">): Promise<void> {
            await otpInput.fill(payload.otpCode);
            await verifyOtpButton.click();
        },
        async expectLoginError(message?: string | RegExp): Promise<void> {
            await expect(errorMessage).toBeVisible();
            if (message) {
                await expect(errorMessage).toContainText(message);
            }
        },
    };
};

export type LoginPage = ReturnType<typeof createLoginPage>;
