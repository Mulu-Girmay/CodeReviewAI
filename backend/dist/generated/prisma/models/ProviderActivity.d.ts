import type * as runtime from '@prisma/client/runtime/client';
import type * as $Enums from '../enums.js';
import type * as Prisma from '../internal/prismaNamespace.js';
/**
 * Model ProviderActivity
 *
 */
export type ProviderActivityModel = runtime.Types.Result.DefaultSelection<Prisma.$ProviderActivityPayload>;
export type AggregateProviderActivity = {
    _count: ProviderActivityCountAggregateOutputType | null;
    _avg: ProviderActivityAvgAggregateOutputType | null;
    _sum: ProviderActivitySumAggregateOutputType | null;
    _min: ProviderActivityMinAggregateOutputType | null;
    _max: ProviderActivityMaxAggregateOutputType | null;
};
export type ProviderActivityAvgAggregateOutputType = {
    attemptNumber: number | null;
    inputTokens: number | null;
    outputTokens: number | null;
    latencyMs: number | null;
};
export type ProviderActivitySumAggregateOutputType = {
    attemptNumber: number | null;
    inputTokens: bigint | null;
    outputTokens: bigint | null;
    latencyMs: number | null;
};
export type ProviderActivityMinAggregateOutputType = {
    id: string | null;
    reviewId: string | null;
    provider: string | null;
    model: string | null;
    attemptNumber: number | null;
    requestStatus: $Enums.ProviderRequestStatus | null;
    inputTokens: bigint | null;
    outputTokens: bigint | null;
    latencyMs: number | null;
    errorCategory: $Enums.ProviderErrorCategory | null;
    errorMessage: string | null;
    createdAt: Date | null;
};
export type ProviderActivityMaxAggregateOutputType = {
    id: string | null;
    reviewId: string | null;
    provider: string | null;
    model: string | null;
    attemptNumber: number | null;
    requestStatus: $Enums.ProviderRequestStatus | null;
    inputTokens: bigint | null;
    outputTokens: bigint | null;
    latencyMs: number | null;
    errorCategory: $Enums.ProviderErrorCategory | null;
    errorMessage: string | null;
    createdAt: Date | null;
};
export type ProviderActivityCountAggregateOutputType = {
    id: number;
    reviewId: number;
    provider: number;
    model: number;
    attemptNumber: number;
    requestStatus: number;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
    errorCategory: number;
    errorMessage: number;
    createdAt: number;
    _all: number;
};
export type ProviderActivityAvgAggregateInputType = {
    attemptNumber?: true;
    inputTokens?: true;
    outputTokens?: true;
    latencyMs?: true;
};
export type ProviderActivitySumAggregateInputType = {
    attemptNumber?: true;
    inputTokens?: true;
    outputTokens?: true;
    latencyMs?: true;
};
export type ProviderActivityMinAggregateInputType = {
    id?: true;
    reviewId?: true;
    provider?: true;
    model?: true;
    attemptNumber?: true;
    requestStatus?: true;
    inputTokens?: true;
    outputTokens?: true;
    latencyMs?: true;
    errorCategory?: true;
    errorMessage?: true;
    createdAt?: true;
};
export type ProviderActivityMaxAggregateInputType = {
    id?: true;
    reviewId?: true;
    provider?: true;
    model?: true;
    attemptNumber?: true;
    requestStatus?: true;
    inputTokens?: true;
    outputTokens?: true;
    latencyMs?: true;
    errorCategory?: true;
    errorMessage?: true;
    createdAt?: true;
};
export type ProviderActivityCountAggregateInputType = {
    id?: true;
    reviewId?: true;
    provider?: true;
    model?: true;
    attemptNumber?: true;
    requestStatus?: true;
    inputTokens?: true;
    outputTokens?: true;
    latencyMs?: true;
    errorCategory?: true;
    errorMessage?: true;
    createdAt?: true;
    _all?: true;
};
export type ProviderActivityAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ProviderActivity to aggregate.
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ProviderActivities to fetch.
     */
    orderBy?: Prisma.ProviderActivityOrderByWithRelationInput | Prisma.ProviderActivityOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ProviderActivityWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ProviderActivities from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ProviderActivities.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ProviderActivities
     **/
    _count?: true | ProviderActivityCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to average
     **/
    _avg?: ProviderActivityAvgAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to sum
     **/
    _sum?: ProviderActivitySumAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: ProviderActivityMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: ProviderActivityMaxAggregateInputType;
};
export type GetProviderActivityAggregateType<T extends ProviderActivityAggregateArgs> = {
    [P in keyof T & keyof AggregateProviderActivity]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProviderActivity[P]> : Prisma.GetScalarType<T[P], AggregateProviderActivity[P]>;
};
export type ProviderActivityGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProviderActivityWhereInput;
    orderBy?: Prisma.ProviderActivityOrderByWithAggregationInput | Prisma.ProviderActivityOrderByWithAggregationInput[];
    by: Prisma.ProviderActivityScalarFieldEnum[] | Prisma.ProviderActivityScalarFieldEnum;
    having?: Prisma.ProviderActivityScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProviderActivityCountAggregateInputType | true;
    _avg?: ProviderActivityAvgAggregateInputType;
    _sum?: ProviderActivitySumAggregateInputType;
    _min?: ProviderActivityMinAggregateInputType;
    _max?: ProviderActivityMaxAggregateInputType;
};
export type ProviderActivityGroupByOutputType = {
    id: string;
    reviewId: string | null;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens: bigint | null;
    outputTokens: bigint | null;
    latencyMs: number | null;
    errorCategory: $Enums.ProviderErrorCategory | null;
    errorMessage: string | null;
    createdAt: Date;
    _count: ProviderActivityCountAggregateOutputType | null;
    _avg: ProviderActivityAvgAggregateOutputType | null;
    _sum: ProviderActivitySumAggregateOutputType | null;
    _min: ProviderActivityMinAggregateOutputType | null;
    _max: ProviderActivityMaxAggregateOutputType | null;
};
export type GetProviderActivityGroupByPayload<T extends ProviderActivityGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProviderActivityGroupByOutputType, T['by']> & {
    [P in keyof T & keyof ProviderActivityGroupByOutputType]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProviderActivityGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProviderActivityGroupByOutputType[P]>;
}>>;
export type ProviderActivityWhereInput = {
    AND?: Prisma.ProviderActivityWhereInput | Prisma.ProviderActivityWhereInput[];
    OR?: Prisma.ProviderActivityWhereInput[];
    NOT?: Prisma.ProviderActivityWhereInput | Prisma.ProviderActivityWhereInput[];
    id?: Prisma.UuidFilter<'ProviderActivity'> | string;
    reviewId?: Prisma.UuidNullableFilter<'ProviderActivity'> | string | null;
    provider?: Prisma.StringFilter<'ProviderActivity'> | string;
    model?: Prisma.StringFilter<'ProviderActivity'> | string;
    attemptNumber?: Prisma.IntFilter<'ProviderActivity'> | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFilter<'ProviderActivity'> | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    outputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    latencyMs?: Prisma.IntNullableFilter<'ProviderActivity'> | number | null;
    errorCategory?: Prisma.EnumProviderErrorCategoryNullableFilter<'ProviderActivity'> | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.StringNullableFilter<'ProviderActivity'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ProviderActivity'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewNullableScalarRelationFilter, Prisma.ReviewWhereInput> | null;
};
export type ProviderActivityOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrderInput | Prisma.SortOrder;
    provider?: Prisma.SortOrder;
    model?: Prisma.SortOrder;
    attemptNumber?: Prisma.SortOrder;
    requestStatus?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrderInput | Prisma.SortOrder;
    outputTokens?: Prisma.SortOrderInput | Prisma.SortOrder;
    latencyMs?: Prisma.SortOrderInput | Prisma.SortOrder;
    errorCategory?: Prisma.SortOrderInput | Prisma.SortOrder;
    errorMessage?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    review?: Prisma.ReviewOrderByWithRelationInput;
};
export type ProviderActivityWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ProviderActivityWhereInput | Prisma.ProviderActivityWhereInput[];
    OR?: Prisma.ProviderActivityWhereInput[];
    NOT?: Prisma.ProviderActivityWhereInput | Prisma.ProviderActivityWhereInput[];
    reviewId?: Prisma.UuidNullableFilter<'ProviderActivity'> | string | null;
    provider?: Prisma.StringFilter<'ProviderActivity'> | string;
    model?: Prisma.StringFilter<'ProviderActivity'> | string;
    attemptNumber?: Prisma.IntFilter<'ProviderActivity'> | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFilter<'ProviderActivity'> | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    outputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    latencyMs?: Prisma.IntNullableFilter<'ProviderActivity'> | number | null;
    errorCategory?: Prisma.EnumProviderErrorCategoryNullableFilter<'ProviderActivity'> | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.StringNullableFilter<'ProviderActivity'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ProviderActivity'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewNullableScalarRelationFilter, Prisma.ReviewWhereInput> | null;
}, 'id'>;
export type ProviderActivityOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrderInput | Prisma.SortOrder;
    provider?: Prisma.SortOrder;
    model?: Prisma.SortOrder;
    attemptNumber?: Prisma.SortOrder;
    requestStatus?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrderInput | Prisma.SortOrder;
    outputTokens?: Prisma.SortOrderInput | Prisma.SortOrder;
    latencyMs?: Prisma.SortOrderInput | Prisma.SortOrder;
    errorCategory?: Prisma.SortOrderInput | Prisma.SortOrder;
    errorMessage?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ProviderActivityCountOrderByAggregateInput;
    _avg?: Prisma.ProviderActivityAvgOrderByAggregateInput;
    _max?: Prisma.ProviderActivityMaxOrderByAggregateInput;
    _min?: Prisma.ProviderActivityMinOrderByAggregateInput;
    _sum?: Prisma.ProviderActivitySumOrderByAggregateInput;
};
export type ProviderActivityScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProviderActivityScalarWhereWithAggregatesInput | Prisma.ProviderActivityScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProviderActivityScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProviderActivityScalarWhereWithAggregatesInput | Prisma.ProviderActivityScalarWhereWithAggregatesInput[];
    id?: Prisma.UuidWithAggregatesFilter<'ProviderActivity'> | string;
    reviewId?: Prisma.UuidNullableWithAggregatesFilter<'ProviderActivity'> | string | null;
    provider?: Prisma.StringWithAggregatesFilter<'ProviderActivity'> | string;
    model?: Prisma.StringWithAggregatesFilter<'ProviderActivity'> | string;
    attemptNumber?: Prisma.IntWithAggregatesFilter<'ProviderActivity'> | number;
    requestStatus?: Prisma.EnumProviderRequestStatusWithAggregatesFilter<'ProviderActivity'> | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.BigIntNullableWithAggregatesFilter<'ProviderActivity'> | bigint | number | null;
    outputTokens?: Prisma.BigIntNullableWithAggregatesFilter<'ProviderActivity'> | bigint | number | null;
    latencyMs?: Prisma.IntNullableWithAggregatesFilter<'ProviderActivity'> | number | null;
    errorCategory?: Prisma.EnumProviderErrorCategoryNullableWithAggregatesFilter<'ProviderActivity'> | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.StringNullableWithAggregatesFilter<'ProviderActivity'> | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<'ProviderActivity'> | Date | string;
};
export type ProviderActivityCreateInput = {
    id?: string;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
    review?: Prisma.ReviewCreateNestedOneWithoutProviderActivitiesInput;
};
export type ProviderActivityUncheckedCreateInput = {
    id?: string;
    reviewId?: string | null;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
};
export type ProviderActivityUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    review?: Prisma.ReviewUpdateOneWithoutProviderActivitiesNestedInput;
};
export type ProviderActivityUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    reviewId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivityCreateManyInput = {
    id?: string;
    reviewId?: string | null;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
};
export type ProviderActivityUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivityUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    reviewId?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivityListRelationFilter = {
    every?: Prisma.ProviderActivityWhereInput;
    some?: Prisma.ProviderActivityWhereInput;
    none?: Prisma.ProviderActivityWhereInput;
};
export type ProviderActivityOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProviderActivityCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    provider?: Prisma.SortOrder;
    model?: Prisma.SortOrder;
    attemptNumber?: Prisma.SortOrder;
    requestStatus?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrder;
    outputTokens?: Prisma.SortOrder;
    latencyMs?: Prisma.SortOrder;
    errorCategory?: Prisma.SortOrder;
    errorMessage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProviderActivityAvgOrderByAggregateInput = {
    attemptNumber?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrder;
    outputTokens?: Prisma.SortOrder;
    latencyMs?: Prisma.SortOrder;
};
export type ProviderActivityMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    provider?: Prisma.SortOrder;
    model?: Prisma.SortOrder;
    attemptNumber?: Prisma.SortOrder;
    requestStatus?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrder;
    outputTokens?: Prisma.SortOrder;
    latencyMs?: Prisma.SortOrder;
    errorCategory?: Prisma.SortOrder;
    errorMessage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProviderActivityMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    provider?: Prisma.SortOrder;
    model?: Prisma.SortOrder;
    attemptNumber?: Prisma.SortOrder;
    requestStatus?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrder;
    outputTokens?: Prisma.SortOrder;
    latencyMs?: Prisma.SortOrder;
    errorCategory?: Prisma.SortOrder;
    errorMessage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProviderActivitySumOrderByAggregateInput = {
    attemptNumber?: Prisma.SortOrder;
    inputTokens?: Prisma.SortOrder;
    outputTokens?: Prisma.SortOrder;
    latencyMs?: Prisma.SortOrder;
};
export type ProviderActivityCreateNestedManyWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput> | Prisma.ProviderActivityCreateWithoutReviewInput[] | Prisma.ProviderActivityUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ProviderActivityCreateOrConnectWithoutReviewInput | Prisma.ProviderActivityCreateOrConnectWithoutReviewInput[];
    createMany?: Prisma.ProviderActivityCreateManyReviewInputEnvelope;
    connect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
};
export type ProviderActivityUncheckedCreateNestedManyWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput> | Prisma.ProviderActivityCreateWithoutReviewInput[] | Prisma.ProviderActivityUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ProviderActivityCreateOrConnectWithoutReviewInput | Prisma.ProviderActivityCreateOrConnectWithoutReviewInput[];
    createMany?: Prisma.ProviderActivityCreateManyReviewInputEnvelope;
    connect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
};
export type ProviderActivityUpdateManyWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput> | Prisma.ProviderActivityCreateWithoutReviewInput[] | Prisma.ProviderActivityUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ProviderActivityCreateOrConnectWithoutReviewInput | Prisma.ProviderActivityCreateOrConnectWithoutReviewInput[];
    upsert?: Prisma.ProviderActivityUpsertWithWhereUniqueWithoutReviewInput | Prisma.ProviderActivityUpsertWithWhereUniqueWithoutReviewInput[];
    createMany?: Prisma.ProviderActivityCreateManyReviewInputEnvelope;
    set?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    disconnect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    delete?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    connect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    update?: Prisma.ProviderActivityUpdateWithWhereUniqueWithoutReviewInput | Prisma.ProviderActivityUpdateWithWhereUniqueWithoutReviewInput[];
    updateMany?: Prisma.ProviderActivityUpdateManyWithWhereWithoutReviewInput | Prisma.ProviderActivityUpdateManyWithWhereWithoutReviewInput[];
    deleteMany?: Prisma.ProviderActivityScalarWhereInput | Prisma.ProviderActivityScalarWhereInput[];
};
export type ProviderActivityUncheckedUpdateManyWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput> | Prisma.ProviderActivityCreateWithoutReviewInput[] | Prisma.ProviderActivityUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ProviderActivityCreateOrConnectWithoutReviewInput | Prisma.ProviderActivityCreateOrConnectWithoutReviewInput[];
    upsert?: Prisma.ProviderActivityUpsertWithWhereUniqueWithoutReviewInput | Prisma.ProviderActivityUpsertWithWhereUniqueWithoutReviewInput[];
    createMany?: Prisma.ProviderActivityCreateManyReviewInputEnvelope;
    set?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    disconnect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    delete?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    connect?: Prisma.ProviderActivityWhereUniqueInput | Prisma.ProviderActivityWhereUniqueInput[];
    update?: Prisma.ProviderActivityUpdateWithWhereUniqueWithoutReviewInput | Prisma.ProviderActivityUpdateWithWhereUniqueWithoutReviewInput[];
    updateMany?: Prisma.ProviderActivityUpdateManyWithWhereWithoutReviewInput | Prisma.ProviderActivityUpdateManyWithWhereWithoutReviewInput[];
    deleteMany?: Prisma.ProviderActivityScalarWhereInput | Prisma.ProviderActivityScalarWhereInput[];
};
export type EnumProviderRequestStatusFieldUpdateOperationsInput = {
    set?: $Enums.ProviderRequestStatus;
};
export type NullableBigIntFieldUpdateOperationsInput = {
    set?: bigint | number | null;
    increment?: bigint | number;
    decrement?: bigint | number;
    multiply?: bigint | number;
    divide?: bigint | number;
};
export type NullableEnumProviderErrorCategoryFieldUpdateOperationsInput = {
    set?: $Enums.ProviderErrorCategory | null;
};
export type ProviderActivityCreateWithoutReviewInput = {
    id?: string;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
};
export type ProviderActivityUncheckedCreateWithoutReviewInput = {
    id?: string;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
};
export type ProviderActivityCreateOrConnectWithoutReviewInput = {
    where: Prisma.ProviderActivityWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput>;
};
export type ProviderActivityCreateManyReviewInputEnvelope = {
    data: Prisma.ProviderActivityCreateManyReviewInput | Prisma.ProviderActivityCreateManyReviewInput[];
    skipDuplicates?: boolean;
};
export type ProviderActivityUpsertWithWhereUniqueWithoutReviewInput = {
    where: Prisma.ProviderActivityWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProviderActivityUpdateWithoutReviewInput, Prisma.ProviderActivityUncheckedUpdateWithoutReviewInput>;
    create: Prisma.XOR<Prisma.ProviderActivityCreateWithoutReviewInput, Prisma.ProviderActivityUncheckedCreateWithoutReviewInput>;
};
export type ProviderActivityUpdateWithWhereUniqueWithoutReviewInput = {
    where: Prisma.ProviderActivityWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProviderActivityUpdateWithoutReviewInput, Prisma.ProviderActivityUncheckedUpdateWithoutReviewInput>;
};
export type ProviderActivityUpdateManyWithWhereWithoutReviewInput = {
    where: Prisma.ProviderActivityScalarWhereInput;
    data: Prisma.XOR<Prisma.ProviderActivityUpdateManyMutationInput, Prisma.ProviderActivityUncheckedUpdateManyWithoutReviewInput>;
};
export type ProviderActivityScalarWhereInput = {
    AND?: Prisma.ProviderActivityScalarWhereInput | Prisma.ProviderActivityScalarWhereInput[];
    OR?: Prisma.ProviderActivityScalarWhereInput[];
    NOT?: Prisma.ProviderActivityScalarWhereInput | Prisma.ProviderActivityScalarWhereInput[];
    id?: Prisma.UuidFilter<'ProviderActivity'> | string;
    reviewId?: Prisma.UuidNullableFilter<'ProviderActivity'> | string | null;
    provider?: Prisma.StringFilter<'ProviderActivity'> | string;
    model?: Prisma.StringFilter<'ProviderActivity'> | string;
    attemptNumber?: Prisma.IntFilter<'ProviderActivity'> | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFilter<'ProviderActivity'> | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    outputTokens?: Prisma.BigIntNullableFilter<'ProviderActivity'> | bigint | number | null;
    latencyMs?: Prisma.IntNullableFilter<'ProviderActivity'> | number | null;
    errorCategory?: Prisma.EnumProviderErrorCategoryNullableFilter<'ProviderActivity'> | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.StringNullableFilter<'ProviderActivity'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ProviderActivity'> | Date | string;
};
export type ProviderActivityCreateManyReviewInput = {
    id?: string;
    provider: string;
    model: string;
    attemptNumber: number;
    requestStatus: $Enums.ProviderRequestStatus;
    inputTokens?: bigint | number | null;
    outputTokens?: bigint | number | null;
    latencyMs?: number | null;
    errorCategory?: $Enums.ProviderErrorCategory | null;
    errorMessage?: string | null;
    createdAt?: Date | string;
};
export type ProviderActivityUpdateWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivityUncheckedUpdateWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivityUncheckedUpdateManyWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    provider?: Prisma.StringFieldUpdateOperationsInput | string;
    model?: Prisma.StringFieldUpdateOperationsInput | string;
    attemptNumber?: Prisma.IntFieldUpdateOperationsInput | number;
    requestStatus?: Prisma.EnumProviderRequestStatusFieldUpdateOperationsInput | $Enums.ProviderRequestStatus;
    inputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    outputTokens?: Prisma.NullableBigIntFieldUpdateOperationsInput | bigint | number | null;
    latencyMs?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    errorCategory?: Prisma.NullableEnumProviderErrorCategoryFieldUpdateOperationsInput | $Enums.ProviderErrorCategory | null;
    errorMessage?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProviderActivitySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    provider?: boolean;
    model?: boolean;
    attemptNumber?: boolean;
    requestStatus?: boolean;
    inputTokens?: boolean;
    outputTokens?: boolean;
    latencyMs?: boolean;
    errorCategory?: boolean;
    errorMessage?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
}, ExtArgs['result']['providerActivity']>;
export type ProviderActivitySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    provider?: boolean;
    model?: boolean;
    attemptNumber?: boolean;
    requestStatus?: boolean;
    inputTokens?: boolean;
    outputTokens?: boolean;
    latencyMs?: boolean;
    errorCategory?: boolean;
    errorMessage?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
}, ExtArgs['result']['providerActivity']>;
export type ProviderActivitySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    provider?: boolean;
    model?: boolean;
    attemptNumber?: boolean;
    requestStatus?: boolean;
    inputTokens?: boolean;
    outputTokens?: boolean;
    latencyMs?: boolean;
    errorCategory?: boolean;
    errorMessage?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
}, ExtArgs['result']['providerActivity']>;
export type ProviderActivitySelectScalar = {
    id?: boolean;
    reviewId?: boolean;
    provider?: boolean;
    model?: boolean;
    attemptNumber?: boolean;
    requestStatus?: boolean;
    inputTokens?: boolean;
    outputTokens?: boolean;
    latencyMs?: boolean;
    errorCategory?: boolean;
    errorMessage?: boolean;
    createdAt?: boolean;
};
export type ProviderActivityOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<'id' | 'reviewId' | 'provider' | 'model' | 'attemptNumber' | 'requestStatus' | 'inputTokens' | 'outputTokens' | 'latencyMs' | 'errorCategory' | 'errorMessage' | 'createdAt', ExtArgs['result']['providerActivity']>;
export type ProviderActivityInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
};
export type ProviderActivityIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
};
export type ProviderActivityIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ProviderActivity$reviewArgs<ExtArgs>;
};
export type $ProviderActivityPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: 'ProviderActivity';
    objects: {
        review: Prisma.$ReviewPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        reviewId: string | null;
        provider: string;
        model: string;
        attemptNumber: number;
        requestStatus: $Enums.ProviderRequestStatus;
        inputTokens: bigint | null;
        outputTokens: bigint | null;
        latencyMs: number | null;
        errorCategory: $Enums.ProviderErrorCategory | null;
        errorMessage: string | null;
        createdAt: Date;
    }, ExtArgs['result']['providerActivity']>;
    composites: {};
};
export type ProviderActivityGetPayload<S extends boolean | null | undefined | ProviderActivityDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload, S>;
export type ProviderActivityCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProviderActivityFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProviderActivityCountAggregateInputType | true;
};
export interface ProviderActivityDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProviderActivity'];
        meta: {
            name: 'ProviderActivity';
        };
    };
    /**
     * Find zero or one ProviderActivity that matches the filter.
     * @param {ProviderActivityFindUniqueArgs} args - Arguments to find a ProviderActivity
     * @example
     * // Get one ProviderActivity
     * const providerActivity = await prisma.providerActivity.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProviderActivityFindUniqueArgs>(args: Prisma.SelectSubset<T, ProviderActivityFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'findUnique', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ProviderActivity that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ProviderActivityFindUniqueOrThrowArgs} args - Arguments to find a ProviderActivity
     * @example
     * // Get one ProviderActivity
     * const providerActivity = await prisma.providerActivity.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProviderActivityFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProviderActivityFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'findUniqueOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ProviderActivity that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityFindFirstArgs} args - Arguments to find a ProviderActivity
     * @example
     * // Get one ProviderActivity
     * const providerActivity = await prisma.providerActivity.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProviderActivityFindFirstArgs>(args?: Prisma.SelectSubset<T, ProviderActivityFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'findFirst', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ProviderActivity that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityFindFirstOrThrowArgs} args - Arguments to find a ProviderActivity
     * @example
     * // Get one ProviderActivity
     * const providerActivity = await prisma.providerActivity.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProviderActivityFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProviderActivityFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'findFirstOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ProviderActivities that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ProviderActivities
     * const providerActivities = await prisma.providerActivity.findMany()
     *
     * // Get first 10 ProviderActivities
     * const providerActivities = await prisma.providerActivity.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const providerActivityWithIdOnly = await prisma.providerActivity.findMany({ select: { id: true } })
     *
     */
    findMany<T extends ProviderActivityFindManyArgs>(args?: Prisma.SelectSubset<T, ProviderActivityFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'findMany', GlobalOmitOptions>>;
    /**
     * Create a ProviderActivity.
     * @param {ProviderActivityCreateArgs} args - Arguments to create a ProviderActivity.
     * @example
     * // Create one ProviderActivity
     * const ProviderActivity = await prisma.providerActivity.create({
     *   data: {
     *     // ... data to create a ProviderActivity
     *   }
     * })
     *
     */
    create<T extends ProviderActivityCreateArgs>(args: Prisma.SelectSubset<T, ProviderActivityCreateArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'create', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ProviderActivities.
     * @param {ProviderActivityCreateManyArgs} args - Arguments to create many ProviderActivities.
     * @example
     * // Create many ProviderActivities
     * const providerActivity = await prisma.providerActivity.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ProviderActivityCreateManyArgs>(args?: Prisma.SelectSubset<T, ProviderActivityCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ProviderActivities and returns the data saved in the database.
     * @param {ProviderActivityCreateManyAndReturnArgs} args - Arguments to create many ProviderActivities.
     * @example
     * // Create many ProviderActivities
     * const providerActivity = await prisma.providerActivity.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ProviderActivities and only return the `id`
     * const providerActivityWithIdOnly = await prisma.providerActivity.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ProviderActivityCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProviderActivityCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'createManyAndReturn', GlobalOmitOptions>>;
    /**
     * Delete a ProviderActivity.
     * @param {ProviderActivityDeleteArgs} args - Arguments to delete one ProviderActivity.
     * @example
     * // Delete one ProviderActivity
     * const ProviderActivity = await prisma.providerActivity.delete({
     *   where: {
     *     // ... filter to delete one ProviderActivity
     *   }
     * })
     *
     */
    delete<T extends ProviderActivityDeleteArgs>(args: Prisma.SelectSubset<T, ProviderActivityDeleteArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'delete', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ProviderActivity.
     * @param {ProviderActivityUpdateArgs} args - Arguments to update one ProviderActivity.
     * @example
     * // Update one ProviderActivity
     * const providerActivity = await prisma.providerActivity.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ProviderActivityUpdateArgs>(args: Prisma.SelectSubset<T, ProviderActivityUpdateArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'update', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ProviderActivities.
     * @param {ProviderActivityDeleteManyArgs} args - Arguments to filter ProviderActivities to delete.
     * @example
     * // Delete a few ProviderActivities
     * const { count } = await prisma.providerActivity.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ProviderActivityDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProviderActivityDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ProviderActivities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ProviderActivities
     * const providerActivity = await prisma.providerActivity.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ProviderActivityUpdateManyArgs>(args: Prisma.SelectSubset<T, ProviderActivityUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ProviderActivities and returns the data updated in the database.
     * @param {ProviderActivityUpdateManyAndReturnArgs} args - Arguments to update many ProviderActivities.
     * @example
     * // Update many ProviderActivities
     * const providerActivity = await prisma.providerActivity.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ProviderActivities and only return the `id`
     * const providerActivityWithIdOnly = await prisma.providerActivity.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends ProviderActivityUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProviderActivityUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'updateManyAndReturn', GlobalOmitOptions>>;
    /**
     * Create or update one ProviderActivity.
     * @param {ProviderActivityUpsertArgs} args - Arguments to update or create a ProviderActivity.
     * @example
     * // Update or create a ProviderActivity
     * const providerActivity = await prisma.providerActivity.upsert({
     *   create: {
     *     // ... data to create a ProviderActivity
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ProviderActivity we want to update
     *   }
     * })
     */
    upsert<T extends ProviderActivityUpsertArgs>(args: Prisma.SelectSubset<T, ProviderActivityUpsertArgs<ExtArgs>>): Prisma.Prisma__ProviderActivityClient<runtime.Types.Result.GetResult<Prisma.$ProviderActivityPayload<ExtArgs>, T, 'upsert', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ProviderActivities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityCountArgs} args - Arguments to filter ProviderActivities to count.
     * @example
     * // Count the number of ProviderActivities
     * const count = await prisma.providerActivity.count({
     *   where: {
     *     // ... the filter for the ProviderActivities we want to count
     *   }
     * })
     **/
    count<T extends ProviderActivityCountArgs>(args?: Prisma.Subset<T, ProviderActivityCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProviderActivityCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ProviderActivity.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
     **/
    aggregate<T extends ProviderActivityAggregateArgs>(args: Prisma.Subset<T, ProviderActivityAggregateArgs>): Prisma.PrismaPromise<GetProviderActivityAggregateType<T>>;
    /**
     * Group by ProviderActivity.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProviderActivityGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
     **/
    groupBy<T extends ProviderActivityGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends (Prisma.True extends HasSelectOrTake ? {
        orderBy: ProviderActivityGroupByArgs['orderBy'];
    } : {
        orderBy?: ProviderActivityGroupByArgs['orderBy'];
    }), OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends (T['by'] extends never[] ? Prisma.True : Prisma.False), InputErrors extends (ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [Error, 'Field ', P, ` in "having" needs to be provided in "by"`];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields])>(args: Prisma.SubsetIntersection<T, ProviderActivityGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProviderActivityGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ProviderActivity model
     */
    readonly fields: ProviderActivityFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ProviderActivity.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ProviderActivityClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: 'PrismaPromise';
    review<T extends Prisma.ProviderActivity$reviewArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProviderActivity$reviewArgs<ExtArgs>>): Prisma.Prisma__ReviewClient<runtime.Types.Result.GetResult<Prisma.$ReviewPayload<ExtArgs>, T, 'findUniqueOrThrow', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
/**
 * Fields of the ProviderActivity model
 */
export interface ProviderActivityFieldRefs {
    readonly id: Prisma.FieldRef<'ProviderActivity', 'String'>;
    readonly reviewId: Prisma.FieldRef<'ProviderActivity', 'String'>;
    readonly provider: Prisma.FieldRef<'ProviderActivity', 'String'>;
    readonly model: Prisma.FieldRef<'ProviderActivity', 'String'>;
    readonly attemptNumber: Prisma.FieldRef<'ProviderActivity', 'Int'>;
    readonly requestStatus: Prisma.FieldRef<'ProviderActivity', 'ProviderRequestStatus'>;
    readonly inputTokens: Prisma.FieldRef<'ProviderActivity', 'BigInt'>;
    readonly outputTokens: Prisma.FieldRef<'ProviderActivity', 'BigInt'>;
    readonly latencyMs: Prisma.FieldRef<'ProviderActivity', 'Int'>;
    readonly errorCategory: Prisma.FieldRef<'ProviderActivity', 'ProviderErrorCategory'>;
    readonly errorMessage: Prisma.FieldRef<'ProviderActivity', 'String'>;
    readonly createdAt: Prisma.FieldRef<'ProviderActivity', 'DateTime'>;
}
/**
 * ProviderActivity findUnique
 */
export type ProviderActivityFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter, which ProviderActivity to fetch.
     */
    where: Prisma.ProviderActivityWhereUniqueInput;
};
/**
 * ProviderActivity findUniqueOrThrow
 */
export type ProviderActivityFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter, which ProviderActivity to fetch.
     */
    where: Prisma.ProviderActivityWhereUniqueInput;
};
/**
 * ProviderActivity findFirst
 */
export type ProviderActivityFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter, which ProviderActivity to fetch.
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ProviderActivities to fetch.
     */
    orderBy?: Prisma.ProviderActivityOrderByWithRelationInput | Prisma.ProviderActivityOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ProviderActivities.
     */
    cursor?: Prisma.ProviderActivityWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ProviderActivities from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ProviderActivities.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ProviderActivities.
     */
    distinct?: Prisma.ProviderActivityScalarFieldEnum | Prisma.ProviderActivityScalarFieldEnum[];
};
/**
 * ProviderActivity findFirstOrThrow
 */
export type ProviderActivityFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter, which ProviderActivity to fetch.
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ProviderActivities to fetch.
     */
    orderBy?: Prisma.ProviderActivityOrderByWithRelationInput | Prisma.ProviderActivityOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ProviderActivities.
     */
    cursor?: Prisma.ProviderActivityWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ProviderActivities from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ProviderActivities.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ProviderActivities.
     */
    distinct?: Prisma.ProviderActivityScalarFieldEnum | Prisma.ProviderActivityScalarFieldEnum[];
};
/**
 * ProviderActivity findMany
 */
export type ProviderActivityFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter, which ProviderActivities to fetch.
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ProviderActivities to fetch.
     */
    orderBy?: Prisma.ProviderActivityOrderByWithRelationInput | Prisma.ProviderActivityOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ProviderActivities.
     */
    cursor?: Prisma.ProviderActivityWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ProviderActivities from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ProviderActivities.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ProviderActivities.
     */
    distinct?: Prisma.ProviderActivityScalarFieldEnum | Prisma.ProviderActivityScalarFieldEnum[];
};
/**
 * ProviderActivity create
 */
