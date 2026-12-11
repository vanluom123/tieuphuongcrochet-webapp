'use client'

import { useEffect } from 'react'

import { animationHome } from '@/app/lib/utils'

import BlogsNode from './BlogsNode'
import FreePatternsNode from './FreePatternsNode'
import ProductsNode from './ProductsNode'
import SocialNode from './SocialNode'

import type { Pattern, Post, Product } from '@/app/lib/types'

import styles from './Home.module.scss'

const EMPTY_PRODUCTS: Product[] = []
const EMPTY_PATTERNS: Pattern[] = []
const EMPTY_POSTS: Post[] = []

interface HomeProps {
  products: Product[]
  freePatterns: Pattern[]
  blogs: Post[]
}

export default function Home({
  products = EMPTY_PRODUCTS,
  freePatterns = EMPTY_PATTERNS,
  blogs = EMPTY_POSTS,
}: HomeProps) {
  useEffect(() => {
    const reset = animationHome()
    return () => {
      reset()
    }
  }, [])

  return (
    <div className={styles.homePage}>
      <ProductsNode products={products || EMPTY_PRODUCTS} />
      <FreePatternsNode patterns={freePatterns || EMPTY_PATTERNS} />
      <SocialNode />
      <BlogsNode posts={blogs || EMPTY_POSTS} />
    </div>
  )
}
