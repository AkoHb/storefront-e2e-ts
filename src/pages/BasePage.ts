import { Page, expect } from "@playwright/test";

export const createBasePage = (page: Page) => {
    const toastAlert = page.getByRole("alert");

    return {
        page,
        locators: {
            toastAlert,
        },
        async goto(path: string): Promise<void> {
            await page.goto(path, { waitUntil: "domcontentloaded" });
        },
        async expectUrl(urlOrRegex: string | RegExp): Promise<void> {
            await expect(page).toHaveURL(urlOrRegex);
        },
        async expectAlertText(text: string | RegExp): Promise<void> {
            await expect(toastAlert).toContainText(text);
        },
    };
};

export type BasePage = ReturnType<typeof createBasePage>;
