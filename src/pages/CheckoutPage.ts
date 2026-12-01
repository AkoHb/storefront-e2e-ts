import { Page, expect } from "@playwright/test";
import { createBasePage } from "./BasePage";
import { ShippingAddress } from "../../shared/contracts/order.contract";

export const createCheckoutPage = (page: Page) => {
    const base = createBasePage(page);

    const countryInput = page.getByLabel(/country/i);
    const cityInput = page.getByLabel(/city/i);
    const streetInput = page.getByLabel(/street|address/i);
    const zipCodeInput = page.getByLabel(/zip|postal/i);
    const promoCodeInput = page.getByLabel(/promo/i);
    const placeOrderButton = page.getByRole("button", { name: /place order|pay/i });
    const orderConfirmationBanner = page.getByTestId("order-confirmation");
    const retryButton = page.getByRole("button", { name: /try again|retry/i });

    return {
        ...base,
        locators: {
            ...base.locators,
            countryInput,
            cityInput,
            streetInput,
            zipCodeInput,
            promoCodeInput,
            placeOrderButton,
            orderConfirmationBanner,
            retryButton,
        },
        async open(): Promise<void> {
            await base.goto("/checkout");
        },
        async fillShippingAddress(address: ShippingAddress): Promise<void> {
            await countryInput.fill(address.country);
            await cityInput.fill(address.city);
            await streetInput.fill(address.street);
            await zipCodeInput.fill(address.zipCode);
        },
        async submitOrder(promoCode?: string): Promise<void> {
            if (promoCode) {
                await promoCodeInput.fill(promoCode);
            }
            await placeOrderButton.click();
        },
        async expectOrderSuccess(orderId?: string): Promise<void> {
            await expect(orderConfirmationBanner).toBeVisible();
            if (orderId) {
                await expect(orderConfirmationBanner).toContainText(orderId);
            }
        },
    };
};

export type CheckoutPage = ReturnType<typeof createCheckoutPage>;
