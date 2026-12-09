'use client';

import ViewDetailWrapper from "@/app/components/ui/detail-shell";
import { Post } from "@/app/lib/types";
import { Col, Flex, Row } from "antd";
import { getDateFormatted } from "@/app/lib/utils";
import { useLocale } from "use-intl";
import { LANGUAGES } from "@/app/lib/constants";
import CustomNextImage from "@/app/components/ui/aspect-image/AspectImage";
import CommentSection from "@/app/components/features/comments/CommentSection";
import ShareButton from "@/app/components/ui/share-button";

export default function PostDetail({ post }: { post: Post }) {

	const locale = useLocale();

	const { id, title, content, createdDate, src } = post;

	return (
		<ViewDetailWrapper>
			<Row gutter={[30, 30]}>
				<Col xs={24} sm={12} className="text-box">
					<h1>{title}</h1>
					{createdDate &&
						<Flex justify="flex-end">
							{getDateFormatted(createdDate, locale === LANGUAGES.VN ? 'vi' : 'en')}
						</Flex>
					}
				</Col>
				<Col xs={24} sm={12}>
					<CustomNextImage src={src} alt={title} />
				</Col>
				<Flex style={{ width: '100%' }} justify="center">
					<hr />
				</Flex>
				<Col>
					<div className="editor-view text-box" dangerouslySetInnerHTML={{ __html: content }} />
				</Col>
				{/* Comment Section */}
				<Col xs={24} style={{ marginTop: '20px' }}>
					<CommentSection id={id?.toString() || ''} type={"blog"} />
				</Col>
			</Row>
			<ShareButton />
		</ViewDetailWrapper>
	)
}