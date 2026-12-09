'use client'

import { useEffect } from 'react'

import { animationHome } from '@/app/lib/utils'

import BlogsNode from './BlogsNode'
import FreePatternsNode from './FreePatternsNode'
import ProductsNode from './ProductsNode'
import SocialNode from './SocialNode'

import type { Pattern, Post, Product } from '@/app/lib/types'

import styles from './Home.module.scss'

interface HomeProps {
  products: Product[]
  freePatterns: Pattern[]
  blogs: Post[]
}

export default function Home({ products, freePatterns, blogs }: HomeProps) {
  useEffect(() => {
    const reset = animationHome()
    return () => {
      reset()
    }
  }, [])

  return (
    <div className={styles.homePage}>
      <ProductsNode products={products || []} />
      <FreePatternsNode patterns={freePatterns || []} />
      <SocialNode />
      <BlogsNode posts={blogs || []} />
    </div>
  )
}
