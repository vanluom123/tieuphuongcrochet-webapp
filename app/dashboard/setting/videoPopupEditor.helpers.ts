import type { VideoPopup } from '@/app/lib/definitions'

export type ClipSourceType = 'upload' | 'url'

export interface ClipFormValue {
  sourceType: ClipSourceType
  videoUrl: string
  videoFileName?: string
  label?: string
  ctaUrl?: string
  file?: File
}

export interface PopupFormValues {
  title: string
  active: boolean
  clips: ClipFormValue[]
}

export function createEmptyClip(): ClipFormValue {
  return {
    sourceType: 'upload',
    videoUrl: '',
    videoFileName: '',
    label: '',
    ctaUrl: '',
  }
}

export function resolveFileDisplayName(clip?: ClipFormValue): string {
  if (clip?.file?.name) return clip.file.name
  if (!clip?.videoFileName) return ''
  const parts = clip.videoFileName.split('/')
  return parts[parts.length - 1] || clip.videoFileName
}

export function toPopupFormValues(item?: VideoPopup | null): PopupFormValues {
  if (!item) {
    return {
      title: '',
      active: true,
      clips: [createEmptyClip()],
    }
  }
  return {
    title: item.title,
    active: item.active,
    clips: (item.clips ?? []).map((clip) => ({
      sourceType: clip.videoFileName ? 'upload' : 'url',
      videoUrl: clip.videoUrl,
      videoFileName: clip.videoFileName ?? '',
      label: clip.label ?? '',
      ctaUrl: clip.ctaUrl ?? '',
    })),
  }
}

export function upsertVideoPopup(lists: VideoPopup[], item: VideoPopup, isUpdate: boolean): VideoPopup[] {
  if (isUpdate) {
    return lists.map((entry) => (entry.id === item.id ? item : entry))
  }
  return [item, ...lists]
}

export function removeVideoPopupById(lists: VideoPopup[], id: string): VideoPopup[] {
  return lists.filter((item) => item.id !== id)
}

export function removeClipAt(clips: ClipFormValue[], clipIndex: number): ClipFormValue[] {
  return clips.filter((_, index) => index !== clipIndex)
}
