// shared/contracts/order.contract.ts
import { z } from 'zod';

// Единые лимиты, чтобы фронт, бэк и тесты брали цифры из одного места
export const ORDER_LIMITS = {
  PROMO_CODE_MIN: 3,
  PROMO_CODE_MAX: 16,
  COMMENT_MAX_LENGTH: 250,
  MAX_ITEMS_PER_ORDER: 20,
} as const;

// Единая схема запроса на создание заказа
export const CreateOrderRequestSchema = z
  .object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(ORDER_LIMITS.MAX_ITEMS_PER_ORDER),
    promoCode: z
      .string()
      .min(ORDER_LIMITS.PROMO_CODE_MIN)
      .max(ORDER_LIMITS.PROMO_CODE_MAX)
      .optional(),
    comment: z.string().max(ORDER_LIMITS.COMMENT_MAX_LENGTH).optional(),
  })
  .strict(); // молча режет любые лишние/опечатанные поля

// Автоматически выводим TS-тип для фронта, бэка и тестов
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;
