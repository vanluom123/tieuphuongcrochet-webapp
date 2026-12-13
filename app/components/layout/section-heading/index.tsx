import { Divider, Flex } from 'antd'
import { useTranslations } from 'next-intl'

import styles from './SectionHeading.module.scss'
interface HeaderPartProps {
	titleId: string;
	descriptionId: string;
	isShowDivider?: boolean;
};

const HeaderPart = ({ titleId, descriptionId, isShowDivider }: HeaderPartProps) => {
	const t = useTranslations();

	return (
		<div className={`${styles.headerPart} text-box`}>
			{isShowDivider && <Divider className={`${styles.headerDivider} header-divider`} />}
			{titleId && <div className={`${styles.headerTitle} animation-wrap`}>
				<Flex justify='center' >
					<h2 className={`${styles.title} title`}>{t(titleId)}</h2>
				</Flex>
				<Flex justify='center' className={`${styles.description} description`}>
					{descriptionId && t(descriptionId)}
				</Flex>
			</div>}
		</div>
	)
}

export default HeaderPart;
