/**
 * 아이 대시보드 → 부모 메일 알림용 Google Apps Script
 *
 * 아이가 아침·저녁 할 일을 다 하면, 대시보드가 이 웹 앱을 부르고
 * 이 스크립트가 "배포한 구글 계정"의 Gmail 주소로 메일을 보냅니다.
 * 배포 주소(웹 앱 URL)를 아는 기기만 부를 수 있으니 주소는 다른 사람과 공유하지 마세요.
 */

// 받는 사람. 비워 두면 이 스크립트를 배포한 구글 계정 주소로 보냅니다.
// 다른 주소로도 받고 싶으면 'a@gmail.com,b@gmail.com' 처럼 적으세요.
const TO = '';
// 하루에 보낼 수 있는 최대 메일 수 (실수로 너무 많이 보내지 않도록)
const DAILY_LIMIT = 20;

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action !== 'alert') return json({ ok: true, hello: '부모 알림 웹 앱이 켜져 있어요' });
    return json(sendAlert(p));
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function sendAlert(p) {
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const id = String(p.id || '').slice(0, 80);

  // 같은 알림은 한 번만 (태블릿이 다시 보내도 메일은 1통)
  if (p.kind !== 'test' && id && props.getProperty('sent:' + id)) return { ok: true, duplicate: true };

  const countKey = 'count:' + today;
  const count = Number(props.getProperty(countKey) || 0);
  if (count >= DAILY_LIMIT) return { ok: false, error: '오늘 보낼 수 있는 메일 수를 넘었어요' };

  const who = clean(p.who, 10) || '아이';
  const when = Utilities.formatDate(new Date(Number(p.at) || Date.now()), 'Asia/Seoul', 'M월 d일 a h:mm')
    .replace('AM', '오전').replace('PM', '오후');
  const what = p.kind === 'm' ? '아침 할 일' : p.kind === 'e' ? '저녁 할 일' : '';

  let subject, body;
  if (p.kind === 'test') {
    subject = '[' + who + ' 대시보드] 알림 연결 확인';
    body = '대시보드와 메일 알림이 잘 연결됐어요.\n보낸 시각: ' + when;
  } else if (what) {
    subject = '[' + who + ' 대시보드] ' + what + '을 모두 끝냈어요 🎉';
    body = who + josa(who) + ' ' + what + '을 스스로 모두 끝냈어요.\n끝낸 시각: ' + when + '\n\n'
      + clean(p.tasks, 500) + '\n\n칭찬 한마디 해 주세요!';
  } else {
    return { ok: false, error: '알 수 없는 알림' };
  }

  const to = TO || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(to, subject, body);

  props.setProperty(countKey, String(count + 1));
  if (id) props.setProperty('sent:' + id, today);
  cleanup(props, today);
  return { ok: true };
}

// 받침이 있으면 '이', 없으면 '가' (동생이, 누나가)
function josa(w) {
  const c = w.charCodeAt(w.length - 1);
  if (c < 0xAC00 || c > 0xD7A3) return '가';
  return (c - 0xAC00) % 28 ? '이' : '가';
}

// 글자 수 제한 + 이상한 문자 제거
function clean(s, max) {
  return String(s || '').replace(/[^\S\n]+/g, ' ').replace(/[<>]/g, '').slice(0, max);
}

// 3일 지난 기록 지우기
function cleanup(props, today) {
  const all = props.getProperties();
  const limit = Utilities.formatDate(new Date(Date.now() - 3 * 86400000), 'Asia/Seoul', 'yyyy-MM-dd');
  Object.keys(all).forEach(function (k) {
    const day = k.indexOf('count:') === 0 ? k.slice(6) : (k.indexOf('sent:') === 0 ? all[k] : '');
    if (day && day < limit) props.deleteProperty(k);
  });
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// 처음 한 번 편집기에서 실행해서 메일 보내기 권한을 허락하세요 (함수 setup 선택 → ▶ 실행 → 권한 검토 → 허용)
function setup() {
  MailApp.getRemainingDailyQuota();
  Logger.log('준비 완료! 받는 주소: ' + (TO || Session.getEffectiveUser().getEmail()));
}
