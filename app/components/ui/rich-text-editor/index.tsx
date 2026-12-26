'use client'

import { useMemo } from 'react'

import { CKEditor } from '@ckeditor/ckeditor5-react'
import {
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Code,
  CodeBlock,
  Essentials,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  List,
  MediaEmbed,
  Paragraph,
  PasteFromMarkdownExperimental,
  PasteFromOffice,
  Strikethrough,
  Table,
  TableToolbar,
  TodoList,
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'

import { MyCustomUploadAdapterPluginWithMeta } from './MyUploadAdapter'

import type { EditorConfig, EventInfo } from 'ckeditor5'

interface EditorProps {
  onContentChange?: (html: string) => void
  onBlur?: (event: EventInfo, editor: ClassicEditor) => void
  placeholder?: string
  initialData?: string
  page: string
  category?: string
}

const EDITOR_PLUGINS = [
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Strikethrough,
  Code,
  CodeBlock,
  Link,
  List,
  TodoList,
  BlockQuote,
  Table,
  TableToolbar,
  Image,
  ImageCaption,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  ImageResize,
  MediaEmbed,
  HorizontalLine,
  Autoformat,
  Indent,
  PasteFromOffice,
  PasteFromMarkdownExperimental,
]

const EDITOR_TOOLBAR = [
  'undo',
  'redo',
  '|',
  'heading',
  '|',
  'bold',
  'italic',
  'strikethrough',
  'code',
  '|',
  'link',
  'uploadImage',
  'mediaEmbed',
  'insertTable',
  'blockQuote',
  'codeBlock',
  'horizontalLine',
  '|',
  'bulletedList',
  'numberedList',
  'todoList',
  'outdent',
  'indent',
]

const EDITOR_IMAGE_CONFIG = {
  toolbar: ['imageTextAlternative', 'imageStyle:inline', 'imageStyle:block', 'imageStyle:side'],
}

const EDITOR_TABLE_CONFIG = {
  contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
}

const EDITOR_MEDIA_EMBED = {
  previewsInData: true,
}

const CustomEditor = ({
  onContentChange,
  onBlur,
  placeholder,
  initialData = '',
  page,
  category = 'editor',
}: EditorProps) => {
  const editorConfig = useMemo<EditorConfig>(
    () => ({
      plugins: EDITOR_PLUGINS,
      extraPlugins: [
        MyCustomUploadAdapterPluginWithMeta({
          page,
          category,
        }),
      ],
      toolbar: EDITOR_TOOLBAR,
      image: EDITOR_IMAGE_CONFIG,
      table: EDITOR_TABLE_CONFIG,
      placeholder: placeholder || 'Enter the text',
      mediaEmbed: EDITOR_MEDIA_EMBED,
    }),
    [page, category, placeholder],
  )

  return (
    <CKEditor
      editor={ClassicEditor}
      data={initialData}
      config={editorConfig}
      onBlur={onBlur}
      onChange={onContentChange ? (_, editor) => onContentChange(editor.getData()) : undefined}
    />
  )
}

export default CustomEditor
