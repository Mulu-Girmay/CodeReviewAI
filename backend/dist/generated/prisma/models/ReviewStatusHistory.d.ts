import type * as runtime from '@prisma/client/runtime/client';
import type * as $Enums from '../enums.js';
import type * as Prisma from '../internal/prismaNamespace.js';
/**
 * Model ReviewStatusHistory
 *
 */
export type ReviewStatusHistoryModel = runtime.Types.Result.DefaultSelection<Prisma.$ReviewStatusHistoryPayload>;
export type AggregateReviewStatusHistory = {
    _count: ReviewStatusHistoryCountAggregateOutputType | null;
    _min: ReviewStatusHistoryMinAggregateOutputType | null;
    _max: ReviewStatusHistoryMaxAggregateOutputType | null;
};
export type ReviewStatusHistoryMinAggregateOutputType = {
    id: string | null;
    reviewId: string | null;
    previousStatus: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus | null;
    reason: string | null;
    createdAt: Date | null;
};
export type ReviewStatusHistoryMaxAggregateOutputType = {
    id: string | null;
    reviewId: string | null;
    previousStatus: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus | null;
    reason: string | null;
    createdAt: Date | null;
};
export type ReviewStatusHistoryCountAggregateOutputType = {
    id: number;
    reviewId: number;
    previousStatus: number;
    newStatus: number;
    reason: number;
    createdAt: number;
    _all: number;
};
export type ReviewStatusHistoryMinAggregateInputType = {
    id?: true;
    reviewId?: true;
    previousStatus?: true;
    newStatus?: true;
    reason?: true;
    createdAt?: true;
};
export type ReviewStatusHistoryMaxAggregateInputType = {
    id?: true;
    reviewId?: true;
    previousStatus?: true;
    newStatus?: true;
    reason?: true;
    createdAt?: true;
};
export type ReviewStatusHistoryCountAggregateInputType = {
    id?: true;
    reviewId?: true;
    previousStatus?: true;
    newStatus?: true;
    reason?: true;
    createdAt?: true;
    _all?: true;
};
export type ReviewStatusHistoryAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReviewStatusHistory to aggregate.
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewStatusHistories to fetch.
     */
    orderBy?: Prisma.ReviewStatusHistoryOrderByWithRelationInput | Prisma.ReviewStatusHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReviewStatusHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewStatusHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewStatusHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReviewStatusHistories
     **/
    _count?: true | ReviewStatusHistoryCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: ReviewStatusHistoryMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: ReviewStatusHistoryMaxAggregateInputType;
};
export type GetReviewStatusHistoryAggregateType<T extends ReviewStatusHistoryAggregateArgs> = {
    [P in keyof T & keyof AggregateReviewStatusHistory]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReviewStatusHistory[P]> : Prisma.GetScalarType<T[P], AggregateReviewStatusHistory[P]>;
};
export type ReviewStatusHistoryGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReviewStatusHistoryWhereInput;
    orderBy?: Prisma.ReviewStatusHistoryOrderByWithAggregationInput | Prisma.ReviewStatusHistoryOrderByWithAggregationInput[];
    by: Prisma.ReviewStatusHistoryScalarFieldEnum[] | Prisma.ReviewStatusHistoryScalarFieldEnum;
    having?: Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReviewStatusHistoryCountAggregateInputType | true;
    _min?: ReviewStatusHistoryMinAggregateInputType;
    _max?: ReviewStatusHistoryMaxAggregateInputType;
};
export type ReviewStatusHistoryGroupByOutputType = {
    id: string;
    reviewId: string;
    previousStatus: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason: string | null;
    createdAt: Date;
    _count: ReviewStatusHistoryCountAggregateOutputType | null;
    _min: ReviewStatusHistoryMinAggregateOutputType | null;
    _max: ReviewStatusHistoryMaxAggregateOutputType | null;
};
export type GetReviewStatusHistoryGroupByPayload<T extends ReviewStatusHistoryGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReviewStatusHistoryGroupByOutputType, T['by']> & {
    [P in keyof T & keyof ReviewStatusHistoryGroupByOutputType]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReviewStatusHistoryGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReviewStatusHistoryGroupByOutputType[P]>;
}>>;
export type ReviewStatusHistoryWhereInput = {
    AND?: Prisma.ReviewStatusHistoryWhereInput | Prisma.ReviewStatusHistoryWhereInput[];
    OR?: Prisma.ReviewStatusHistoryWhereInput[];
    NOT?: Prisma.ReviewStatusHistoryWhereInput | Prisma.ReviewStatusHistoryWhereInput[];
    id?: Prisma.UuidFilter<'ReviewStatusHistory'> | string;
    reviewId?: Prisma.UuidFilter<'ReviewStatusHistory'> | string;
    previousStatus?: Prisma.EnumReviewStatusNullableFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus;
    reason?: Prisma.StringNullableFilter<'ReviewStatusHistory'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ReviewStatusHistory'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewScalarRelationFilter, Prisma.ReviewWhereInput>;
};
export type ReviewStatusHistoryOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    previousStatus?: Prisma.SortOrderInput | Prisma.SortOrder;
    newStatus?: Prisma.SortOrder;
    reason?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    review?: Prisma.ReviewOrderByWithRelationInput;
};
export type ReviewStatusHistoryWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ReviewStatusHistoryWhereInput | Prisma.ReviewStatusHistoryWhereInput[];
    OR?: Prisma.ReviewStatusHistoryWhereInput[];
    NOT?: Prisma.ReviewStatusHistoryWhereInput | Prisma.ReviewStatusHistoryWhereInput[];
    reviewId?: Prisma.UuidFilter<'ReviewStatusHistory'> | string;
    previousStatus?: Prisma.EnumReviewStatusNullableFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus;
    reason?: Prisma.StringNullableFilter<'ReviewStatusHistory'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ReviewStatusHistory'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewScalarRelationFilter, Prisma.ReviewWhereInput>;
}, 'id'>;
export type ReviewStatusHistoryOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    previousStatus?: Prisma.SortOrderInput | Prisma.SortOrder;
    newStatus?: Prisma.SortOrder;
    reason?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ReviewStatusHistoryCountOrderByAggregateInput;
    _max?: Prisma.ReviewStatusHistoryMaxOrderByAggregateInput;
    _min?: Prisma.ReviewStatusHistoryMinOrderByAggregateInput;
};
export type ReviewStatusHistoryScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput | Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput | Prisma.ReviewStatusHistoryScalarWhereWithAggregatesInput[];
    id?: Prisma.UuidWithAggregatesFilter<'ReviewStatusHistory'> | string;
    reviewId?: Prisma.UuidWithAggregatesFilter<'ReviewStatusHistory'> | string;
    previousStatus?: Prisma.EnumReviewStatusNullableWithAggregatesFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusWithAggregatesFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus;
    reason?: Prisma.StringNullableWithAggregatesFilter<'ReviewStatusHistory'> | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<'ReviewStatusHistory'> | Date | string;
};
export type ReviewStatusHistoryCreateInput = {
    id?: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
    review: Prisma.ReviewCreateNestedOneWithoutStatusHistoryInput;
};
export type ReviewStatusHistoryUncheckedCreateInput = {
    id?: string;
    reviewId: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
};
export type ReviewStatusHistoryUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    review?: Prisma.ReviewUpdateOneRequiredWithoutStatusHistoryNestedInput;
};
export type ReviewStatusHistoryUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    reviewId?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistoryCreateManyInput = {
    id?: string;
    reviewId: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
};
export type ReviewStatusHistoryUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistoryUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    reviewId?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistoryListRelationFilter = {
    every?: Prisma.ReviewStatusHistoryWhereInput;
    some?: Prisma.ReviewStatusHistoryWhereInput;
    none?: Prisma.ReviewStatusHistoryWhereInput;
};
export type ReviewStatusHistoryOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ReviewStatusHistoryCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    previousStatus?: Prisma.SortOrder;
    newStatus?: Prisma.SortOrder;
    reason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewStatusHistoryMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    previousStatus?: Prisma.SortOrder;
    newStatus?: Prisma.SortOrder;
    reason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewStatusHistoryMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    reviewId?: Prisma.SortOrder;
    previousStatus?: Prisma.SortOrder;
    newStatus?: Prisma.SortOrder;
    reason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewStatusHistoryCreateNestedManyWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput> | Prisma.ReviewStatusHistoryCreateWithoutReviewInput[] | Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput | Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput[];
    createMany?: Prisma.ReviewStatusHistoryCreateManyReviewInputEnvelope;
    connect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
};
export type ReviewStatusHistoryUncheckedCreateNestedManyWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput> | Prisma.ReviewStatusHistoryCreateWithoutReviewInput[] | Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput | Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput[];
    createMany?: Prisma.ReviewStatusHistoryCreateManyReviewInputEnvelope;
    connect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
};
export type ReviewStatusHistoryUpdateManyWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput> | Prisma.ReviewStatusHistoryCreateWithoutReviewInput[] | Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput | Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput[];
    upsert?: Prisma.ReviewStatusHistoryUpsertWithWhereUniqueWithoutReviewInput | Prisma.ReviewStatusHistoryUpsertWithWhereUniqueWithoutReviewInput[];
    createMany?: Prisma.ReviewStatusHistoryCreateManyReviewInputEnvelope;
    set?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    update?: Prisma.ReviewStatusHistoryUpdateWithWhereUniqueWithoutReviewInput | Prisma.ReviewStatusHistoryUpdateWithWhereUniqueWithoutReviewInput[];
    updateMany?: Prisma.ReviewStatusHistoryUpdateManyWithWhereWithoutReviewInput | Prisma.ReviewStatusHistoryUpdateManyWithWhereWithoutReviewInput[];
    deleteMany?: Prisma.ReviewStatusHistoryScalarWhereInput | Prisma.ReviewStatusHistoryScalarWhereInput[];
};
export type ReviewStatusHistoryUncheckedUpdateManyWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput> | Prisma.ReviewStatusHistoryCreateWithoutReviewInput[] | Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput[];
    connectOrCreate?: Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput | Prisma.ReviewStatusHistoryCreateOrConnectWithoutReviewInput[];
    upsert?: Prisma.ReviewStatusHistoryUpsertWithWhereUniqueWithoutReviewInput | Prisma.ReviewStatusHistoryUpsertWithWhereUniqueWithoutReviewInput[];
    createMany?: Prisma.ReviewStatusHistoryCreateManyReviewInputEnvelope;
    set?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    disconnect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    delete?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    connect?: Prisma.ReviewStatusHistoryWhereUniqueInput | Prisma.ReviewStatusHistoryWhereUniqueInput[];
    update?: Prisma.ReviewStatusHistoryUpdateWithWhereUniqueWithoutReviewInput | Prisma.ReviewStatusHistoryUpdateWithWhereUniqueWithoutReviewInput[];
    updateMany?: Prisma.ReviewStatusHistoryUpdateManyWithWhereWithoutReviewInput | Prisma.ReviewStatusHistoryUpdateManyWithWhereWithoutReviewInput[];
    deleteMany?: Prisma.ReviewStatusHistoryScalarWhereInput | Prisma.ReviewStatusHistoryScalarWhereInput[];
};
export type NullableEnumReviewStatusFieldUpdateOperationsInput = {
    set?: $Enums.ReviewStatus | null;
};
export type ReviewStatusHistoryCreateWithoutReviewInput = {
    id?: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
};
export type ReviewStatusHistoryUncheckedCreateWithoutReviewInput = {
    id?: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
};
export type ReviewStatusHistoryCreateOrConnectWithoutReviewInput = {
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
    create: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput>;
};
export type ReviewStatusHistoryCreateManyReviewInputEnvelope = {
    data: Prisma.ReviewStatusHistoryCreateManyReviewInput | Prisma.ReviewStatusHistoryCreateManyReviewInput[];
    skipDuplicates?: boolean;
};
export type ReviewStatusHistoryUpsertWithWhereUniqueWithoutReviewInput = {
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
    update: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedUpdateWithoutReviewInput>;
    create: Prisma.XOR<Prisma.ReviewStatusHistoryCreateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedCreateWithoutReviewInput>;
};
export type ReviewStatusHistoryUpdateWithWhereUniqueWithoutReviewInput = {
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
    data: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateWithoutReviewInput, Prisma.ReviewStatusHistoryUncheckedUpdateWithoutReviewInput>;
};
export type ReviewStatusHistoryUpdateManyWithWhereWithoutReviewInput = {
    where: Prisma.ReviewStatusHistoryScalarWhereInput;
    data: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateManyMutationInput, Prisma.ReviewStatusHistoryUncheckedUpdateManyWithoutReviewInput>;
};
export type ReviewStatusHistoryScalarWhereInput = {
    AND?: Prisma.ReviewStatusHistoryScalarWhereInput | Prisma.ReviewStatusHistoryScalarWhereInput[];
    OR?: Prisma.ReviewStatusHistoryScalarWhereInput[];
    NOT?: Prisma.ReviewStatusHistoryScalarWhereInput | Prisma.ReviewStatusHistoryScalarWhereInput[];
    id?: Prisma.UuidFilter<'ReviewStatusHistory'> | string;
    reviewId?: Prisma.UuidFilter<'ReviewStatusHistory'> | string;
    previousStatus?: Prisma.EnumReviewStatusNullableFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFilter<'ReviewStatusHistory'> | $Enums.ReviewStatus;
    reason?: Prisma.StringNullableFilter<'ReviewStatusHistory'> | string | null;
    createdAt?: Prisma.DateTimeFilter<'ReviewStatusHistory'> | Date | string;
};
export type ReviewStatusHistoryCreateManyReviewInput = {
    id?: string;
    previousStatus?: $Enums.ReviewStatus | null;
    newStatus: $Enums.ReviewStatus;
    reason?: string | null;
    createdAt?: Date | string;
};
export type ReviewStatusHistoryUpdateWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistoryUncheckedUpdateWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistoryUncheckedUpdateManyWithoutReviewInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    previousStatus?: Prisma.NullableEnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus | null;
    newStatus?: Prisma.EnumReviewStatusFieldUpdateOperationsInput | $Enums.ReviewStatus;
    reason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewStatusHistorySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    previousStatus?: boolean;
    newStatus?: boolean;
    reason?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewStatusHistory']>;
