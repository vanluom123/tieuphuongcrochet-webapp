import type { TBannerType, TranslationStatus } from '../types'

export const LANGUAGES = {
  VN: 'vi',
  EN: 'en',
} as const

export const CURRENCY = {
  VND: 'VND',
  USD: 'USD',
} as const

export const CURRENCY_LIST = [
  {
    value: CURRENCY.VND,
    label: CURRENCY.VND,
  },
  {
    value: CURRENCY.USD,
    label: CURRENCY.USD,
  },
]

export const LANGUAGES_LIST = [
  { key: LANGUAGES.VN, label: 'VN' },
  { key: LANGUAGES.EN, label: 'EN' },
]

export const GENDER = {
  male: 'male',
  feMale: 'female',
} as const

export const BANNER_TYPES_DEFAULT: TBannerType[] = [
  'About',
  'Advertisement',
  'Blog',
  'Contact',
  'Free pattern',
  'Home',
  'Pattern',
  'Product',
  'Shop',
]

export const REGEX = {
  PHONE_NUMBER: /^(0|\+?84)\d{9}$/,
  EMAIL:
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  IDENTIFY: /^[0-9]{9}$/,
  NUMBER: /^\d+$/,
  VN_TEXT_ONLY:
    /^[a-zA-Z 0-9\.\,\+\-\;\&\_\\\)\(\/\" a|à|á|ạ|ả|ã â|ầ|ấ|ậ|ẩ|ẫ ă|ằ|ắ|ặ|ẳ|ẵ đ e|è|é|ẹ|ẻ|ẽ ê|ề|ế|ệ|ể|ễ i|ì|í|ị|ỉ|ĩ o|ò|ó|ọ|ỏ|õ ô|ồ|ố|ộ|ổ|ỗ ơ|ờ|ớ|ợ|ở|ỡ u|ù|ú|ụ|ủ|ũ ư|ừ|ứ|ự|ử|ữ y|ỳ|ý|ỵ|ỷ|ỹ]*$/,
  ID_NO: /^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/,
  VN_NAME:
    /^[a-zA-Z0-9 aàáạảã âầấậẩẫ ăằắặẳẵ đ eèéẹẻẽ êềếệểễ iìíịỉĩ oòóọỏõ ôồốộổỗ ơờớợởỡ uùúụủũ ưừứựửữ yỳýỵỷỹ]*$/i,
  MULTI_EMAIL:
    /^([A-Za-z0-9\.|-|_]*[@]{1}[A-Za-z0-9\.|-|_]*[.]{1}[a-z]{2,5})(;[A-Za-z0-9\.|-|_]*[@]{1}[A-Za-z0-9\.|-|_]*[.]{1}[a-z]{2,5})*?$/,
  PASSWORD:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&*\-_!+=\[\]{}|\\:',.?/`~"();])(?!.*@\.)[A-Za-z\d@#$%^&*\-_!+=\[\]{}|\\:',.?/`~"();]{8,}$/,
  USERNAME: /^(\d|\w)+$/,
} as const

export const OPERATOR = {
  GREATER_THAN: 'GREATER_THAN',
  LESS_THAN: 'LESS_THAN',
  EQUALS: 'EQUALS',
  LIKE: 'LIKE',
  NOT_EQUALS: 'NOT_EQUALS',
  IN: 'IN',
} as const

export const FILTER_OPERATION = {
  GREATER_THAN: 'GREATER_THAN',
  LESS_THAN: 'LESS_THAN',
  EQUAL: 'EQUAL',
  LIKE: 'LIKE',
  NOT_EQUAL: 'NOT_EQUAL',
  IN: 'IN',
} as const

export const FILTER_LOGIC = {
  ALL: 'ALL',
  ANY: 'ANY',
} as const

export const TRANSLATION_STATUS = {
  NONE: 'NONE',
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  ALL: 'ALL',
} as const

export const TRANSLATION_STATUS_COLOR = {
  ALL: 'default',
  NONE: 'default',
  PENDING: 'processing',
  SUCCESS: 'success',
} as const

export const TRANSLATION_OPTIONS: TranslationStatus[] = [
  {
    label: 'ALL',
    value: 'ALL',
  },
  {
    label: 'PENDING',
    value: 'PENDING',
  },
  {
    label: 'SUCCESS',
    value: 'SUCCESS',
  },
]

export const DEFAULT_CHART_EDITOR =
  '<blockquote><p>&nbsp; <a href="https://mycollection.shop/tiemlentieuconuong">Một số shop len, và phụ kiện móc len, phụ kiện trang trí, decore bàn, chụp hình,…. mình đã &nbsp;mua </a>→ <a href="https://mycollection.shop/tiemlentieuconuong">Len và phụ kiện</a></p></blockquote><blockquote><h2><strong>* </strong>Ký hiệu/ crochet symbols</h2><p>&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;<strong>MR </strong>= <strong>Magic Ring</strong>, nghĩa là <strong>vòng tròn ma thuật</strong>.</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;X = sc =&nbsp;</strong> Single crochet = mũi đơn</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;V = inc = increase = </strong>Double crochet = 2 mũi đơn chung chân</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;W= triple </strong>crochet = 3 mũi đơn chung chân</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;A = dec = decrease =</strong> giảm mũi (2 mũi đơn chụm đầu)</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; Ch </strong>= Chain stitch = mũi bính</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; S = sl = slsc = </strong>Slip stitch = Móc mũi trượt</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; T = hdc </strong>= half double crochet = Mũi nửa kép</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp; F = dc = </strong>double crochet = mũi kép đơn</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp;E = tr =</strong> treble crochet = mũi kép đôi</p><p><strong>&nbsp; &nbsp; &nbsp; &nbsp;FLO </strong>= Front loop only: móc vào cạnh trước của mũi&nbsp;</p><p>&nbsp; &nbsp; &nbsp;&nbsp;<strong>BLO </strong>= Back loop only: móc vào cạnh sau của mũi&nbsp;</p><p>&nbsp; &nbsp; &nbsp; &nbsp;<strong>K: skip sitch = bỏ qua 1 mũi</strong></p><p>&nbsp; &nbsp; &nbsp; &nbsp;&nbsp;<strong>[….]</strong> = number of stitches in one round &nbsp;= số mũi trong 1 vòng</p><p>&nbsp; &nbsp; &nbsp; &nbsp;&nbsp;<strong>R </strong>= Round = Vòng</p><p>&nbsp; &nbsp; &nbsp; &nbsp; Vd: &nbsp;<strong>R1: 6x = 6 sc in a magic ring =</strong> Vòng 1: Móc 6 mũi đơn vào vòng tròn ma thuật.</p></blockquote><p>&nbsp;</p>'
