export type ReqRes = {
    status: number;
    description: string;
    isSuccess: boolean; 
};

export const ReqResContract = {
    // 2xx Success
    Ok: { status: 200, description: "OK", isSuccess: true },
    Created: { status: 201, description: "Resource created", isSuccess: true },
    Accepted: { status: 202, description: "Accepted for processing", isSuccess: true },
    NoContent: { status: 204, description: "No content", isSuccess: true },

    // 4xx Client Errors
    BadRequest: { status: 400, description: "Bad request / validation failed", isSuccess: false },
    Unauthorized: { status: 401, description: "Authentication required or token invalid", isSuccess: false },
    Forbidden: { status: 403, description: "Insufficient permissions", isSuccess: false },
    NotFound: { status: 404, description: "Resource not found", isSuccess: false },
    Conflict: { status: 409, description: "Resource conflict / duplicate", isSuccess: false },
    UnprocessableEntity: { status: 422, description: "Semantic validation error", isSuccess: false },
    TooManyRequests: { status: 429, description: "Rate limit exceeded", isSuccess: false },

    // 5xx Server Errors
    InternalServerError: { status: 500, description: "Internal server error", isSuccess: false },
    ServiceUnavailable: { status: 503, description: "Service temporarily unavailable", isSuccess: false },
} as const satisfies Record<string, ReqRes>;

export type ReqResKey = keyof typeof ReqResContract;
export type HttpStatusCode = (typeof ReqResContract)[ReqResKey]["status"];