export type ProviderActivityCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * The data needed to create a ProviderActivity.
     */
    data: Prisma.XOR<Prisma.ProviderActivityCreateInput, Prisma.ProviderActivityUncheckedCreateInput>;
};
/**
 * ProviderActivity createMany
 */
export type ProviderActivityCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ProviderActivities.
     */
    data: Prisma.ProviderActivityCreateManyInput | Prisma.ProviderActivityCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ProviderActivity createManyAndReturn
 */
export type ProviderActivityCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * The data used to create many ProviderActivities.
     */
    data: Prisma.ProviderActivityCreateManyInput | Prisma.ProviderActivityCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityIncludeCreateManyAndReturn<ExtArgs> | null;
};
/**
 * ProviderActivity update
 */
export type ProviderActivityUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * The data needed to update a ProviderActivity.
     */
    data: Prisma.XOR<Prisma.ProviderActivityUpdateInput, Prisma.ProviderActivityUncheckedUpdateInput>;
    /**
     * Choose, which ProviderActivity to update.
     */
    where: Prisma.ProviderActivityWhereUniqueInput;
};
/**
 * ProviderActivity updateMany
 */
export type ProviderActivityUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ProviderActivities.
     */
    data: Prisma.XOR<Prisma.ProviderActivityUpdateManyMutationInput, Prisma.ProviderActivityUncheckedUpdateManyInput>;
    /**
     * Filter which ProviderActivities to update
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * Limit how many ProviderActivities to update.
     */
    limit?: number;
};
/**
 * ProviderActivity updateManyAndReturn
 */
