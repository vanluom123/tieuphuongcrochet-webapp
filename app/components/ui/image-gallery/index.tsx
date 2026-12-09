'use client'
import { IMAGE_FALLBACK } from "@/app/lib/constants";
import { FileUpload } from "@/app/lib/types";
import { checkPdfFile } from "@/app/lib/utils";
import { Watermark, Flex, Row, Col, Image, Empty } from "antd"
import CrochetSymbolsGuide from "@/app/components/features/crochet-symbols-guide";
import DownloadImage from "@/app/components/ui/preview-image/PreviewImage";
import PdfViewer from "@/app/components/ui/pdf-viewer";


interface ViewImagesProps {
	images?: FileUpload[];
	name: string;
	content?: string
	contentId?: string;
	isPattern?: boolean;
	contentTitle?: string;
}

const ViewImagesList = ({ images, name, content = '', isPattern, contentTitle }: ViewImagesProps) => {
	const renderImage = () => (
		<Image.PreviewGroup
			fallback={IMAGE_FALLBACK}
		>
			<Flex className="image-detail" justify='center' wrap="wrap" gap={24}>
				<Row style={{ width: '100%' }} gutter={[30, 30]} className='justify-center'>
					{
						images && (images?.length > 1 ?
							images.map((image, index) => (
								<Col md={12} key={`${name}_${index}`}>
									<DownloadImage
										src={image.fileContent} />
								</Col>
							)) :
							<Col md={22} key={`${name}`}>
								{
									checkPdfFile(images[0]?.fileName || '') ?
										<PdfViewer pdfFile={images[0]?.fileContent} /> :
										<DownloadImage
											key={`${name}_only`}
											src={images[0]?.fileContent} />
								}
							</Col>)
					}
				</Row>
			</Flex>
		</Image.PreviewGroup>
	);

	return (
		<div>
			{/* crochet symbols default */}
			{isPattern && <CrochetSymbolsGuide />}

			<Watermark
				content={['小方', 'Tiểu Phương Crochet']}
			>
				<div
					className={`${name}-detail-content`}
				>
					<p className="align-center mt-0 text-lg">
						{contentTitle}
					</p>
					{(!content && !images) &&
						<Empty
							styles={{ image: { height: 80 } }}
							image={Empty.PRESENTED_IMAGE_SIMPLE}
						/>
					}

					{images && images.length > 0 && renderImage()}
					{content &&
						<>
							<div className='editor-view disable-select text-box' dangerouslySetInnerHTML={{ __html: content || '' }} />
						</>
					}
				</div>
			</Watermark>
		</div>
	)
}
export default ViewImagesList;