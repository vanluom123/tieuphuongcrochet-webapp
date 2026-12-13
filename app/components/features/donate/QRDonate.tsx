import { Image, Typography } from 'antd'

const { Paragraph } = Typography

const WRAPPER_STYLE = { display: 'flex', flexDirection: 'column', alignItems: 'center' } as const
const IMAGE_STYLE = { margin: '0 auto 16px' } as const
const PARAGRAPH_STYLE = { textAlign: 'center', fontWeight: 'bold', margin: 0 } as const
const ACCOUNT_NAME_STYLE = {
  fontSize: 18,
  color: '#5e35b1',
  display: 'block',
  marginBottom: 8,
} as const
const ACCOUNT_NUMBER_STYLE = { fontSize: 18, display: 'block' } as const
const BANK_NAME_STYLE = { fontSize: 14, color: '#666', display: 'block', marginTop: 8 } as const

const QRDonate = () => {
  return (
    <div style={WRAPPER_STYLE}>
      <Image
        src="/donate-qr-702.png"
        alt="QR Payment"
        width="180px"
        height="auto"
        style={IMAGE_STYLE}
        preview={false}
      />
      <Paragraph style={PARAGRAPH_STYLE}>
        <span style={ACCOUNT_NAME_STYLE}>DO THI THAM PHUONG</span>
        <span style={ACCOUNT_NUMBER_STYLE}>0331 2912 702</span>
        <span style={BANK_NAME_STYLE}>TPBank | VietQR</span>
      </Paragraph>
    </div>
  )
}

export default QRDonate
