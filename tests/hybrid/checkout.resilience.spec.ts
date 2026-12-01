import { test } from "../../src/fixtures/baseFixtures";

test.describe("Checkout Resilience & Recovery @hybrid", () => {
    test("Checkout gracefully handles 503 error and recovers on retry", async ({
        page,
        checkoutPage,
        mocks,
        dataFactory,
    }) => {
        const address = dataFactory.shippingAddress();
        const createdOrder = dataFactory.order({
            status: "PENDING",
            shippingAddress: address,
        });

        let attempt = 0;

        // First res with 503, second - success
        await page.route("**/api/orders", async (route) => {
            attempt += 1;
            if (attempt === 1) {
                await mocks.fulfillError(
                    route,
                    "ServiceUnavailable",
                    "Payment gateway temporarily unavailable",
                );
                return;
            }
            await mocks.fulfillSuccess(route, createdOrder, "Created");
        });

        await checkoutPage.open();
        await checkoutPage.fillShippingAddress(address);
        await checkoutPage.submitOrder();

        // UI is still alive
        await checkoutPage.expectAlertText(/unavailable|try again/i);

        // Retry and check the order id
        await checkoutPage.locators.retryButton.click();
        await checkoutPage.expectOrderSuccess(String(createdOrder.id));
    });
});
