'use strict';
const vehicles = [
  {
    id: 'casper', name: '현대 캐스퍼', display: '현대 캐스퍼', plate: '163거41**',
    image: 'hyundai-casper.png', insurer: '현대해상', start: '2026-08-06', renew: '2027-08-06',
    history: '시연용 접수 기록 없음'
  },
  {
    id: 'model-y', name: '테슬라 모델 Y', display: '테슬라 모델 Y', plate: '63수58**',
    image: 'tesla-model-y.png', insurer: '현대해상',
    start: '2026-05-21', renew: '2027-05-21',
    history: '시연용 접수 기록 없음'
  },
  {
    id: 'model-yl', name: '테슬라 모델 YL', display: '테슬라 모델 YL', plate: '14모59**',
    image: 'tesla-model-yl.png', insurer: 'DB손해보험', start: '2026-05-22', renew: '2027-05-22',
    history: '시연용 접수 기록 없음'
  },
  {
    id: 'demo-car', name: '가상 차량', display: '가상 차량', plate: '00가 0004',
    image: 'https://platform.cstatic-images.com/in/v2/stock_photos/6752f173-23a5-46c4-9227-e66a6293850b/02442210-7a7f-4f39-8b2c-58a9c2229d40.png',
    imageAlt: '은색 포르쉐 911 시연 이미지',
    insurer: '미등록', history: '시연용 접수 기록 없음', selfManaged: true
  }
];

const demoPolicyKey = 'smartfit.demo.vehicle-policy';

function readDemoPolicy() {
  try {
    return JSON.parse(localStorage.getItem(demoPolicyKey)) || {};
  } catch {
    return {};
  }
}

function addPolicyYear(date, difference) {
  if (!date) return '';
  const [year, month, day] = date.split('-').map(Number);
  const nextYear = year + difference;
  if (nextYear < 1 || nextYear > 9999) return '';
  const leapYear = nextYear % 4 === 0 && (nextYear % 100 !== 0 || nextYear % 400 === 0);
  const nextDay = month === 2 && day === 29 && !leapYear ? 28 : day;
  return [String(nextYear).padStart(4, '0'), String(month).padStart(2, '0'),
    String(nextDay).padStart(2, '0')].join('-');
}

function insurancePeriod(vehicle) {
  return vehicle.start && vehicle.renew
    ? [vehicle.start, vehicle.renew].map(date => date.replaceAll('-', '. ')).join(' ~ ')
    : '미등록';
}

function coverageStatus(vehicle) {
  if (!vehicle.renew) return '기간 미등록';
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  if (today < vehicle.start) return '시작 전';
  if (today > vehicle.renew) return '기간 만료';
  return vehicle.selfManaged ? '직접 입력 정보' : '관리자 반영 정보';
}

const insurerStorageKey = 'smartfit.demo.insurers';

function readInsurerOverrides() {
  try {
    const saved = JSON.parse(localStorage.getItem(insurerStorageKey));
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function insurerFor(vehicle) {
  if (vehicle.selfManaged) return readDemoPolicy().insurer || vehicle.insurer;
  const saved = readInsurerOverrides()[vehicle.id];
  return typeof saved === 'string' && saved.trim() ? saved : vehicle.insurer;
}

// 2025년 자동차보험 원수보험료 순서. 금융감독원 사업실적(2026-03-25).
// 캐롯은 공시의 합병 전 실적 순서를 따르며 사고접수 번호가 별도입니다.
const insurerContacts = {
  '삼성화재': { phone: '1588-5114', logo: 'https://imgmmw.mbn.co.kr/storage/news/2021/09/11/c919706af01928fd4f2ad8c16f7b777e.png', logoWidth: 125 },
  'DB손해보험': {
    phone: '1588-0100',
    logo: 'https://www.idbins.com/pcweb/bizxpress/cmy/__media/img_ci_02.png'
  },
  '현대해상': {
    phone: '1588-5656',
    logo: 'https://images.seeklogo.com/logo-png/47/1/hyundai-marine-fire-insurance-logo-png_seeklogo-471085.png?v=1957794584682301416', logoWidth: 127
  },
  'KB손해보험': { phone: '1544-0114', logo: 'https://d2juy7qzamcf56.cloudfront.net/2024-08-08/d865c285-1b6b-4ebc-83b7-2c039316d86b.png', logoWidth: 216 },
  '한화손해보험': { phone: '1566-8000', logo: 'https://cdn.imweb.me/thumbnail/20231220/8bf344b82f833.png', logoWidth: 162 },
  '메리츠화재': { phone: '1566-7711', logo: 'https://cdn.imweb.me/thumbnail/20231220/662c460d8ba39.png', logoWidth: 162 },
  'AXA손해보험': { phone: '1566-1566', logo: 'https://www.pkv.de/fileadmin/_processed_/f/b/csm_AXA_512140b278.jpg' },
  '한화손보 캐롯': { phone: '1566-0300', logo: 'https://www.carrotins.com/static/images/share/new-official-v2.png', logoWidth: 130 },
  '하나손해보험': { phone: '1566-3000', logo: 'https://www.hanainsure.co.kr/static/resources/mo/img/hana_kakako_img_800x400.png', logoWidth: 127 },
  '흥국화재': { phone: '1688-1688', logo: 'https://www.heungkukfire.co.kr/common/images/common/header/kakao_logo.png', logoWidth: 125 },
  '롯데손해보험': { phone: '1588-3344', logo: 'https://static.jobda.im/public/4e5d0dc4-fb2d-4428-9594-0f4c4285a00c.png', logoWidth: 65 },
  '예별손해보험': { phone: '1588-5959', logo: 'https://kdicwebzine.or.kr/vol57/media/img/sub/f3/img_4_05.jpg', logoWidth: 132 }
};

function listedInsurer(name) {
  const normalized = name.replace(/\s+/g, '').toUpperCase();
  const aliases = {
    '현대해상화재보험': '현대해상', 'DB손보': 'DB손해보험',
    'KB손보': 'KB손해보험', '한화손보': '한화손해보험',
    '악사손해보험': 'AXA손해보험', '악사': 'AXA손해보험',
    '캐롯손해보험': '한화손보 캐롯', '캐롯': '한화손보 캐롯'
  };
  return Object.keys(insurerContacts).find(key => key.replace(/\s+/g, '') === normalized)
    ?? (Object.hasOwn(aliases, normalized) ? aliases[normalized] : undefined);
}

function contactForInsurer(name) {
  return insurerContacts[listedInsurer(name)];
}
