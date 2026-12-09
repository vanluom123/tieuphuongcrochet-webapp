import type { VideoPopup, VideoPopupClip } from '@/app/lib/definitions'
import { uploadVideoToR2 } from '@/app/lib/service/r2Service'
import { createVideoPopup, updateVideoPopup } from '@/app/lib/service/videoPopupService'

import type { ClipFormValue, PopupFormValues } from './videoPopupEditor.helpers'

async function resolveClipPayload(
  clip: ClipFormValue,
  uploadFailedMessage: string,
): Promise<VideoPopupClip> {
  const label = clip.label?.trim() || undefined
  const ctaUrl = clip.ctaUrl?.trim() || undefined

  if (clip.sourceType === 'url') {
    return {
      videoUrl: clip.videoUrl.trim(),
      label,
      ctaUrl,
    }
  }

  let videoUrl = clip.videoUrl
  let videoFileName = clip.videoFileName
  if (clip.file) {
    try {
      const uploaded = await uploadVideoToR2(clip.file)
      videoUrl = uploaded.fileContent
      videoFileName = uploaded.fileName
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : ''
      throw new Error(detail ? `${uploadFailedMessage}: ${detail}` : uploadFailedMessage)
    }
  }

  return {
    videoUrl,
    videoFileName,
    label,
    ctaUrl,
  }
}

export async function buildVideoPopupPayload(
  values: PopupFormValues,
  uploadFailedMessage: string,
): Promise<Omit<VideoPopup, 'id'>> {
  const clips: VideoPopupClip[] = []
  for (const clip of values.clips) {
    clips.push(await resolveClipPayload(clip, uploadFailedMessage))
  }
  return {
    title: values.title.trim(),
    active: Boolean(values.active),
    clips,
  }
}

export async function saveVideoPopup(
  values: PopupFormValues,
  uploadFailedMessage: string,
  editingId?: string,
): Promise<{ saved: VideoPopup; isUpdate: boolean }> {
  const payload = await buildVideoPopupPayload(values, uploadFailedMessage)
  if (editingId) {
    const saved = await updateVideoPopup(editingId, payload)
    return { saved, isUpdate: true }
  }
  const saved = await createVideoPopup(payload)
  return { saved, isUpdate: false }
}
