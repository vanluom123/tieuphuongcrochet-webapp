'use client'
import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {Category, DataTableState, initialListParams, SearchParams} from '@/app/lib/types';
import DataTable from '@/app/components/ui/admin-table/AdminTable';
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar';
import {deleteProduct, fetchProducts} from '@/app/lib/services/productService';
import {ROUTE_PATH} from '@/app/lib/constants';
import {notification} from '@/app/lib/notify';
import {fetchCategories} from '@/app/lib/services/categoryService';
import type { DataNode } from 'rc-tree-select/lib/interface';

const initialState: DataTableState = {
    loading: false,
    data: [],
    totalRecord: 0,
};

const Products = () => {
    const [state, setState] = useState(initialState);
    const [params, setParams] = useState(initialListParams)
    const categories = useRef<Category[]>([]);

    const t = useTranslations('Product');
    const router = useRouter();

    useEffect(() => {
        setState(prevState => ({...prevState, loading: true}));
        Promise.all([
            fetchProducts(params),
            fetchCategories()
        ])
            .then(([{data, totalRecords}, categoriesData]) => {
                setState(prevState => ({...prevState, data, totalRecord: totalRecords}));
                categories.current = categoriesData as Category[];
            })
            .finally(() => {
                setState(prevState => ({...prevState, loading: false}));
            });
    }, [params]);

    const onEditRecord = (id: string | number) => {
        router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${id}`)
    }

    const onDeleteRecord = async (rd: string | number) => {
        try {
            setState(prevState => ({...prevState, loading: true}));
            const res = await deleteProduct(rd as string);
            if (res.success) {
                notification.success({ message: 'Success', description: 'Delete product successfully' });
            } else {
                notification.error({ message: 'Failed', description: res.message });
            }
            // Refresh the data after successful deletion
            const {data, totalRecords} = await fetchProducts(params);
            setState(prevState => ({...prevState, data, totalRecord: totalRecords}));
        } catch (error) {
            console.error('Error deleting product:', error);
        } finally {
            setState(prevState => ({...prevState, loading: false}));
        }
    }

    const columns = [
        {
            title: t('Fields.name'),
            dataIndex: 'name',
        },
        {
            title: t('Fields.price'),
            dataIndex: 'price',
        },
        {
            title: t('Fields.currency_code'),
            dataIndex: 'currencyCode',
        },
    ]

    const onAddNew = () => {
        router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${ROUTE_PATH.CREATE}`)
    }

    const onPageChange = (pagination: any) => {
        const {current, pageSize} = pagination;
        const newParams = {
            ...params,
            pageNo: current - 1,
            pageSize: pageSize,
        }
        setParams(newParams)
    }

    const onSearchChange = (searchParams: SearchParams) => {
        const newParams = {
            ...params,
            ...searchParams
        }
        setParams(newParams)
    }

    return (
        <>
            <div className='products-admin'>
                <SearchTable
                    isShowFilter
                    onAddNew={onAddNew}
                    onSearchChange={onSearchChange}
                    loading={state.loading}
                    searchFields={['name', 'description']}
                    categories={categories.current as DataNode[]}
                />
                <div className='admin-table'>
                    <DataTable
                        loading={state.loading}
                        pageSize={params.pageSize}
                        pageIndex={params.pageNo}
                        isShowImage
                        visiblePagination
                        dataSource={state.data}
                        customColumns={columns}
                        totalPageSize={state.totalRecord}
                        onEditRecord={onEditRecord}
                        onTableChange={onPageChange}
                        onDeleteRecord={onDeleteRecord}
                    />
                </div>
            </div>
        </>
    )
}

export default Products;
