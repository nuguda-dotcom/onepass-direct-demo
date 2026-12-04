'use strict';
const vehicles=[
{id:'modely1',name:'Model Y',display:'Model Y · 첫 번째',plate:'00가 0001',image:'assets/tesla_model_y_user.png',insurer:'DB손해보험',renew:'2027. 10. 17.',update:'2026. 11. 26.',phone:'',history:'시연용 접수 기록 없음'},
{id:'modely2',name:'Model Y',display:'Model Y · 두 번째',plate:'00가 0002',image:'assets/tesla_model_y_user.png',insurer:'B손해보험',renew:'2027. 08. 04.',update:'2026. 11. 12.',phone:'',history:'시연용 접수 기록 없음'},
{id:'cyber',name:'Cybertruck',display:'Cybertruck',plate:'00가 0003',image:'assets/tesla_cybertruck_user.png',insurer:'C손해보험',renew:'확인 중',update:'2026. 11. 26.',phone:'',history:'시연용 접수 기록 없음'}
];

const sharedInsurers = new Map();

function insurerFor(vehicle) {
  return sharedInsurers.get(vehicle.id) ?? vehicle.insurer;
}
