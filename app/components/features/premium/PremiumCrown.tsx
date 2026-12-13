import { CrownFilled } from '@ant-design/icons'

import styles from './PremiumCrown.module.scss'

type PremiumCrownSize = 'sm' | 'lg'

interface PremiumCrownProps {
  readonly size?: PremiumCrownSize
}

const CROWN_SIZE_CLASS = {
  sm: styles.premiumCrownSm,
  lg: styles.premiumCrownLg,
} as const satisfies Record<PremiumCrownSize, string>

const PremiumCrown = ({ size = 'sm' }: PremiumCrownProps) => (
  <span className={`${styles.premiumCrown} ${CROWN_SIZE_CLASS[size]}`} aria-hidden="true">
    <CrownFilled />
  </span>
)

export default PremiumCrown