export type ReviewStatusHistorySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    previousStatus?: boolean;
    newStatus?: boolean;
    reason?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewStatusHistory']>;
export type ReviewStatusHistorySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    reviewId?: boolean;
    previousStatus?: boolean;
    newStatus?: boolean;
    reason?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewStatusHistory']>;
export type ReviewStatusHistorySelectScalar = {
    id?: boolean;
    reviewId?: boolean;
    previousStatus?: boolean;
    newStatus?: boolean;
    reason?: boolean;
    createdAt?: boolean;
};
export type ReviewStatusHistoryOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<'id' | 'reviewId' | 'previousStatus' | 'newStatus' | 'reason' | 'createdAt', ExtArgs['result']['reviewStatusHistory']>;
export type ReviewStatusHistoryInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type ReviewStatusHistoryIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type ReviewStatusHistoryIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type $ReviewStatusHistoryPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: 'ReviewStatusHistory';
    objects: {
        review: Prisma.$ReviewPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        reviewId: string;
        previousStatus: $Enums.ReviewStatus | null;
        newStatus: $Enums.ReviewStatus;
        reason: string | null;
        createdAt: Date;
    }, ExtArgs['result']['reviewStatusHistory']>;
    composites: {};
};
export type ReviewStatusHistoryGetPayload<S extends boolean | null | undefined | ReviewStatusHistoryDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload, S>;
export type ReviewStatusHistoryCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReviewStatusHistoryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReviewStatusHistoryCountAggregateInputType | true;
};
export interface ReviewStatusHistoryDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReviewStatusHistory'];
        meta: {
            name: 'ReviewStatusHistory';
        };
    };
    /**
     * Find zero or one ReviewStatusHistory that matches the filter.
     * @param {ReviewStatusHistoryFindUniqueArgs} args - Arguments to find a ReviewStatusHistory
     * @example
     * // Get one ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReviewStatusHistoryFindUniqueArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'findUnique', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReviewStatusHistory that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReviewStatusHistoryFindUniqueOrThrowArgs} args - Arguments to find a ReviewStatusHistory
     * @example
     * // Get one ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReviewStatusHistoryFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'findUniqueOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReviewStatusHistory that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryFindFirstArgs} args - Arguments to find a ReviewStatusHistory
     * @example
     * // Get one ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReviewStatusHistoryFindFirstArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'findFirst', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReviewStatusHistory that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryFindFirstOrThrowArgs} args - Arguments to find a ReviewStatusHistory
     * @example
     * // Get one ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReviewStatusHistoryFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'findFirstOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReviewStatusHistories that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReviewStatusHistories
     * const reviewStatusHistories = await prisma.reviewStatusHistory.findMany()
     *
     * // Get first 10 ReviewStatusHistories
     * const reviewStatusHistories = await prisma.reviewStatusHistory.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const reviewStatusHistoryWithIdOnly = await prisma.reviewStatusHistory.findMany({ select: { id: true } })
     *
     */
    findMany<T extends ReviewStatusHistoryFindManyArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'findMany', GlobalOmitOptions>>;
    /**
     * Create a ReviewStatusHistory.
     * @param {ReviewStatusHistoryCreateArgs} args - Arguments to create a ReviewStatusHistory.
     * @example
     * // Create one ReviewStatusHistory
     * const ReviewStatusHistory = await prisma.reviewStatusHistory.create({
     *   data: {
     *     // ... data to create a ReviewStatusHistory
     *   }
     * })
     *
     */
    create<T extends ReviewStatusHistoryCreateArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryCreateArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'create', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReviewStatusHistories.
     * @param {ReviewStatusHistoryCreateManyArgs} args - Arguments to create many ReviewStatusHistories.
     * @example
     * // Create many ReviewStatusHistories
     * const reviewStatusHistory = await prisma.reviewStatusHistory.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReviewStatusHistoryCreateManyArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReviewStatusHistories and returns the data saved in the database.
     * @param {ReviewStatusHistoryCreateManyAndReturnArgs} args - Arguments to create many ReviewStatusHistories.
     * @example
     * // Create many ReviewStatusHistories
     * const reviewStatusHistory = await prisma.reviewStatusHistory.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReviewStatusHistories and only return the `id`
     * const reviewStatusHistoryWithIdOnly = await prisma.reviewStatusHistory.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReviewStatusHistoryCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'createManyAndReturn', GlobalOmitOptions>>;
    /**
     * Delete a ReviewStatusHistory.
     * @param {ReviewStatusHistoryDeleteArgs} args - Arguments to delete one ReviewStatusHistory.
     * @example
     * // Delete one ReviewStatusHistory
     * const ReviewStatusHistory = await prisma.reviewStatusHistory.delete({
     *   where: {
     *     // ... filter to delete one ReviewStatusHistory
     *   }
     * })
     *
     */
    delete<T extends ReviewStatusHistoryDeleteArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryDeleteArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'delete', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReviewStatusHistory.
     * @param {ReviewStatusHistoryUpdateArgs} args - Arguments to update one ReviewStatusHistory.
     * @example
     * // Update one ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReviewStatusHistoryUpdateArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryUpdateArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'update', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReviewStatusHistories.
     * @param {ReviewStatusHistoryDeleteManyArgs} args - Arguments to filter ReviewStatusHistories to delete.
     * @example
     * // Delete a few ReviewStatusHistories
     * const { count } = await prisma.reviewStatusHistory.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReviewStatusHistoryDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReviewStatusHistoryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReviewStatusHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReviewStatusHistories
     * const reviewStatusHistory = await prisma.reviewStatusHistory.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReviewStatusHistoryUpdateManyArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReviewStatusHistories and returns the data updated in the database.
     * @param {ReviewStatusHistoryUpdateManyAndReturnArgs} args - Arguments to update many ReviewStatusHistories.
     * @example
     * // Update many ReviewStatusHistories
     * const reviewStatusHistory = await prisma.reviewStatusHistory.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReviewStatusHistories and only return the `id`
     * const reviewStatusHistoryWithIdOnly = await prisma.reviewStatusHistory.updateManyAndReturn({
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
    updateManyAndReturn<T extends ReviewStatusHistoryUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'updateManyAndReturn', GlobalOmitOptions>>;
    /**
     * Create or update one ReviewStatusHistory.
     * @param {ReviewStatusHistoryUpsertArgs} args - Arguments to update or create a ReviewStatusHistory.
     * @example
     * // Update or create a ReviewStatusHistory
     * const reviewStatusHistory = await prisma.reviewStatusHistory.upsert({
     *   create: {
     *     // ... data to create a ReviewStatusHistory
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReviewStatusHistory we want to update
     *   }
     * })
     */
    upsert<T extends ReviewStatusHistoryUpsertArgs>(args: Prisma.SelectSubset<T, ReviewStatusHistoryUpsertArgs<ExtArgs>>): Prisma.Prisma__ReviewStatusHistoryClient<runtime.Types.Result.GetResult<Prisma.$ReviewStatusHistoryPayload<ExtArgs>, T, 'upsert', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReviewStatusHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryCountArgs} args - Arguments to filter ReviewStatusHistories to count.
     * @example
     * // Count the number of ReviewStatusHistories
     * const count = await prisma.reviewStatusHistory.count({
     *   where: {
     *     // ... the filter for the ReviewStatusHistories we want to count
     *   }
     * })
     **/
    count<T extends ReviewStatusHistoryCountArgs>(args?: Prisma.Subset<T, ReviewStatusHistoryCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReviewStatusHistoryCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReviewStatusHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ReviewStatusHistoryAggregateArgs>(args: Prisma.Subset<T, ReviewStatusHistoryAggregateArgs>): Prisma.PrismaPromise<GetReviewStatusHistoryAggregateType<T>>;
    /**
     * Group by ReviewStatusHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewStatusHistoryGroupByArgs} args - Group by arguments.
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
    groupBy<T extends ReviewStatusHistoryGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends (Prisma.True extends HasSelectOrTake ? {
        orderBy: ReviewStatusHistoryGroupByArgs['orderBy'];
    } : {
        orderBy?: ReviewStatusHistoryGroupByArgs['orderBy'];
    }), OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends (T['by'] extends never[] ? Prisma.True : Prisma.False), InputErrors extends (ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [Error, 'Field ', P, ` in "having" needs to be provided in "by"`];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields])>(args: Prisma.SubsetIntersection<T, ReviewStatusHistoryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReviewStatusHistoryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReviewStatusHistory model
     */
    readonly fields: ReviewStatusHistoryFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReviewStatusHistory.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReviewStatusHistoryClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: 'PrismaPromise';
    review<T extends Prisma.ReviewDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ReviewDefaultArgs<ExtArgs>>): Prisma.Prisma__ReviewClient<runtime.Types.Result.GetResult<Prisma.$ReviewPayload<ExtArgs>, T, 'findUniqueOrThrow', GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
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
 * Fields of the ReviewStatusHistory model
 */
export interface ReviewStatusHistoryFieldRefs {
    readonly id: Prisma.FieldRef<'ReviewStatusHistory', 'String'>;
    readonly reviewId: Prisma.FieldRef<'ReviewStatusHistory', 'String'>;
    readonly previousStatus: Prisma.FieldRef<'ReviewStatusHistory', 'ReviewStatus'>;
    readonly newStatus: Prisma.FieldRef<'ReviewStatusHistory', 'ReviewStatus'>;
    readonly reason: Prisma.FieldRef<'ReviewStatusHistory', 'String'>;
    readonly createdAt: Prisma.FieldRef<'ReviewStatusHistory', 'DateTime'>;
}
/**
 * ReviewStatusHistory findUnique
 */
export type ReviewStatusHistoryFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewStatusHistory to fetch.
     */
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
};
/**
 * ReviewStatusHistory findUniqueOrThrow
 */
