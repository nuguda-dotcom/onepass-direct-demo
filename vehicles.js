'use strict';
const vehicles = [
  {
    id: 'casper', name: '현대 캐스퍼', display: '현대 캐스퍼', plate: '163거41**',
    image: 'hyundai-casper.png', insurer: '현대해상', start: '2026-08-06', renew: '2027-08-06',
    history: '시연용 접수 기록 없음'
  },
  {
    id: 'model-y', name: '테슬라 모델 Y', display: '테슬라 모델 Y', plate: '63수58**',
    image: 'assets/tesla_model_y_user.png', insurer: '현대해상',
    start: '2026-05-21', renew: '2027-05-21',
    history: '시연용 접수 기록 없음'
  },
  {
    id: 'model-yl', name: '테슬라 모델 YL', display: '테슬라 모델 YL', plate: '14모59**',
    insurer: 'DB손해보험', start: '2026-05-22', renew: '2027-05-22',
    history: '시연용 접수 기록 없음'
  }
];

function insurancePeriod(vehicle) {
  return vehicle.start && vehicle.renew
    ? [vehicle.start, vehicle.renew].map(date => date.replaceAll('-', '. ')).join(' ~ ')
    : '미등록';
}

function coverageStatus(vehicle) {
  if (!vehicle.renew) return '기간 미등록';
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  return today > vehicle.renew ? '기간 만료' : '관리자 반영 정보';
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
  const saved = readInsurerOverrides()[vehicle.id];
  return typeof saved === 'string' && saved.trim() ? saved : vehicle.insurer;
}
