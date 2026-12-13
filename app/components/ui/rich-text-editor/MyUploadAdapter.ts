import { uploadImageToR2 } from '@/app/lib/services/r2Service'

import type {
  Editor,
  FileLoader,
  FileRepository,
  PluginConstructor,
  UploadAdapter,
  UploadResponse,
} from 'ckeditor5'

export interface UploadMetadata {
  page?: string
  category?: string
}

class MyUploadAdapter implements UploadAdapter {
  private readonly loader: FileLoader
  private readonly page: string
  private readonly category: string

  constructor(loader: FileLoader, page = 'general', category = 'uncategorized') {
    this.loader = loader
    this.page = page
    this.category = category
  }

  async upload(): Promise<UploadResponse> {
    const file = await this.loader.file
    if (!file) {
      throw new Error('Missing upload file')
    }
    const uploaded = await uploadImageToR2(file, this.page, this.category)
    return { default: uploaded[0].fileContent }
  }

  abort(): void {
    // Optional: handle upload cancellation if needed
  }
}

export function MyCustomUploadAdapterPluginWithMeta({
  page = 'general',
  category = 'uncategorized',
}: UploadMetadata = {}): PluginConstructor<Editor> {
  // CKEditor 5 instantiates plugins with `new PluginConstructor(editor)`, so this must not be an arrow function.
  return function MyCustomUploadAdapterPlugin(editor: Editor): void {
    const fileRepository = editor.plugins.get('FileRepository') as FileRepository
    fileRepository.createUploadAdapter = (loader: FileLoader): UploadAdapter =>
      new MyUploadAdapter(loader, page, category)
  }
}
