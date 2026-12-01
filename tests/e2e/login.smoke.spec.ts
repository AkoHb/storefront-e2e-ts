import { test } from "../../src/fixtures/baseFixtures";

test.describe("Login E2E Smoke @e2e @smoke", () => {
    test("User can sign in with valid credentials", async ({
        loginPage,
        dataFactory,
    }) => {
        const credentials = dataFactory.loginRequest({
          email: process.env.TEST_USER_EMAIL ?? "test.test@test.test",
            password: process.env.TEST_USER_PASSWORD ?? "qwerty_qwerty_qwerty",
        });

        await loginPage.open();
        await loginPage.login(credentials);
        await loginPage.expectUrl(/\/dashboard|\/orders/);
    });

    test("User sees validation alert on invalid credentials", async ({
        loginPage,
        dataFactory,
    }) => {
        const invalidUser = dataFactory.loginRequest({
            password: "InvalidPassword123!",
        });

        await loginPage.open();
        await loginPage.login(invalidUser);
        await loginPage.expectLoginError();
    });
});
