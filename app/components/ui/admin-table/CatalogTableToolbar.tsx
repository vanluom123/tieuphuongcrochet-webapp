import { useId } from 'react'

import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button, Form, Input, Radio, TreeSelect } from 'antd'
import { useTranslations } from 'next-intl'

import { ALL_ITEM, TRANSLATION_STATUS } from '@/app/lib/constants'

import type { ReactElement } from 'react'
import type { FormInstance, RadioChangeEvent } from 'antd'
import type { SearchProps } from 'antd/es/input'
import type { SegmentedValue } from 'antd/es/segmented'
import type { DataNode } from 'rc-tree-select/lib/interface'

import styles from './CatalogTableToolbar.module.scss'

export type CatalogToolbarKind = 'chart' | 'product'

interface CatalogTableToolbarProps {
  kind: CatalogToolbarKind
  form: FormInstance
  initialValues: { isHome: string; status: string }
  categories?: DataNode[]
  loading?: boolean
  textAddNew?: string
  isShowAddNew: boolean
  onAddNew: () => void
  onSearch: NonNullable<SearchProps['onSearch']>
  onCategoryChange: (value: string) => void
  onStatusChange: (value: SegmentedValue) => void
  onHomeChange: (event: RadioChangeEvent) => void
  onReset: () => void
}

const ADD_ICON = <PlusOutlined />
const RESET_ICON = <ReloadOutlined />

export default function CatalogTableToolbar({
  kind,
  form,
  initialValues,
  categories,
  loading,
  textAddNew,
  isShowAddNew,
  onAddNew,
  onSearch,
  onCategoryChange,
  onStatusChange,
  onHomeChange,
  onReset,
}: CatalogTableToolbarProps): ReactElement {
  const t = useTranslations('CatalogTableToolbar')
  const translateStatus = useTranslations('FreePattern')
  const isChart = kind === 'chart'
  const titleId = useId()

  return (
    <section className={styles.toolbar} aria-labelledby={titleId}>
      <div className={styles.header}>
        <h1 id={titleId} className={styles.title}>
          {t(`${kind}.title`)}
        </h1>
        {isShowAddNew ? (
          <Button className={styles.add} type="primary" icon={ADD_ICON} onClick={onAddNew}>
            {textAddNew || t(`${kind}.add`)}
          </Button>
        ) : null}
      </div>

      <Form
        name="search-form"
        form={form}
        layout="vertical"
        initialValues={initialValues}
        requiredMark={false}
      >
        <div className={styles.searchRow}>
          <Form.Item className={styles.field} name="searchText" label={t(`${kind}.search`)}>
            <Input.Search
              allowClear
              enterButton
              size="large"
              loading={loading}
              onSearch={onSearch}
              placeholder={t(`${kind}.searchPlaceholder`)}
            />
          </Form.Item>
          <Form.Item className={styles.field} name="categoryId" label={t('category')}>
            <TreeSelect
              allowClear
              treeData={categories}
              onChange={onCategoryChange}
              placeholder={t('allCategories')}
            />
          </Form.Item>
        </div>

        <div className={styles.filterRow}>
          {isChart ? (
            <Form.Item
              className={`${styles.field} ${styles.statusField}`}
              name="status"
              label={translateStatus('Fields.status')}
            >
              <Radio.Group
                className={styles.status}
                aria-label={translateStatus('Fields.status')}
                onChange={(event: RadioChangeEvent) => {
                  const value: unknown = event.target.value
                  if (typeof value === 'string') onStatusChange(value)
                }}
              >
                <Radio.Button value={TRANSLATION_STATUS.ALL}>
                  {translateStatus('status.ALL')}
                </Radio.Button>
                <Radio.Button className={styles.pending} value={TRANSLATION_STATUS.PENDING}>
                  {translateStatus('status.PENDING')}
                </Radio.Button>
                <Radio.Button className={styles.completed} value={TRANSLATION_STATUS.SUCCESS}>
                  {translateStatus('status.SUCCESS')}
                </Radio.Button>
                <Radio.Button value={TRANSLATION_STATUS.NONE}>
                  {translateStatus('status.NONE')}
                </Radio.Button>
              </Radio.Group>
            </Form.Item>
          ) : null}

          <Form.Item className={styles.field} name="isHome" label={t('showOnHome')}>
            <Radio.Group
              className={styles.home}
              aria-label={t('showOnHome')}
              onChange={onHomeChange}
            >
              <Radio.Button value={ALL_ITEM.key}>{t('all')}</Radio.Button>
              <Radio.Button value={true}>{t('yes')}</Radio.Button>
              <Radio.Button value={false}>{t('no')}</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Button className={styles.reset} type="text" icon={RESET_ICON} onClick={onReset}>
            {t('reset')}
          </Button>
        </div>
      </Form>
    </section>
  )
}
