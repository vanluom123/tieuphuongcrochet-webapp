import OAuth2RedirectHandler from './OAuth2RedirectHandler'

interface OAuth2RedirectPageProps {
  readonly searchParams: Promise<{
    token?: string
  }>
}

export default async function OAuth2RedirectPage({ searchParams }: OAuth2RedirectPageProps) {
  const { token } = await searchParams

  return <OAuth2RedirectHandler token={token ?? ''} />
}