export type ProviderActivityUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * The data used to update ProviderActivities.
     */
    data: Prisma.XOR<Prisma.ProviderActivityUpdateManyMutationInput, Prisma.ProviderActivityUncheckedUpdateManyInput>;
    /**
     * Filter which ProviderActivities to update
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * Limit how many ProviderActivities to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityIncludeUpdateManyAndReturn<ExtArgs> | null;
};
/**
 * ProviderActivity upsert
 */
export type ProviderActivityUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * The filter to search for the ProviderActivity to update in case it exists.
     */
    where: Prisma.ProviderActivityWhereUniqueInput;
    /**
     * In case the ProviderActivity found by the `where` argument doesn't exist, create a new ProviderActivity with this data.
     */
    create: Prisma.XOR<Prisma.ProviderActivityCreateInput, Prisma.ProviderActivityUncheckedCreateInput>;
    /**
     * In case the ProviderActivity was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ProviderActivityUpdateInput, Prisma.ProviderActivityUncheckedUpdateInput>;
};
/**
 * ProviderActivity delete
 */
export type ProviderActivityDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
    /**
     * Filter which ProviderActivity to delete.
     */
    where: Prisma.ProviderActivityWhereUniqueInput;
};
/**
 * ProviderActivity deleteMany
 */
export type ProviderActivityDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ProviderActivities to delete
     */
    where?: Prisma.ProviderActivityWhereInput;
    /**
     * Limit how many ProviderActivities to delete.
     */
    limit?: number;
};
/**
 * ProviderActivity.review
 */
export type ProviderActivity$reviewArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Review
     */
    select?: Prisma.ReviewSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the Review
     */
    omit?: Prisma.ReviewOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewInclude<ExtArgs> | null;
    where?: Prisma.ReviewWhereInput;
};
/**
 * ProviderActivity without action
 */
export type ProviderActivityDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProviderActivity
     */
    select?: Prisma.ProviderActivitySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ProviderActivity
     */
    omit?: Prisma.ProviderActivityOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ProviderActivityInclude<ExtArgs> | null;
};
