'use strict';

const client = connectSmartfit(true);
const login = document.getElementById('login');
const editor = document.getElementById('editor');
const form = document.getElementById('insurance');
const vehicle = document.getElementById('vehicle');
const insurer = document.getElementById('insurer');
const status = document.getElementById('status');
const logout = document.getElementById('logout');

for (const item of vehicles) {
  vehicle.add(new Option(`${item.display} · ${item.plate}`, item.id));
}

function showInsurer() {
  insurer.value = insurerFor(vehicles.find(item => item.id === vehicle.value));
  insurer.setCustomValidity('');
  status.textContent = '';
}

async function checkSession() {
  const { data: { session } } = await client.auth.getSession();
  editor.hidden = true;
  login.hidden = false;
  if (!session) return;

  const { data: membership, error: membershipError } = await client.from('smartfit_admins')
    .select('user_id').eq('user_id', session.user.id).maybeSingle();
  if (!membership) {
    status.textContent = membershipError ? '관리자 권한을 확인하지 못했습니다.' : '이 계정에는 관리자 권한이 없습니다.';
    return;
  }

  const { data, error } = await client.from('smartfit_insurers').select('vehicle_id, insurer');
  if (error) {
    status.textContent = '공용 보험사 설정을 불러오지 못했습니다.';
    return;
  }
  for (const row of data) sharedInsurers.set(row.vehicle_id, row.insurer);
  showInsurer();
  login.hidden = true;
  editor.hidden = false;
}

if (!client) {
  status.textContent = '공용 데이터베이스 설정을 확인하세요.';
} else {
  checkSession();
}

login.addEventListener('submit', async event => {
  event.preventDefault();
  if (!client) return;
  const button = login.querySelector('button');
  const password = document.getElementById('password');
  button.disabled = true;
  try {
    const { error } = await client.auth.signInWithPassword({
      email: document.getElementById('email').value.trim(),
      password: password.value
    });
    if (error) {
      status.textContent = '로그인하지 못했습니다. 이메일과 비밀번호를 확인하세요.';
      return;
    }
    await checkSession();
  } finally {
    password.value = '';
    button.disabled = false;
  }
});

logout.addEventListener('click', async () => {
  const { error } = await client.auth.signOut({ scope: 'local' });
  if (error) {
    status.textContent = '로그아웃하지 못했습니다. 다시 시도하세요.';
    return;
  }
  editor.hidden = true;
  login.hidden = false;
  status.textContent = '로그아웃했습니다.';
});

vehicle.addEventListener('change', showInsurer);
insurer.addEventListener('input', () => {
  insurer.setCustomValidity('');
  status.textContent = '';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!client || editor.hidden) return;
  const value = insurer.value.trim();
  if (!value) {
    insurer.setCustomValidity('보험사 이름을 입력하세요.');
    insurer.reportValidity();
    return;
  }

  const id = vehicle.value;
  const fields = [vehicle, insurer, form.querySelector('button'), logout];
  for (const field of fields) field.disabled = true;
  status.textContent = '저장 중…';
  try {
    const { data, error } = await client.from('smartfit_insurers')
      .update({ insurer: value }).eq('vehicle_id', id).select('insurer').single();
    if (error || !data) {
      status.textContent = '저장하지 못했습니다. 관리자 권한과 인터넷 연결을 확인하세요.';
      return;
    }
    sharedInsurers.set(id, data.insurer);
    insurer.value = data.insurer;
    status.textContent = '보험사를 저장했습니다.';
  } finally {
    for (const field of fields) field.disabled = false;
  }
});
