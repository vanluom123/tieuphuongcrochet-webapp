import CollectionDetail from './collection-detail'

interface CollectionDetailPageProps {
  readonly params: Promise<{
    slug: string
  }>
}

export default async function CollectionDetailPage({ params }: CollectionDetailPageProps) {
  const { slug } = await params

  return <CollectionDetail collectionId={slug} />
}
