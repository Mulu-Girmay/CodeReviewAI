import * as runtime from '@prisma/client/runtime/index-browser';
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: new (secret: never) => typeof runtime.DbNull;
    JsonNull: new (secret: never) => typeof runtime.JsonNull;
    AnyNull: new (secret: never) => typeof runtime.AnyNull;
};
/**
 * Helper for filtering JSON entries that have `null` on the database (empty on the db)
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const DbNull: import("@prisma/client-runtime-utils").DbNullClass;
/**
 * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
/**
 * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
export declare const ModelName: {
    readonly User: "User";
    readonly Review: "Review";
    readonly ReviewSource: "ReviewSource";
    readonly Finding: "Finding";
    readonly ReviewStatusHistory: "ReviewStatusHistory";
    readonly ProviderActivity: "ProviderActivity";
    readonly RefreshToken: "RefreshToken";
    readonly AuditLog: "AuditLog";
    readonly UsageRecord: "UsageRecord";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const UserScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly email: "email";
    readonly passwordHash: "passwordHash";
    readonly role: "role";
    readonly status: "status";
    readonly emailVerifiedAt: "emailVerifiedAt";
    readonly emailVerificationTokenHash: "emailVerificationTokenHash";
    readonly emailVerificationExpiresAt: "emailVerificationExpiresAt";
    readonly passwordResetTokenHash: "passwordResetTokenHash";
    readonly passwordResetExpiresAt: "passwordResetExpiresAt";
    readonly privacyAcceptedAt: "privacyAcceptedAt";
    readonly privacyPolicyVersion: "privacyPolicyVersion";
    readonly authTokenVersion: "authTokenVersion";
    readonly failedLoginCount: "failedLoginCount";
    readonly lockedUntil: "lockedUntil";
    readonly lastLoginAt: "lastLoginAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum];
export declare const ReviewScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly inputType: "inputType";
    readonly fileName: "fileName";
    readonly programmingLanguage: "programmingLanguage";
    readonly status: "status";
    readonly contentHash: "contentHash";
    readonly lineCount: "lineCount";
    readonly attemptCount: "attemptCount";
    readonly summary: "summary";
    readonly provider: "provider";
    readonly model: "model";
    readonly promptVersion: "promptVersion";
    readonly failureReason: "failureReason";
    readonly failureMessage: "failureMessage";
    readonly startedAt: "startedAt";
    readonly finishedAt: "finishedAt";
    readonly expiresAt: "expiresAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type ReviewScalarFieldEnum = (typeof ReviewScalarFieldEnum)[keyof typeof ReviewScalarFieldEnum];
export declare const ReviewSourceScalarFieldEnum: {
    readonly reviewId: "reviewId";
    readonly sourceCode: "sourceCode";
    readonly createdAt: "createdAt";
};
export type ReviewSourceScalarFieldEnum = (typeof ReviewSourceScalarFieldEnum)[keyof typeof ReviewSourceScalarFieldEnum];
export declare const FindingScalarFieldEnum: {
    readonly id: "id";
    readonly reviewId: "reviewId";
    readonly category: "category";
    readonly severity: "severity";
    readonly title: "title";
    readonly description: "description";
    readonly explanation: "explanation";
    readonly lineStart: "lineStart";
    readonly lineEnd: "lineEnd";
    readonly locationUnverified: "locationUnverified";
    readonly recommendation: "recommendation";
    readonly suggestedCode: "suggestedCode";
    readonly createdAt: "createdAt";
};
export type FindingScalarFieldEnum = (typeof FindingScalarFieldEnum)[keyof typeof FindingScalarFieldEnum];
export declare const ReviewStatusHistoryScalarFieldEnum: {
    readonly id: "id";
    readonly reviewId: "reviewId";
    readonly previousStatus: "previousStatus";
    readonly newStatus: "newStatus";
    readonly reason: "reason";
    readonly createdAt: "createdAt";
};
export type ReviewStatusHistoryScalarFieldEnum = (typeof ReviewStatusHistoryScalarFieldEnum)[keyof typeof ReviewStatusHistoryScalarFieldEnum];
export declare const ProviderActivityScalarFieldEnum: {
    readonly id: "id";
    readonly reviewId: "reviewId";
    readonly provider: "provider";
    readonly model: "model";
    readonly attemptNumber: "attemptNumber";
    readonly requestStatus: "requestStatus";
    readonly inputTokens: "inputTokens";
    readonly outputTokens: "outputTokens";
    readonly latencyMs: "latencyMs";
    readonly errorCategory: "errorCategory";
    readonly errorMessage: "errorMessage";
    readonly createdAt: "createdAt";
};
export type ProviderActivityScalarFieldEnum = (typeof ProviderActivityScalarFieldEnum)[keyof typeof ProviderActivityScalarFieldEnum];
export declare const RefreshTokenScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly tokenHash: "tokenHash";
    readonly familyId: "familyId";
    readonly replacedById: "replacedById";
    readonly expiresAt: "expiresAt";
    readonly revokedAt: "revokedAt";
    readonly lastUsedAt: "lastUsedAt";
    readonly userAgent: "userAgent";
    readonly ipAddress: "ipAddress";
    readonly createdAt: "createdAt";
};
export type RefreshTokenScalarFieldEnum = (typeof RefreshTokenScalarFieldEnum)[keyof typeof RefreshTokenScalarFieldEnum];
export declare const AuditLogScalarFieldEnum: {
    readonly id: "id";
    readonly actorUserId: "actorUserId";
    readonly action: "action";
    readonly resourceType: "resourceType";
    readonly resourceId: "resourceId";
    readonly metadata: "metadata";
    readonly ipAddress: "ipAddress";
    readonly createdAt: "createdAt";
};
export type AuditLogScalarFieldEnum = (typeof AuditLogScalarFieldEnum)[keyof typeof AuditLogScalarFieldEnum];
export declare const UsageRecordScalarFieldEnum: {
    readonly id: "id";
    readonly userId: "userId";
    readonly date: "date";
    readonly reviewCount: "reviewCount";
    readonly inputTokens: "inputTokens";
    readonly outputTokens: "outputTokens";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type UsageRecordScalarFieldEnum = (typeof UsageRecordScalarFieldEnum)[keyof typeof UsageRecordScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const NullableJsonNullValueInput: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
};
export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
export declare const JsonNullValueFilter: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
    readonly AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
};
export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];
