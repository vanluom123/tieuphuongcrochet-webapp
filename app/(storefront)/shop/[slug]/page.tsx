import type { Metadata, ResolvingMetadata } from "next";
import { ROUTE_PATH } from "@/app/lib/constants";
import { fetchProductDetail } from "@/app/lib/services/productService";
import ProductDetail from "./ProductDetail";
import StructureData, {
  createBreadcrumbSchema,
  createProductSchema,
} from "@/app/components/ui/structured-data/StructuredData";
import { getTranslations } from "next-intl/server";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductDetail(slug, 3600).then((res) => res);
  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: product.name,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [
        ...(product.images?.map((image) => image.fileContent) || []),
        ...previousImages,
      ],
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.SHOP}/${slug}`,
      authors: [product.author || ""],
    },
  };
}

// Generate Product Detail Page
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await fetchProductDetail(slug, 3600);
  const t = await getTranslations("MenuNav");

  return (
    <>
      <StructureData
        data={createBreadcrumbSchema([
          {
            name: t("home"),
            url: `${process.env.NEXT_PUBLIC_URL}`,
          },          {
            name: t('shop'),
            url: `${process.env.NEXT_PUBLIC_URL}/${ROUTE_PATH.SHOP}`,
          },
          {
            name: product.name,
            url: `${process.env.NEXT_PUBLIC_URL}/${ROUTE_PATH.SHOP}/${slug}`,
          },
        ])}
      />
      <StructureData
        data={createProductSchema({
          name: product.name,
          price: product.price || "",
          inStock: false,
          images: [
            product.src ||
              `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg}`,
          ],
          description: product?.description,
          url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.SHOP}/${slug}`,
        })}
      />
      <ProductDetail product={product} />
    </>
  );
}
