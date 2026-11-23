import type * as runtime from '@prisma/client/runtime/client';
import type * as Prisma from '../internal/prismaNamespace.js';
/**
 * Model ReviewSource
 *
 */
export type ReviewSourceModel = runtime.Types.Result.DefaultSelection<Prisma.$ReviewSourcePayload>;
export type AggregateReviewSource = {
    _count: ReviewSourceCountAggregateOutputType | null;
    _min: ReviewSourceMinAggregateOutputType | null;
    _max: ReviewSourceMaxAggregateOutputType | null;
};
export type ReviewSourceMinAggregateOutputType = {
    reviewId: string | null;
    sourceCode: string | null;
    createdAt: Date | null;
};
export type ReviewSourceMaxAggregateOutputType = {
    reviewId: string | null;
    sourceCode: string | null;
    createdAt: Date | null;
};
export type ReviewSourceCountAggregateOutputType = {
    reviewId: number;
    sourceCode: number;
    createdAt: number;
    _all: number;
};
export type ReviewSourceMinAggregateInputType = {
    reviewId?: true;
    sourceCode?: true;
    createdAt?: true;
};
export type ReviewSourceMaxAggregateInputType = {
    reviewId?: true;
    sourceCode?: true;
    createdAt?: true;
};
export type ReviewSourceCountAggregateInputType = {
    reviewId?: true;
    sourceCode?: true;
    createdAt?: true;
    _all?: true;
};
export type ReviewSourceAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReviewSource to aggregate.
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewSources to fetch.
     */
    orderBy?: Prisma.ReviewSourceOrderByWithRelationInput | Prisma.ReviewSourceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReviewSourceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewSources from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewSources.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReviewSources
     **/
    _count?: true | ReviewSourceCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
     **/
    _min?: ReviewSourceMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
     **/
    _max?: ReviewSourceMaxAggregateInputType;
};
export type GetReviewSourceAggregateType<T extends ReviewSourceAggregateArgs> = {
    [P in keyof T & keyof AggregateReviewSource]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReviewSource[P]> : Prisma.GetScalarType<T[P], AggregateReviewSource[P]>;
};
export type ReviewSourceGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReviewSourceWhereInput;
    orderBy?: Prisma.ReviewSourceOrderByWithAggregationInput | Prisma.ReviewSourceOrderByWithAggregationInput[];
    by: Prisma.ReviewSourceScalarFieldEnum[] | Prisma.ReviewSourceScalarFieldEnum;
    having?: Prisma.ReviewSourceScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReviewSourceCountAggregateInputType | true;
    _min?: ReviewSourceMinAggregateInputType;
    _max?: ReviewSourceMaxAggregateInputType;
};
export type ReviewSourceGroupByOutputType = {
    reviewId: string;
    sourceCode: string;
    createdAt: Date;
    _count: ReviewSourceCountAggregateOutputType | null;
    _min: ReviewSourceMinAggregateOutputType | null;
    _max: ReviewSourceMaxAggregateOutputType | null;
};
export type GetReviewSourceGroupByPayload<T extends ReviewSourceGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReviewSourceGroupByOutputType, T['by']> & {
    [P in keyof T & keyof ReviewSourceGroupByOutputType]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReviewSourceGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReviewSourceGroupByOutputType[P]>;
}>>;
export type ReviewSourceWhereInput = {
    AND?: Prisma.ReviewSourceWhereInput | Prisma.ReviewSourceWhereInput[];
    OR?: Prisma.ReviewSourceWhereInput[];
    NOT?: Prisma.ReviewSourceWhereInput | Prisma.ReviewSourceWhereInput[];
    reviewId?: Prisma.UuidFilter<'ReviewSource'> | string;
    sourceCode?: Prisma.StringFilter<'ReviewSource'> | string;
    createdAt?: Prisma.DateTimeFilter<'ReviewSource'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewScalarRelationFilter, Prisma.ReviewWhereInput>;
};
export type ReviewSourceOrderByWithRelationInput = {
    reviewId?: Prisma.SortOrder;
    sourceCode?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    review?: Prisma.ReviewOrderByWithRelationInput;
};
export type ReviewSourceWhereUniqueInput = Prisma.AtLeast<{
    reviewId?: string;
    AND?: Prisma.ReviewSourceWhereInput | Prisma.ReviewSourceWhereInput[];
    OR?: Prisma.ReviewSourceWhereInput[];
    NOT?: Prisma.ReviewSourceWhereInput | Prisma.ReviewSourceWhereInput[];
    sourceCode?: Prisma.StringFilter<'ReviewSource'> | string;
    createdAt?: Prisma.DateTimeFilter<'ReviewSource'> | Date | string;
    review?: Prisma.XOR<Prisma.ReviewScalarRelationFilter, Prisma.ReviewWhereInput>;
}, 'reviewId'>;
export type ReviewSourceOrderByWithAggregationInput = {
    reviewId?: Prisma.SortOrder;
    sourceCode?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ReviewSourceCountOrderByAggregateInput;
    _max?: Prisma.ReviewSourceMaxOrderByAggregateInput;
    _min?: Prisma.ReviewSourceMinOrderByAggregateInput;
};
export type ReviewSourceScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReviewSourceScalarWhereWithAggregatesInput | Prisma.ReviewSourceScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReviewSourceScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReviewSourceScalarWhereWithAggregatesInput | Prisma.ReviewSourceScalarWhereWithAggregatesInput[];
    reviewId?: Prisma.UuidWithAggregatesFilter<'ReviewSource'> | string;
    sourceCode?: Prisma.StringWithAggregatesFilter<'ReviewSource'> | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<'ReviewSource'> | Date | string;
};
export type ReviewSourceCreateInput = {
    sourceCode: string;
    createdAt?: Date | string;
    review: Prisma.ReviewCreateNestedOneWithoutSourceInput;
};
export type ReviewSourceUncheckedCreateInput = {
    reviewId: string;
    sourceCode: string;
    createdAt?: Date | string;
};
export type ReviewSourceUpdateInput = {
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    review?: Prisma.ReviewUpdateOneRequiredWithoutSourceNestedInput;
};
export type ReviewSourceUncheckedUpdateInput = {
    reviewId?: Prisma.StringFieldUpdateOperationsInput | string;
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewSourceCreateManyInput = {
    reviewId: string;
    sourceCode: string;
    createdAt?: Date | string;
};
export type ReviewSourceUpdateManyMutationInput = {
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewSourceUncheckedUpdateManyInput = {
    reviewId?: Prisma.StringFieldUpdateOperationsInput | string;
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewSourceNullableScalarRelationFilter = {
    is?: Prisma.ReviewSourceWhereInput | null;
    isNot?: Prisma.ReviewSourceWhereInput | null;
};
export type ReviewSourceCountOrderByAggregateInput = {
    reviewId?: Prisma.SortOrder;
    sourceCode?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewSourceMaxOrderByAggregateInput = {
    reviewId?: Prisma.SortOrder;
    sourceCode?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewSourceMinOrderByAggregateInput = {
    reviewId?: Prisma.SortOrder;
    sourceCode?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReviewSourceCreateNestedOneWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
    connectOrCreate?: Prisma.ReviewSourceCreateOrConnectWithoutReviewInput;
    connect?: Prisma.ReviewSourceWhereUniqueInput;
};
export type ReviewSourceUncheckedCreateNestedOneWithoutReviewInput = {
    create?: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
    connectOrCreate?: Prisma.ReviewSourceCreateOrConnectWithoutReviewInput;
    connect?: Prisma.ReviewSourceWhereUniqueInput;
};
export type ReviewSourceUpdateOneWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
    connectOrCreate?: Prisma.ReviewSourceCreateOrConnectWithoutReviewInput;
    upsert?: Prisma.ReviewSourceUpsertWithoutReviewInput;
    disconnect?: Prisma.ReviewSourceWhereInput | boolean;
    delete?: Prisma.ReviewSourceWhereInput | boolean;
    connect?: Prisma.ReviewSourceWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ReviewSourceUpdateToOneWithWhereWithoutReviewInput, Prisma.ReviewSourceUpdateWithoutReviewInput>, Prisma.ReviewSourceUncheckedUpdateWithoutReviewInput>;
};
export type ReviewSourceUncheckedUpdateOneWithoutReviewNestedInput = {
    create?: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
    connectOrCreate?: Prisma.ReviewSourceCreateOrConnectWithoutReviewInput;
    upsert?: Prisma.ReviewSourceUpsertWithoutReviewInput;
    disconnect?: Prisma.ReviewSourceWhereInput | boolean;
    delete?: Prisma.ReviewSourceWhereInput | boolean;
    connect?: Prisma.ReviewSourceWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ReviewSourceUpdateToOneWithWhereWithoutReviewInput, Prisma.ReviewSourceUpdateWithoutReviewInput>, Prisma.ReviewSourceUncheckedUpdateWithoutReviewInput>;
};
export type ReviewSourceCreateWithoutReviewInput = {
    sourceCode: string;
    createdAt?: Date | string;
};
export type ReviewSourceUncheckedCreateWithoutReviewInput = {
    sourceCode: string;
    createdAt?: Date | string;
};
export type ReviewSourceCreateOrConnectWithoutReviewInput = {
    where: Prisma.ReviewSourceWhereUniqueInput;
    create: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
};
export type ReviewSourceUpsertWithoutReviewInput = {
    update: Prisma.XOR<Prisma.ReviewSourceUpdateWithoutReviewInput, Prisma.ReviewSourceUncheckedUpdateWithoutReviewInput>;
    create: Prisma.XOR<Prisma.ReviewSourceCreateWithoutReviewInput, Prisma.ReviewSourceUncheckedCreateWithoutReviewInput>;
    where?: Prisma.ReviewSourceWhereInput;
};
export type ReviewSourceUpdateToOneWithWhereWithoutReviewInput = {
    where?: Prisma.ReviewSourceWhereInput;
    data: Prisma.XOR<Prisma.ReviewSourceUpdateWithoutReviewInput, Prisma.ReviewSourceUncheckedUpdateWithoutReviewInput>;
};
export type ReviewSourceUpdateWithoutReviewInput = {
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewSourceUncheckedUpdateWithoutReviewInput = {
    sourceCode?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReviewSourceSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    reviewId?: boolean;
    sourceCode?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewSource']>;
export type ReviewSourceSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    reviewId?: boolean;
    sourceCode?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewSource']>;
export type ReviewSourceSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    reviewId?: boolean;
    sourceCode?: boolean;
    createdAt?: boolean;
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
}, ExtArgs['result']['reviewSource']>;
export type ReviewSourceSelectScalar = {
    reviewId?: boolean;
    sourceCode?: boolean;
    createdAt?: boolean;
};
export type ReviewSourceOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<'reviewId' | 'sourceCode' | 'createdAt', ExtArgs['result']['reviewSource']>;
export type ReviewSourceInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type ReviewSourceIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type ReviewSourceIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    review?: boolean | Prisma.ReviewDefaultArgs<ExtArgs>;
};
export type $ReviewSourcePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: 'ReviewSource';
    objects: {
        review: Prisma.$ReviewPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        reviewId: string;
        sourceCode: string;
        createdAt: Date;
    }, ExtArgs['result']['reviewSource']>;
    composites: {};
};
export type ReviewSourceGetPayload<S extends boolean | null | undefined | ReviewSourceDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload, S>;
export type ReviewSourceCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReviewSourceFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReviewSourceCountAggregateInputType | true;
};
export interface ReviewSourceDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReviewSource'];
        meta: {
            name: 'ReviewSource';
        };
    };
    /**
     * Find zero or one ReviewSource that matches the filter.
     * @param {ReviewSourceFindUniqueArgs} args - Arguments to find a ReviewSource
     * @example
     * // Get one ReviewSource
     * const reviewSource = await prisma.reviewSource.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReviewSourceFindUniqueArgs>(args: Prisma.SelectSubset<T, ReviewSourceFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'findUnique', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReviewSource that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReviewSourceFindUniqueOrThrowArgs} args - Arguments to find a ReviewSource
     * @example
     * // Get one ReviewSource
     * const reviewSource = await prisma.reviewSource.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReviewSourceFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReviewSourceFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'findUniqueOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReviewSource that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceFindFirstArgs} args - Arguments to find a ReviewSource
     * @example
     * // Get one ReviewSource
     * const reviewSource = await prisma.reviewSource.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReviewSourceFindFirstArgs>(args?: Prisma.SelectSubset<T, ReviewSourceFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'findFirst', GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReviewSource that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceFindFirstOrThrowArgs} args - Arguments to find a ReviewSource
     * @example
     * // Get one ReviewSource
     * const reviewSource = await prisma.reviewSource.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReviewSourceFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReviewSourceFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'findFirstOrThrow', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReviewSources that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReviewSources
     * const reviewSources = await prisma.reviewSource.findMany()
     *
     * // Get first 10 ReviewSources
     * const reviewSources = await prisma.reviewSource.findMany({ take: 10 })
     *
     * // Only select the `reviewId`
     * const reviewSourceWithReviewIdOnly = await prisma.reviewSource.findMany({ select: { reviewId: true } })
     *
     */
    findMany<T extends ReviewSourceFindManyArgs>(args?: Prisma.SelectSubset<T, ReviewSourceFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'findMany', GlobalOmitOptions>>;
    /**
     * Create a ReviewSource.
     * @param {ReviewSourceCreateArgs} args - Arguments to create a ReviewSource.
     * @example
     * // Create one ReviewSource
     * const ReviewSource = await prisma.reviewSource.create({
     *   data: {
     *     // ... data to create a ReviewSource
     *   }
     * })
     *
     */
    create<T extends ReviewSourceCreateArgs>(args: Prisma.SelectSubset<T, ReviewSourceCreateArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'create', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReviewSources.
     * @param {ReviewSourceCreateManyArgs} args - Arguments to create many ReviewSources.
     * @example
     * // Create many ReviewSources
     * const reviewSource = await prisma.reviewSource.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReviewSourceCreateManyArgs>(args?: Prisma.SelectSubset<T, ReviewSourceCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReviewSources and returns the data saved in the database.
     * @param {ReviewSourceCreateManyAndReturnArgs} args - Arguments to create many ReviewSources.
     * @example
     * // Create many ReviewSources
     * const reviewSource = await prisma.reviewSource.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReviewSources and only return the `reviewId`
     * const reviewSourceWithReviewIdOnly = await prisma.reviewSource.createManyAndReturn({
     *   select: { reviewId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReviewSourceCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReviewSourceCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'createManyAndReturn', GlobalOmitOptions>>;
    /**
     * Delete a ReviewSource.
     * @param {ReviewSourceDeleteArgs} args - Arguments to delete one ReviewSource.
     * @example
     * // Delete one ReviewSource
     * const ReviewSource = await prisma.reviewSource.delete({
     *   where: {
     *     // ... filter to delete one ReviewSource
     *   }
     * })
     *
     */
    delete<T extends ReviewSourceDeleteArgs>(args: Prisma.SelectSubset<T, ReviewSourceDeleteArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'delete', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReviewSource.
     * @param {ReviewSourceUpdateArgs} args - Arguments to update one ReviewSource.
     * @example
     * // Update one ReviewSource
     * const reviewSource = await prisma.reviewSource.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReviewSourceUpdateArgs>(args: Prisma.SelectSubset<T, ReviewSourceUpdateArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'update', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReviewSources.
     * @param {ReviewSourceDeleteManyArgs} args - Arguments to filter ReviewSources to delete.
     * @example
     * // Delete a few ReviewSources
     * const { count } = await prisma.reviewSource.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReviewSourceDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReviewSourceDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReviewSources.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReviewSources
     * const reviewSource = await prisma.reviewSource.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReviewSourceUpdateManyArgs>(args: Prisma.SelectSubset<T, ReviewSourceUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReviewSources and returns the data updated in the database.
     * @param {ReviewSourceUpdateManyAndReturnArgs} args - Arguments to update many ReviewSources.
     * @example
     * // Update many ReviewSources
     * const reviewSource = await prisma.reviewSource.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReviewSources and only return the `reviewId`
     * const reviewSourceWithReviewIdOnly = await prisma.reviewSource.updateManyAndReturn({
     *   select: { reviewId: true },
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
    updateManyAndReturn<T extends ReviewSourceUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReviewSourceUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'updateManyAndReturn', GlobalOmitOptions>>;
    /**
     * Create or update one ReviewSource.
     * @param {ReviewSourceUpsertArgs} args - Arguments to update or create a ReviewSource.
     * @example
     * // Update or create a ReviewSource
     * const reviewSource = await prisma.reviewSource.upsert({
     *   create: {
     *     // ... data to create a ReviewSource
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReviewSource we want to update
     *   }
     * })
     */
    upsert<T extends ReviewSourceUpsertArgs>(args: Prisma.SelectSubset<T, ReviewSourceUpsertArgs<ExtArgs>>): Prisma.Prisma__ReviewSourceClient<runtime.Types.Result.GetResult<Prisma.$ReviewSourcePayload<ExtArgs>, T, 'upsert', GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReviewSources.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceCountArgs} args - Arguments to filter ReviewSources to count.
     * @example
     * // Count the number of ReviewSources
     * const count = await prisma.reviewSource.count({
     *   where: {
     *     // ... the filter for the ReviewSources we want to count
     *   }
     * })
     **/
    count<T extends ReviewSourceCountArgs>(args?: Prisma.Subset<T, ReviewSourceCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReviewSourceCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReviewSource.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ReviewSourceAggregateArgs>(args: Prisma.Subset<T, ReviewSourceAggregateArgs>): Prisma.PrismaPromise<GetReviewSourceAggregateType<T>>;
    /**
     * Group by ReviewSource.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReviewSourceGroupByArgs} args - Group by arguments.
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
    groupBy<T extends ReviewSourceGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends (Prisma.True extends HasSelectOrTake ? {
        orderBy: ReviewSourceGroupByArgs['orderBy'];
    } : {
        orderBy?: ReviewSourceGroupByArgs['orderBy'];
    }), OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends (T['by'] extends never[] ? Prisma.True : Prisma.False), InputErrors extends (ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [Error, 'Field ', P, ` in "having" needs to be provided in "by"`];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields])>(args: Prisma.SubsetIntersection<T, ReviewSourceGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReviewSourceGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReviewSource model
     */
    readonly fields: ReviewSourceFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReviewSource.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReviewSourceClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
 * Fields of the ReviewSource model
 */
export interface ReviewSourceFieldRefs {
    readonly reviewId: Prisma.FieldRef<'ReviewSource', 'String'>;
    readonly sourceCode: Prisma.FieldRef<'ReviewSource', 'String'>;
    readonly createdAt: Prisma.FieldRef<'ReviewSource', 'DateTime'>;
}
/**
 * ReviewSource findUnique
 */
export type ReviewSourceFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewSource to fetch.
     */
    where: Prisma.ReviewSourceWhereUniqueInput;
};
/**
 * ReviewSource findUniqueOrThrow
 */
export type ReviewSourceFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewSource to fetch.
     */
    where: Prisma.ReviewSourceWhereUniqueInput;
};
/**
 * ReviewSource findFirst
 */
export type ReviewSourceFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewSource to fetch.
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewSources to fetch.
     */
    orderBy?: Prisma.ReviewSourceOrderByWithRelationInput | Prisma.ReviewSourceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReviewSources.
     */
    cursor?: Prisma.ReviewSourceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewSources from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewSources.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewSources.
     */
    distinct?: Prisma.ReviewSourceScalarFieldEnum | Prisma.ReviewSourceScalarFieldEnum[];
};
/**
 * ReviewSource findFirstOrThrow
 */
export type ReviewSourceFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewSource to fetch.
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewSources to fetch.
     */
    orderBy?: Prisma.ReviewSourceOrderByWithRelationInput | Prisma.ReviewSourceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReviewSources.
     */
    cursor?: Prisma.ReviewSourceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewSources from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewSources.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewSources.
     */
    distinct?: Prisma.ReviewSourceScalarFieldEnum | Prisma.ReviewSourceScalarFieldEnum[];
};
/**
 * ReviewSource findMany
 */
export type ReviewSourceFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter, which ReviewSources to fetch.
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReviewSources to fetch.
     */
    orderBy?: Prisma.ReviewSourceOrderByWithRelationInput | Prisma.ReviewSourceOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReviewSources.
     */
    cursor?: Prisma.ReviewSourceWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReviewSources from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReviewSources.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReviewSources.
     */
    distinct?: Prisma.ReviewSourceScalarFieldEnum | Prisma.ReviewSourceScalarFieldEnum[];
};
/**
 * ReviewSource create
 */
export type ReviewSourceCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * The data needed to create a ReviewSource.
     */
    data: Prisma.XOR<Prisma.ReviewSourceCreateInput, Prisma.ReviewSourceUncheckedCreateInput>;
};
/**
 * ReviewSource createMany
 */
export type ReviewSourceCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReviewSources.
     */
    data: Prisma.ReviewSourceCreateManyInput | Prisma.ReviewSourceCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReviewSource createManyAndReturn
 */
export type ReviewSourceCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * The data used to create many ReviewSources.
     */
    data: Prisma.ReviewSourceCreateManyInput | Prisma.ReviewSourceCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceIncludeCreateManyAndReturn<ExtArgs> | null;
};
/**
 * ReviewSource update
 */
export type ReviewSourceUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * The data needed to update a ReviewSource.
     */
    data: Prisma.XOR<Prisma.ReviewSourceUpdateInput, Prisma.ReviewSourceUncheckedUpdateInput>;
    /**
     * Choose, which ReviewSource to update.
     */
    where: Prisma.ReviewSourceWhereUniqueInput;
};
/**
 * ReviewSource updateMany
 */
export type ReviewSourceUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReviewSources.
     */
    data: Prisma.XOR<Prisma.ReviewSourceUpdateManyMutationInput, Prisma.ReviewSourceUncheckedUpdateManyInput>;
    /**
     * Filter which ReviewSources to update
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * Limit how many ReviewSources to update.
     */
    limit?: number;
};
/**
 * ReviewSource updateManyAndReturn
 */
export type ReviewSourceUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * The data used to update ReviewSources.
     */
    data: Prisma.XOR<Prisma.ReviewSourceUpdateManyMutationInput, Prisma.ReviewSourceUncheckedUpdateManyInput>;
    /**
     * Filter which ReviewSources to update
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * Limit how many ReviewSources to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceIncludeUpdateManyAndReturn<ExtArgs> | null;
};
/**
 * ReviewSource upsert
 */
export type ReviewSourceUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * The filter to search for the ReviewSource to update in case it exists.
     */
    where: Prisma.ReviewSourceWhereUniqueInput;
    /**
     * In case the ReviewSource found by the `where` argument doesn't exist, create a new ReviewSource with this data.
     */
    create: Prisma.XOR<Prisma.ReviewSourceCreateInput, Prisma.ReviewSourceUncheckedCreateInput>;
    /**
     * In case the ReviewSource was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReviewSourceUpdateInput, Prisma.ReviewSourceUncheckedUpdateInput>;
};
/**
 * ReviewSource delete
 */
export type ReviewSourceDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
    /**
     * Filter which ReviewSource to delete.
     */
    where: Prisma.ReviewSourceWhereUniqueInput;
};
/**
 * ReviewSource deleteMany
 */
export type ReviewSourceDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReviewSources to delete
     */
    where?: Prisma.ReviewSourceWhereInput;
    /**
     * Limit how many ReviewSources to delete.
     */
    limit?: number;
};
/**
 * ReviewSource without action
 */
export type ReviewSourceDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReviewSource
     */
    select?: Prisma.ReviewSourceSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReviewSource
     */
    omit?: Prisma.ReviewSourceOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReviewSourceInclude<ExtArgs> | null;
};
