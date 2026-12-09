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
  const ext = fileName.substring(fileName.lastIndexOf('.') + 1)
  return ext === 'pdf'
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
  return images
    .map((img) => ({ src: img.fileContent, alt: img.fileName ?? '' }))
    .filter((item) => Boolean(item.src))
}

export const uploadMultipleImagesToServer = async (
  currentImages: FileUpload[] = [],
  page = '',
  category = '',
): Promise<FileUpload[]> => {
  // Previously attached files are retained; storage lifecycle belongs to the backend.
  const uploadedImages = currentImages.filter((img) => img.fileContent)
  const filesToUpload = currentImages.filter((img) => !img.fileContent)

  let uploadedResult: FileUpload[] = []
  if (filesToUpload.length > 0) {
    uploadedResult = await uploadMultipleImagesToR2(filesToUpload, page, category)
  }

  return [...uploadedImages, ...uploadedResult]
}
