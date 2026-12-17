export const MAX_SCORE=9999999;
export function parseConfig(raw){
  if(typeof raw!=='string'||raw.length>20000||/private[_-]?key|BEGIN PRIVATE KEY|client_email|service_account/i.test(raw))throw Error('웹 앱 설정만 붙여넣어 주세요. 서비스 계정 키는 사용할 수 없습니다.');
  const config={};
  const fields=['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
  for(const key of fields){
    const match=raw.match(new RegExp('(?:^|[\\s,{])["\']?'+key+'["\']?\\s*:\\s*(["\'])([^"\'\\r\\n]+)\\1'));
    if(match)config[key]=match[2].trim();
  }
  if(!config.apiKey||!config.authDomain||!config.projectId||!config.appId||!/^[-a-z0-9]{3,63}$/.test(config.projectId)||!/^1:\d+:web:[\da-f]+$/i.test(config.appId))throw Error('apiKey, authDomain, projectId, appId가 포함된 Firebase 웹 설정을 확인해 주세요.');
  return config;
}
export const nickname=input=>{
  const n=String(input).trim().normalize('NFC');
  if(!/^[가-힣A-Za-z0-9]{2,8}$/.test(n))throw Error('닉네임은 한글·영문·숫자 2~8자입니다.');
  return {nickname:n,nicknameKey:n.toLowerCase()};
};
export const score=input=>{
  const n=Number(input);
  if(String(input).trim()===''||!Number.isSafeInteger(n)||n<0||n>MAX_SCORE)throw Error('0~9,999,999 사이의 정수를 입력해 주세요.');
  return n;
};
export const rankOf=(rows,uid)=>rows.findIndex(r=>r.id===uid)+1;
export const updateBest=(previous,next)=>next>previous?{best:next,changed:true}:{best:previous,changed:false};
