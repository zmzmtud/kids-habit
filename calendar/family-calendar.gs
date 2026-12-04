/**
 * 가족 일정 → 대시보드 연결용 Google Apps Script
 *
 * 구글 계정 안에서 실행되며, 앞으로 7일 동안의 일정 "제목과 시간"만 돌려줍니다.
 * 배포 주소(웹 앱 URL)를 아는 기기만 일정을 볼 수 있으니 주소는 다른 사람과 공유하지 마세요.
 */

// 보여줄 캘린더 이름 (구글 캘린더 왼쪽 목록에 보이는 이름). 없으면 기본 캘린더를 사용합니다.
const CALENDAR_NAME = '가족';
// 오늘부터 며칠치 일정을 보여줄지
const DAYS = 7;

function doGet() {
  const cal = CalendarApp.getCalendarsByName(CALENDAR_NAME)[0] || CalendarApp.getDefaultCalendar();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + DAYS * 24 * 60 * 60 * 1000);

  const events = cal.getEvents(start, end).map(function (e) {
    return {
      title: e.getTitle(),
      start: e.getStartTime().toISOString(),
      end: e.getEndTime().toISOString(),
      allDay: e.isAllDayEvent()
    };
  });

  return ContentService
    .createTextOutput(JSON.stringify({ calendar: cal.getName(), events: events }))
    .setMimeType(ContentService.MimeType.JSON);
}
