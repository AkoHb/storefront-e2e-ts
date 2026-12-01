import { z } from "zod";
import { get_schema } from "../zod_base";
import {
    createApiEnvelopeSchema,
    createPaginatedDataSchema,
} from "./common.contract";

let orderSchema = get_schema.order_status();

// Order item
export const OrderItemSchema = z
    .object({
        productId: get_schema.id(),
        title: get_schema.string(),
        quantity: get_schema.pos_int().min(1, "Quantity must be at least 1"),
        unitPrice: get_schema.price(),
    })
    .strict();

// Delivery details
export const ShippingAddressSchema = z
    .object({
        country: get_schema.string(),
        city: get_schema.string(),
        street: get_schema.string(),
        zipCode: get_schema.string(),
    })
    .strict();

// POST /api/orders
export const CreateOrderRequestSchema = z
    .object({
        items: z
            .array(
                z
                    .object({
                        productId: get_schema.id(),
                        quantity: get_schema.pos_int().min(1),
                    })
                    .strict(),
            )
            .min(1, "Order must contain at least 1 item"),
        currency: get_schema.currency_iso(),
        shippingAddress: ShippingAddressSchema,
        promoCode: get_schema.string().optional(),
    })
    .strict();

// Order
export const OrderSchema = z
    .object({
        id: get_schema.id(),
        userId: get_schema.id(),
        status: orderSchema,
        items: z.array(OrderItemSchema).min(1),
        totalAmount: get_schema.price(),
        currency: get_schema.currency_iso(),
        shippingAddress: ShippingAddressSchema,
        createdAt: get_schema.date_iso8601(),
        updatedAt: get_schema.date_iso8601(),
    })
    .strict();

// API Contracts
export const OrderResponseSchema = createApiEnvelopeSchema(OrderSchema);
export const OrderListResponseSchema = createApiEnvelopeSchema(
    createPaginatedDataSchema(OrderSchema),
);

// Fabrics and Page Objects types
export type OrderStatus = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof OrderItemSchema>;
export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type OrderResponse = z.infer<typeof OrderResponseSchema>;
export type OrderListResponse = z.infer<typeof OrderListResponseSchema>;
