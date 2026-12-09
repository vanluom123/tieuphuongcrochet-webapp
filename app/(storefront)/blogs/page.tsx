import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ROUTE_PATH } from "@/app/lib/constants";
import Blogs from "./Blogs";
import { fetchBlogs } from "@/app/lib/services/blogsService";
import { initialListParams, DataType } from "@/app/lib/types";
import StructureData, { createArticleSchemaShort } from "@/app/components/ui/structured-data/StructuredData";
import {
  fetchBlogCategories,
  mapBlogCategoriesToDataType,
} from "@/app/lib/services/blogCategoryService";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Blog");
  return {
    title: t("title"),
    description: t("description"),

    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.BLOG}`,
    },
  };
}

async function getBlogs() {
  const { data, totalRecords } = await fetchBlogs(initialListParams, {
    revalidate: 0,
  });
  return { data, totalRecords };
}

async function getCategories(): Promise<DataType[]> {
  const categories = await fetchBlogCategories({
    // Revalidate at 24 hours
    revalidate: 0,
    tags: ["blog-categories"],
  });
  return mapBlogCategoriesToDataType(categories);
}

const Blog = async () => {
  const [initialData, blogCategories] = await Promise.all([
    getBlogs(),
    getCategories(),
  ]);

  const schemaList = initialData.data.map((item) =>
    createArticleSchemaShort({
      title: item.name,
      description: item.description || "",
      image: item.src,
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.BLOG}/${item.key}`,
    })
  );

  return (
    <>
      {/* Đưa danh sách schema vào một mảng trong <StructuredData /> */}
      <StructureData data={schemaList} />
      <Blogs
        initialData={{
          loading: false,
          data: initialData.data,
          totalRecord: initialData.totalRecords,
        }}
        blogCategories={blogCategories}
      />
    </>
  );
};

export default Blog;
