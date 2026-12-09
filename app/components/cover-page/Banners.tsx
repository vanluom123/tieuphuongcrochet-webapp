import React from 'react';
import { Carousel } from 'antd';

import BannerItem from './BannerItem';
import { getBannersByType } from '@/app/lib/utils';
import { Banner } from '@/app/lib/types';
import '../../ui/components/banner-style.scss';

interface BannersListProps {    
    banners: Banner[];
}

const BannersList = ({ banners }: BannersListProps) => {

	return (
		<div className='banner-wrap'>
			<Carousel autoplay fade waitForAnimate dots={{className: 'dots-custom'}}>
				{
					getBannersByType(banners, 'Home').map((b, index) => (
						<BannerItem key={`banner_${index}`} banner={b} />
					))
				}
			</Carousel>
		</div>
	)
}

export default BannersList;
