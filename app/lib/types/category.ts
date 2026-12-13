export interface Category {
  id?: string | number
  name: string
  nameEn?: string
  children?: unknown[]
  parentIds?: unknown[]
  key?: string
}