export type ReviewStatusHistoryFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewStatusHistory to fetch.
     */
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
};
/**
 * ReviewStatusHistory findFirst
 */
export type ReviewStatusHistoryFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewStatusHistory to fetch.
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewStatusHistories to fetch.
     */
    orderBy?: Prisma.ReviewStatusHistoryOrderByWithRelationInput | Prisma.ReviewStatusHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReviewStatusHistories.
     */
    cursor?: Prisma.ReviewStatusHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewStatusHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewStatusHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewStatusHistories.
     */
    distinct?: Prisma.ReviewStatusHistoryScalarFieldEnum | Prisma.ReviewStatusHistoryScalarFieldEnum[];
};
/**
 * ReviewStatusHistory findFirstOrThrow
 */
export type ReviewStatusHistoryFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewStatusHistory to fetch.
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewStatusHistories to fetch.
     */
    orderBy?: Prisma.ReviewStatusHistoryOrderByWithRelationInput | Prisma.ReviewStatusHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReviewStatusHistories.
     */
    cursor?: Prisma.ReviewStatusHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewStatusHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewStatusHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewStatusHistories.
     */
    distinct?: Prisma.ReviewStatusHistoryScalarFieldEnum | Prisma.ReviewStatusHistoryScalarFieldEnum[];
};
/**
 * ReviewStatusHistory findMany
 */
