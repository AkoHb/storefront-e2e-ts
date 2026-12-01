import { Route } from "@playwright/test";
import { ApiEnvelope, ApiError } from "../../shared/contracts/common.contract";
import { ReqResContract, ReqResKey } from "../../shared/contracts/req_res";

const getBody = <T = null>(body: ApiEnvelope<T>) => ({
    status: body.status,
    contentType: "application/json",
    body: JSON.stringify(body),
});

export const mockEnvelope = {
    success<T>(data: T, contractKey: ReqResKey = "Ok"): ApiEnvelope<T> {
        const meta = ReqResContract[contractKey];
        return {
            success: true,
            status: meta.status,
            data,
            error: null,
            timestamp: new Date().toISOString(),
        };
    },

    error(
        contractKey: ReqResKey = "BadRequest",
        customMessage?: string,
        details?: Record<string, unknown>,
    ): ApiEnvelope<null> {
        const meta = ReqResContract[contractKey];
        const errorPayload: ApiError = {
            code: contractKey.toUpperCase(),
            message: customMessage ?? meta.description,
            ...(details ? { details } : {}),
        };

        return {
            success: false,
            status: meta.status,
            data: null,
            error: errorPayload,
            timestamp: new Date().toISOString(),
        };
    },

    async fulfillSuccess<T>(
        route: Route,
        data: T,
        contractKey: ReqResKey = "Ok",
    ): Promise<void> {
        await route.fulfill(getBody(mockEnvelope.success(data, contractKey)));
    },

    async fulfillError(
        route: Route,
        contractKey: ReqResKey = "InternalServerError",
        customMessage?: string,
    ): Promise<void> {
        await route.fulfill(
            getBody(mockEnvelope.error(contractKey, customMessage)),
        );
    },
};
