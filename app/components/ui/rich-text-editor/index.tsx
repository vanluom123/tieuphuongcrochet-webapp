'use client'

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

import type { EventInfo } from 'ckeditor5'

interface EditorProps {
  onBlur?: (event: EventInfo, editor: ClassicEditor) => void
  placeholder?: string
  initialData?: string
  page: string
  category?: string
}

const CustomEditor = ({
  onBlur,
  placeholder,
  initialData = '',
  page,
  category = 'editor',
}: EditorProps) => {
  return (
    <CKEditor
      editor={ClassicEditor}
      data={initialData}
      config={{
        plugins: [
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
        ],
        extraPlugins: [
          MyCustomUploadAdapterPluginWithMeta({
            page,
            category,
          }),
        ],
        toolbar: [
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
        ],
        image: {
          toolbar: [
            'imageTextAlternative',
            'imageStyle:inline',
            'imageStyle:block',
            'imageStyle:side',
          ],
        },
        table: {
          contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
        },
        placeholder: placeholder || 'Enter the text',
        mediaEmbed: {
          previewsInData: true,
        },
      }}
      onBlur={onBlur}
    />
  )
}

export default CustomEditor
