교대달력 v4.7 UI 수정

- 하단 달력/초과수당/오류신고 3개 탭을 한 줄로 배치
- 관리자 로그인 버튼이 하단 고정 탭에 가려지지 않도록 스크롤 하단 여백 확대
- 오류신고 입력 폼 및 게시글 간격 정돈, 터치 영역 유지
- v4.6의 Firebase 설정, 인증, 데이터, 수당 계산 로직은 변경하지 않음

# 교대달력 v4.6 (배포 전 설정 필수)

- 초과수당 화면: 기본근무/법정근무 카드, 플러스/마이너스 안내, 교육시간의 부족분 충당/예상 인정시간 구분
- 앱 내 공개 오류신고 게시판: Firebase 익명 인증, Firestore 게시글, Google 로그인 관리자 답변

## 필수 설정
1. Firebase Authentication > 로그인 방법: 익명 활성화(완료한 경우 생략), **Google 제공업체 추가 활성화**(관리자용).
2. Authentication > 설정 > 승인된 도메인에 `hoi2zz.github.io` 추가.
3. Firestore Database > 규칙 탭에 `firestore.rules` 내용 전체 붙여넣고 **게시**. 이 파일을 GitHub에 올리는 것만으로는 규칙이 적용되지 않습니다.
4. Firebase Authentication > 사용자 탭에서 관리자로 사용할 Google 계정으로 앱에서 로그인한 뒤 UID를 확인.
5. Firestore Database > 데이터 > `admins` 컬렉션 > **문서 ID를 관리자 UID로 지정**하여 수동 생성(필드 예: role = "admin"). 사용자 앱에서 관리자 권한을 직접 부여할 수 없도록 규칙을 제한했습니다.
6. GitHub Pages 저장소 루트에 index.html, app.js, board.js, style.css, shift-core.js, sw.js, manifest.webmanifest, icons를 업로드. `firestore.rules`와 README는 참고용입니다.

## 주의
- 게시판은 공개 게시판입니다. 개인 식별정보, 근무일정, 내부 업무정보를 게시하지 않도록 안내하세요.
- Firebase 무료 Spark 요금제 한도 내 이용 가능하나 악용/스팸으로 읽기·쓰기 할당량이 소진될 수 있습니다. 익명 인증만으로 요청 빈도 제한이 되지 않으므로 초기에는 게시판을 모니터링하세요.
- 외부 Firebase SDK 로딩과 Firebase 설정이 필요한 기능이므로 오프라인에서 게시판은 작동하지 않습니다.
- 실제 브라우저 및 실서비스 Firestore 연결은 아직 테스트하지 못했습니다.

## v4.8
달력 화면 하단 여백 100px → 73px (안전영역 별도), 날짜 칸 자동 확장. 게시판 및 수당 화면 여백 유지.

## v4.9
동료근무 탭 추가: 전체 근무표와 함께 비번·휴무인 날짜 비교. 기존 선택 팀 및 월과 연동. 정규 편성 기준. Firebase 규칙 및 수당 로직 변경 없음.


## v5.0
개인 일정 여러 개, 개별 삭제, 기간 일정, 월별 할 일, 고정 닫기 버튼. 기존 메모는 줄 단위로 표시하며 기존 저장 키 유지. 실제 모바일 및 이미지 공유는 추가 검증 필요.

## v5.1
할 일 단일 표시, 첫/마지막 주 빈칸 제거 및 요일 병기, 날짜 팝업 가로 스크롤 제한. 공유 이미지는 기존 요일 정렬 유지.

## v5.2
Uniform seven-column weeks; blank cells omitted, single task tile, aligned continuous weekly period bars.

## v5.3
- 날짜 칸 간격 제거 및 얇은 격자선 적용.
- 기간 일정 에메랄드, 할 일 회색 및 차콜 글씨.

## v5.4
- 주별 가로 구분선, 단일 빈칸 할 일, 상단 공유 버튼, 화면 높이 기반 달력. 기간 막대는 최대 두 줄 표시하며 전체 일정은 날짜 상세에서 확인.
