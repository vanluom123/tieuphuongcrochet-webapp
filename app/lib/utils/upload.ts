import { uploadMultipleImagesToR2 } from '../services/r2Service'
import type { FileUpload } from '../types/api'
import { getCurrentDate } from './date'

export const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })

export const getFileNameAndExt = (name: string): { fileName: string; ext: string } => {
  if (!name) {
    return { fileName: '', ext: '' }
  }
  const lastDot = name.lastIndexOf('.')
  const fileName = name.substring(0, lastDot)
  const ext = name.substring(lastDot + 1)

  return { fileName, ext }
}

export const genBlobName = (
  originFileName: string,
  rootBlobFolder: string,
  uidValue: string,
): string => {
  const currentDate = getCurrentDate(new Date())
  const { ext } = getFileNameAndExt(originFileName)
  return `image/${currentDate}/${rootBlobFolder}/${uidValue}.${ext}`
}

export const checkPdfFile = (fileName: string): boolean => {
  const lastDot = fileName.lastIndexOf('.')
  return lastDot !== -1 && fileName.substring(lastDot + 1).toLowerCase() === 'pdf'
}

export const getAvatar = (images: FileUpload[]): string | undefined => {
  if (!images || images.length < 1) return ''
  const imgObject = images.find((img) => Boolean(img.fileContent))
  if (imgObject) {
    return imgObject.fileContent || ''
  }
  return undefined
}

export function mapImagesPreview(images: FileUpload[]): { src: string; alt: string }[] {
  const previews: { src: string; alt: string }[] = []
  for (const img of images) {
    if (img.fileContent) {
      previews.push({ src: img.fileContent, alt: img.fileName ?? '' })
    }
  }
  return previews
}

export const uploadMultipleImagesToServer = async (
  currentImages: FileUpload[] = [],
  page = '',
  category = '',
): Promise<FileUpload[]> => {
  if (currentImages.length === 0) return []

  // Previously attached files are retained; storage lifecycle belongs to the backend.
  const uploadedImages: FileUpload[] = []
  const filesToUpload: FileUpload[] = []

  for (const img of currentImages) {
    if (img.fileContent) {
      uploadedImages.push(img)
    } else {
      filesToUpload.push(img)
    }
  }

  if (filesToUpload.length === 0) {
    return uploadedImages
  }

  const uploadedResult = await uploadMultipleImagesToR2(filesToUpload, page, category)
  return [...uploadedImages, ...uploadedResult]
}
