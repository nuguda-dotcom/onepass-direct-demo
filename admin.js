'use strict';

const form = document.getElementById('insurance');
const vehicle = document.getElementById('vehicle');
const insurer = document.getElementById('insurer');
const status = document.getElementById('status');

for (const item of vehicles.filter(item => !item.selfManaged)) {
  vehicle.add(new Option(`${item.display} · ${item.plate}`, item.id));
}

function showInsurer() {
  insurer.value = insurerFor(vehicles.find(item => item.id === vehicle.value));
  insurer.setCustomValidity('');
  status.textContent = '';
}

vehicle.addEventListener('change', showInsurer);
insurer.addEventListener('input', () => {
  insurer.setCustomValidity('');
  status.textContent = '';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const value = insurer.value.trim();
  if (!value) {
    insurer.setCustomValidity('보험사 이름을 입력하세요.');
    insurer.reportValidity();
    return;
  }

  const overrides = readInsurerOverrides();
  overrides[vehicle.value] = value;
  try {
    localStorage.setItem(insurerStorageKey, JSON.stringify(overrides));
    insurer.value = value;
    status.textContent = '보험사를 저장했습니다.';
  } catch {
    status.textContent = '저장하지 못했습니다. 브라우저의 사이트 데이터 설정을 확인하세요.';
  }
});

showInsurer();
