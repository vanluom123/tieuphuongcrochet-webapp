import {API_ROUTES} from "../constant";
import {DataType, ListParams, Post, ResponseData} from "../definitions";
import apiService from "./apiService";
import {getAvatar} from "../utils";
import apiJwtService from "./apiJwtService";
import {notification} from "../notify";
import {map} from "lodash";
import {sfEqual} from "spring-filter-query-builder";
import {ALL_ITEM} from "../constant";

const buildBlogFilter = (params: ListParams): string => {
    const filterParts: string[] = [];

    // Add search filter if exists
    if (params.filter) {
        filterParts.push(params.filter);
    }

    // Add category filter if exists and not 'all'
    if (params.categoryId && params.categoryId !== ALL_ITEM.key) {
        filterParts.push(sfEqual('blogCategory.id', params.categoryId).toString());
    }

    return filterParts.length > 0 ? filterParts.join(' and ') : '';
};

export const fetchBlogs = async (params: ListParams, next?: NextFetchRequestConfig): Promise<{
    data: DataType[],
    totalRecords: number
}> => {
    try {
        const res: ResponseData<any> = await apiService({
            endpoint: API_ROUTES.BLOGS,
            method: 'GET',
            queryParams: {
                pageNo: params.pageNo.toString(),
                pageSize: params.pageSize.toString(),
                sortBy: params.sortBy as string,
                sortDir: params.sortDir as string,
                filter: buildBlogFilter(params),
            },
            next,
        });

        if (!res.success) {
            notification.error({message: 'Failed', description: res.message})
            return {data: [], totalRecords: 0}
        }

        const newData = map(res.data.contents, item => ({
            ...item,
            key: item.id,
            name: item.title,
            src: item?.fileContent || item.files?.[0]?.fileContent,
        }));

        return {
            data: newData as DataType[],
            totalRecords: res.data.totalElements || 0
        };
    } catch (error) {
        console.error('Error fetching blogs:', error);
        return {data: [], totalRecords: 0};
    }
};

export const fetchPostDetail = async (id: string, next?: NextFetchRequestConfig): Promise<Post> => {
    const res: ResponseData<any> = await apiService({
        endpoint: `${API_ROUTES.BLOGS}/${id}`,
        method: 'GET',
        next
    });

    if (!res.success) {
        notification.error({message: 'Failed', description: res.message})
        return {} as Post;
    }

    return {
        ...res.data,
        src: getAvatar(res.data.files || []),
        files: res.data.files ? map(res.data.files, f => ({...f, url: f?.fileContent})) : [],
    };
};

export const deletePost = async (id: string): Promise<void> => {
    const res: ResponseData<any> = await apiJwtService({
        endpoint: `${API_ROUTES.BLOGS}/${id}`,
        method: 'DELETE'
    });
    if (!res.success) {
        notification.error({message: 'Failed', description: res.message})
    }
    if (res.success) {
        notification.success({message: 'Success', description: 'Delete post successfully'})
    }
};

export const createUpdatePost = async (data: Post & { blogCategoryId?: string }): Promise<ResponseData<any>> => {
    const res: ResponseData<any> = await apiJwtService({
        endpoint: API_ROUTES.BLOGS,
        method: 'POST',
        data,
    });

    if (!res.success) {
        notification.error({message: 'Failed', description: res.message})
    }

    if (res.success && !data.id) {
        notification.success({message: 'Success', description: 'Create post successfully'})
    }

    if (res.success && data.id) {
        notification.success({message: 'Success', description: 'Update post successfully'})
    }

    return res;
};
