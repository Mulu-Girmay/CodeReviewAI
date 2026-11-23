export declare const UserRole: {
    readonly DEVELOPER: "DEVELOPER";
    readonly ADMINISTRATOR: "ADMINISTRATOR";
};
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export declare const UserStatus: {
    readonly PENDING_VERIFICATION: "PENDING_VERIFICATION";
    readonly ACTIVE: "ACTIVE";
    readonly DISABLED: "DISABLED";
};
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];
export declare const InputType: {
    readonly PASTE: "PASTE";
    readonly FILE_UPLOAD: "FILE_UPLOAD";
};
export type InputType = (typeof InputType)[keyof typeof InputType];
export declare const ProgrammingLanguage: {
    readonly JAVASCRIPT: "JAVASCRIPT";
    readonly TYPESCRIPT: "TYPESCRIPT";
    readonly PYTHON: "PYTHON";
    readonly JAVA: "JAVA";
    readonly CSHARP: "CSHARP";
    readonly GO: "GO";
};
export type ProgrammingLanguage = (typeof ProgrammingLanguage)[keyof typeof ProgrammingLanguage];
export declare const ReviewStatus: {
    readonly PENDING: "PENDING";
    readonly PROCESSING: "PROCESSING";
    readonly COMPLETED: "COMPLETED";
    readonly FAILED: "FAILED";
    readonly CANCELLED: "CANCELLED";
};
export type ReviewStatus = (typeof ReviewStatus)[keyof typeof ReviewStatus];
export declare const FailureReason: {
    readonly PROVIDERS_UNAVAILABLE: "PROVIDERS_UNAVAILABLE";
    readonly TIMEOUT: "TIMEOUT";
    readonly INVALID_AI_RESPONSE: "INVALID_AI_RESPONSE";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
};
export type FailureReason = (typeof FailureReason)[keyof typeof FailureReason];
export declare const FindingCategory: {
    readonly BUG: "BUG";
    readonly SECURITY: "SECURITY";
    readonly PERFORMANCE: "PERFORMANCE";
    readonly CODE_QUALITY: "CODE_QUALITY";
};
export type FindingCategory = (typeof FindingCategory)[keyof typeof FindingCategory];
export declare const FindingSeverity: {
    readonly CRITICAL: "CRITICAL";
    readonly HIGH: "HIGH";
    readonly MEDIUM: "MEDIUM";
    readonly LOW: "LOW";
    readonly INFO: "INFO";
};
export type FindingSeverity = (typeof FindingSeverity)[keyof typeof FindingSeverity];
export declare const ProviderRequestStatus: {
    readonly SUCCESS: "SUCCESS";
    readonly FAILURE: "FAILURE";
};
export type ProviderRequestStatus = (typeof ProviderRequestStatus)[keyof typeof ProviderRequestStatus];
export declare const ProviderErrorCategory: {
    readonly AUTHENTICATION: "AUTHENTICATION";
    readonly RATE_LIMIT: "RATE_LIMIT";
    readonly TIMEOUT: "TIMEOUT";
    readonly NETWORK: "NETWORK";
    readonly INVALID_RESPONSE: "INVALID_RESPONSE";
    readonly PROVIDER_ERROR: "PROVIDER_ERROR";
    readonly UNKNOWN: "UNKNOWN";
};
export type ProviderErrorCategory = (typeof ProviderErrorCategory)[keyof typeof ProviderErrorCategory];