export type ReviewStatusHistoryFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewStatusHistories to fetch.
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewStatusHistories to fetch.
     */
    orderBy?: Prisma.ReviewStatusHistoryOrderByWithRelationInput | Prisma.ReviewStatusHistoryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReviewStatusHistories.
     */
    cursor?: Prisma.ReviewStatusHistoryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewStatusHistories from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewStatusHistories.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewStatusHistories.
     */
    distinct?: Prisma.ReviewStatusHistoryScalarFieldEnum | Prisma.ReviewStatusHistoryScalarFieldEnum[];
};
/**
 * ReviewStatusHistory create
 */
export type ReviewStatusHistoryCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * The data needed to create a ReviewStatusHistory.
     */
    data: Prisma.XOR<Prisma.ReviewStatusHistoryCreateInput, Prisma.ReviewStatusHistoryUncheckedCreateInput>;
};
/**
 * ReviewStatusHistory createMany
 */
export type ReviewStatusHistoryCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReviewStatusHistories.
     */
    data: Prisma.ReviewStatusHistoryCreateManyInput | Prisma.ReviewStatusHistoryCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReviewStatusHistory createManyAndReturn
 */
export type ReviewStatusHistoryCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * The data used to create many ReviewStatusHistories.
     */
    data: Prisma.ReviewStatusHistoryCreateManyInput | Prisma.ReviewStatusHistoryCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryIncludeCreateManyAndReturn<ExtArgs> | null;
};
/**
 * ReviewStatusHistory update
 */
