import { getServerSession } from 'next-auth'

import { readOnlySessionOptions } from '@/app/api/auth/[...nextauth]/options'

import FreePatternForm from '../FreePatternForm'

export default async function CreateFreePattern() {
  const session = await getServerSession(readOnlySessionOptions)

  return <FreePatternForm draftUserId={session?.user?.id} />
}
