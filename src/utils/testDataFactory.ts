import { randomUUID } from "node:crypto";
import {
    User,
    LoginRequest,
    VerifyOtpRequest,
    AuthTokensData,
} from "../../shared/contracts/auth.contract";
import {
    CreateOrderRequest,
    Order,
    OrderItem,
    ShippingAddress,
} from "../../shared/contracts/order.contract";
import { PaginationMeta } from "../../shared/contracts/common.contract";
import { ReqResContract, ReqResKey } from "../../shared/contracts/req_res";

const uniqueTag = () => randomUUID().slice(0, 8);

// DDT-cases (positive and negative)
export type DdtCase<TPayload> = {
    caseName: string;
    payload: TPayload;
    expectedContract: ReqResKey;
    expectedStatus: number;
};

// Fake valid JWT (3 base64url segments)
const createFakeJwt = (): string => {
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
        JSON.stringify({ sub: randomUUID(), iat: Math.floor(Date.now() / 1000) }),
    ).toString("base64url");
    const signature = Buffer.from(randomUUID()).toString("base64url");
    return `${header}.${payload}.${signature}`;
};

// Destructor. Edit fields and values
const buildNegativeCases = <T extends Record<string, unknown>>(
    baseFactory: () => T,
    mutations: Array<{
        caseName: string;
        mutate: (draft: Record<string, unknown>) => void;
        expectedContract?: ReqResKey;
    }>,
): DdtCase<Record<string, unknown>>[] => {
    return mutations.map(({ caseName, mutate, expectedContract = "BadRequest" }) => {
        const draft: Record<string, unknown> = structuredClone(baseFactory());
        mutate(draft);
        return {
            caseName,
            payload: draft,
            expectedContract,
            expectedStatus: ReqResContract[expectedContract].status,
        };
    });
};

export const testDataFactory = {
    // ==========================================
    // 1. AUTH BUILDERS
    // ==========================================
    user(overrides: Partial<User> = {}): User {
        return {
            id: randomUUID(),
            email: `user.${uniqueTag()}@example.test`,
            name: `Test User ${uniqueTag()}`,
            role: "customer",
            isVerified: true,
            createdAt: new Date().toISOString(),
            ...overrides,
        };
    },

    loginRequest(overrides: Partial<LoginRequest> = {}): LoginRequest {
        return {
            email: `user.${uniqueTag()}@example.test`,
            password: `Str0ngPass!_${uniqueTag()}`,
            ...overrides,
        };
    },

    verifyOtpRequest(overrides: Partial<VerifyOtpRequest> = {}): VerifyOtpRequest {
        return {
            email: `user.${uniqueTag()}@example.test`,
            otpCode: String(Math.floor(100000 + Math.random() * 900000)),
            ...overrides,
        };
    },

    authTokens(overrides: Partial<AuthTokensData> = {}): AuthTokensData {
        return {
            accessToken: createFakeJwt(),
            refreshToken: createFakeJwt(),
            expiresIn: 3600,
            user: testDataFactory.user(),
            ...overrides,
        };
    },

    // ==========================================
    // 2. ORDER & COMMON BUILDERS
    // ==========================================
    shippingAddress(overrides: Partial<ShippingAddress> = {}): ShippingAddress {
        return {
            country: "Sweden",
            city: "Stockholm",
            street: "Sveavagen 44",
            zipCode: "11134",
            ...overrides,
        };
    },

    orderItem(overrides: Partial<OrderItem> = {}): OrderItem {
        return {
            productId: randomUUID(),
            title: `Test Product ${uniqueTag()}`,
            quantity: 1,
            unitPrice: 49.99,
            ...overrides,
        };
    },

    createOrderRequest(overrides: Partial<CreateOrderRequest> = {}): CreateOrderRequest {
        return {
            items: [{ productId: randomUUID(), quantity: 2 }],
            currency: "EUR",
            shippingAddress: testDataFactory.shippingAddress(),
            ...overrides,
        };
    },

    order(overrides: Partial<Order> = {}): Order {
        const items = overrides.items ?? [testDataFactory.orderItem({ quantity: 2, unitPrice: 50 })];
        const totalAmount = Number(
            items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2),
        );
        const now = new Date().toISOString();

        return {
            id: randomUUID(),
            userId: randomUUID(),
            status: "PENDING",
            items,
            totalAmount,
            currency: "EUR",
            shippingAddress: testDataFactory.shippingAddress(),
            createdAt: now,
            updatedAt: now,
            ...overrides,
        };
    },

    paginatedList<T>(
        itemFactory: (index: number) => T,
        count: number = 5,
        page: number = 1,
        limit: number = 10,
    ): { items: T[]; meta: PaginationMeta } {
        const items = Array.from({ length: count }, (_, idx) => itemFactory(idx));
        return {
            items,
            meta: {
                total: count,
                page,
                limit,
                hasNext: count > page * limit,
            },
        };
    },

    // ==========================================
    // 3. DDT MATRIX GENERATORS
    // ==========================================
    ddt: {
        loginNegativeCases(): DdtCase<Record<string, unknown>>[] {
            return buildNegativeCases(
                () => testDataFactory.loginRequest(),
                [
                    {
                        caseName: "empty email string",
                        mutate: (d) => {
                            d.email = "";
                        },
                    },
                    {
                        caseName: "malformed email without domain",
                        mutate: (d) => {
                            d.email = "broken-email@";
                        },
                    },
                    {
                        caseName: "missing password field",
                        mutate: (d) => {
                            delete d.password;
                        },
                    },
                    {
                        caseName: "password shorter than 8 chars (boundary: 7)",
                        mutate: (d) => {
                            d.password = "1234567";
                        },
                    },
                    {
                        caseName: "SQL injection payload in email",
                        mutate: (d) => {
                            d.email = "' OR 1=1 --@example.test";
                        },
                    },
                    {
                        caseName: "unexpected extra field (strict contract check)",
                        mutate: (d) => {
                            d.isAdmin = true;
                        },
                    },
                ],
            );
        },

        createOrderNegativeCases(): DdtCase<Record<string, unknown>>[] {
            return buildNegativeCases(
                () => testDataFactory.createOrderRequest(),
                [
                    {
                        caseName: "empty items array",
                        mutate: (d) => {
                            d.items = [];
                        },
                    },
                    {
                        caseName: "zero item quantity (boundary: 0)",
                        mutate: (d) => {
                            d.items = [{ productId: randomUUID(), quantity: 0 }];
                        },
                    },
                    {
                        caseName: "negative item quantity (-1)",
                        mutate: (d) => {
                            d.items = [{ productId: randomUUID(), quantity: -1 }];
                        },
                    },
                    {
                        caseName: "float item quantity (1.5)",
                        mutate: (d) => {
                            d.items = [{ productId: randomUUID(), quantity: 1.5 }];
                        },
                    },
                    {
                        caseName: "invalid currency code (lowercase eur)",
                        mutate: (d) => {
                            d.currency = "eur";
                        },
                    },
                    {
                        caseName: "unsupported currency length (EURO)",
                        mutate: (d) => {
                            d.currency = "EURO";
                        },
                    },
                    {
                        caseName: "missing shippingAddress object",
                        mutate: (d) => {
                            delete d.shippingAddress;
                        },
                    },
                    {
                        caseName: "empty city in shippingAddress",
                        mutate: (d) => {
                            (d.shippingAddress as Record<string, unknown>).city = "   ";
                        },
                    },
                ],
            );
        },
    },
};