export type ReviewStatusHistoryUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * The data needed to update a ReviewStatusHistory.
     */
    data: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateInput, Prisma.ReviewStatusHistoryUncheckedUpdateInput>;
    /**
     * Choose, which ReviewStatusHistory to update.
     */
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
};
/**
 * ReviewStatusHistory updateMany
 */
export type ReviewStatusHistoryUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReviewStatusHistories.
     */
    data: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateManyMutationInput, Prisma.ReviewStatusHistoryUncheckedUpdateManyInput>;
    /**
     * Filter which ReviewStatusHistories to update
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * Limit how many ReviewStatusHistories to update.
     */
    limit?: number;
};
/**
 * ReviewStatusHistory updateManyAndReturn
 */
export type ReviewStatusHistoryUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * The data used to update ReviewStatusHistories.
     */
    data: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateManyMutationInput, Prisma.ReviewStatusHistoryUncheckedUpdateManyInput>;
    /**
     * Filter which ReviewStatusHistories to update
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * Limit how many ReviewStatusHistories to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryIncludeUpdateManyAndReturn<ExtArgs> | null;
};
/**
 * ReviewStatusHistory upsert
 */
export type ReviewStatusHistoryUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * The filter to search for the ReviewStatusHistory to update in case it exists.
     */
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
    /**
     * In case the ReviewStatusHistory found by the `where` argument doesn't exist, create a new ReviewStatusHistory with this data.
     */
    create: Prisma.XOR<Prisma.ReviewStatusHistoryCreateInput, Prisma.ReviewStatusHistoryUncheckedCreateInput>;
    /**
     * In case the ReviewStatusHistory was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReviewStatusHistoryUpdateInput, Prisma.ReviewStatusHistoryUncheckedUpdateInput>;
};
/**
 * ReviewStatusHistory delete
 */
export type ReviewStatusHistoryDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
    /**
     * Filter which ReviewStatusHistory to delete.
     */
    where: Prisma.ReviewStatusHistoryWhereUniqueInput;
};
/**
 * ReviewStatusHistory deleteMany
 */
export type ReviewStatusHistoryDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReviewStatusHistories to delete
     */
    where?: Prisma.ReviewStatusHistoryWhereInput;
    /**
     * Limit how many ReviewStatusHistories to delete.
     */
    limit?: number;
};
/**
 * ReviewStatusHistory without action
 */
export type ReviewStatusHistoryDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewStatusHistory
     */
    select?: Prisma.ReviewStatusHistorySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewStatusHistory
     */
    omit?: Prisma.ReviewStatusHistoryOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewStatusHistoryInclude<ExtArgs> | null;
};
