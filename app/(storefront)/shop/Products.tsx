'use client'
import { useEffect, useRef, useState } from 'react'
import {useRouter} from "next/navigation";
import HeaderPart from '@/app/components/layout/section-heading';
import {ALL_ITEM, ROUTE_PATH} from '@/app/lib/constants';
import {Category, DataTableState, DataType, initialListParams} from '@/app/lib/types';
import ViewTable from '@/app/components/ui/catalog-grid/CatalogGrid';
import {fetchProducts} from '@/app/lib/services/productService';
import {sfLike, sfOr} from "spring-filter-query-builder";
import {debounce} from '@/app/lib/utils';

interface ProductsProps {
    initialData: DataTableState;
    categories: Category[];
}

const Products = ({initialData, categories}: ProductsProps) => {
    const [state, setState] = useState(initialData);
    const [params, setParams] = useState(initialListParams);
    const isInitialMount = useRef(true);

    const router = useRouter();

    const onPageChange = (current: number, pageSize: number) => {
        const newParams = {
            ...params,
            pageNo: current - 1,
            pageSize: pageSize,
        }
        setParams(newParams)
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
                const {data, totalRecords} = await fetchProducts(params);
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

    const onSearchProducts = (value: string) => {
        setParams(prevParams => {
            const newFilter = sfOr([
                sfLike('name', value),
                sfLike('description', value)
            ]).toString();
            return {
                ...prevParams,
                filter: newFilter
            }
        })
    }

    const onViewProduct = (id: string | number) => {
        router.push(`${ROUTE_PATH.SHOP}/${id}`);
    };

    const onTabChange = (key: string | number) => {
        setParams(prevParams => ({
            ...prevParams,
            categoryId: key === ALL_ITEM.key ? '' : key as string
        }));
    }

    return (
        <div className='shop-page scroll-animate'>
            <HeaderPart titleId='Shop.title' descriptionId='Shop.description'/>
            <ViewTable
                mode='Product'
                onReadDetail={(id) => onViewProduct(id)}
                dataSource={state.data}
                total={state.totalRecord}
                loading={state.loading}
                isShowTabs
                itemsTabs={categories as DataType[]}
                pageIndex={params.pageNo}
                pageSize={params.pageSize}
                onPageChange={onPageChange}
                onSearch={onSearchProducts}
                onTabChange={onTabChange}
            />
        </div>
    )
}

export default Products;