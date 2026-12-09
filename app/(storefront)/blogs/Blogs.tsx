'use client'
import {Alert, Flex} from "antd";
import {useRouter} from "next/navigation";
import { useEffect, useRef, useState, useCallback } from 'react'
import {useTranslations} from "next-intl";

import ViewTable from '@/app/components/ui/catalog-grid/CatalogGrid';
import {DataTableState, DataType, initialListParams} from '@/app/lib/types';
import {fetchBlogs} from '@/app/lib/services/blogsService';
import {ROUTE_PATH, ALL_ITEM} from '@/app/lib/constants';
import {sfLike} from "spring-filter-query-builder";

interface BlogsProps {
    initialData: DataTableState
    blogCategories: DataType[]
}

const Blogs = ({initialData, blogCategories}: BlogsProps) => {

    const [state, setState] = useState(initialData);
    const [params, setParams] = useState(initialListParams);
    const isInitialMount = useRef(true);

    const t = useTranslations("Blog");
    const router = useRouter();

    const onPageChange = (current: number, pageSize: number) => {
        const newParams = {
            ...params,
            pageNo: current - 1,
            pageSize: pageSize,
        }
        setParams(newParams);
    }

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        let cancelled = false;
        const load = async () => {
            setState(prevState => ({...prevState, loading: true}));
            try {
                const {data, totalRecords} = await fetchBlogs(params);
                if (!cancelled) {
                    setState(prevState => ({...prevState, data, totalRecord: totalRecords}));
                }
            } finally {
                if (!cancelled) {
                    setState(prevState => ({...prevState, loading: false}));
                }
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [params]);

    const onSearchPosts = (value: string) => {
        setParams(prev => {
            const newFilter = sfLike('title', value).toString();
            return {
                ...prev,
                filter: newFilter
            }
        })
    }

    const onTabChange = useCallback((key: string | number) => {
        setParams((prev) => ({
            ...prev,
            categoryId: key === ALL_ITEM.key ? '' : (key as string),
        }));
    }, []);

    const onViewBlog = (id: string | number) => {
        router.push(`${ROUTE_PATH.BLOG}/${id}`);
    };

    return (
        <Flex vertical className='blog-page scroll-animate' gap={30}>
            <Alert
                type='success'
                className="animation-alert"
                message={t('message')}
                showIcon
            />
            <ViewTable
                mode='Blog'
                onReadDetail={(id) => onViewBlog(id)}
                pageIndex={params.pageNo}
                pageSize={params.pageSize}
                dataSource={state.data}
                onPageChange={onPageChange}
                onSearch={onSearchPosts}
                total={state.totalRecord}
                loading={state.loading}
                isShowTabs
                itemsTabs={blogCategories}
                onTabChange={onTabChange}
            />
        </Flex>
    )
}

export default Blogs;
