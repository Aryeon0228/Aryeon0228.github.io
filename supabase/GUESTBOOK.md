# 관측소 방명록 연결

홈페이지는 기존 GitHub Pages를 그대로 사용합니다. Supabase에 방명록 데이터만 저장합니다.

1. 사용할 프로젝트의 SQL Editor에서 `migrations/202612040001_guestbook.sql`을 한 번 실행합니다. 기존 테이블을 지우지 않습니다. 같은 이름의 테이블이 있으면 작업을 멈추고 기존 구조부터 확인합니다.
2. Authentication 설정에서 익명 로그인을 허용합니다. 방문자에게 회원가입 화면을 띄우지 않고, 작성자만 자기 글을 삭제할 수 있게 합니다.
3. 공개 운영 전 Authentication의 CAPTCHA 보호를 켜고 Cloudflare Turnstile 키를 연결합니다. 허용 호스트에 실제 홈페이지 도메인을 넣습니다. Turnstile 비밀 키는 Supabase 설정에만 넣습니다.
4. `guestbook-config.js`에 프로젝트 URL, Publishable key, Turnstile의 공개 site key를 입력합니다. service_role·secret 키는 홈페이지 파일에 넣지 않습니다.
5. 두 개의 서로 다른 브라우저에서 글 공유를 확인하고, 다른 방문자의 글은 삭제할 수 없는지 확인한 뒤 홈페이지를 배포합니다.

등록은 한 계정당 60초에 한 번, UTC 기준 하루 8개로 제한됩니다. 익명 계정을 새로 만드는 도배는 CAPTCHA와 Supabase의 인증 요청 제한이 함께 막아야 합니다. 관리자 삭제는 Supabase Table Editor의 `guestbook_entries`에서 할 수 있습니다.

글과 그림만 공개 조회됩니다. 사용자 식별자와 등록 제한 기록은 공개 조회를 차단합니다. 방문자 텍스트는 HTML로 해석하지 않습니다. 자기 글 삭제 권한은 해당 브라우저에 저장한 익명 로그인에 연결됩니다. 브라우저 데이터를 지우면 직접 삭제 권한을 잃을 수 있습니다.

URL/공개 키가 비어 있으면 localhost에서만 브라우저 저장 미리보기로 작동합니다. 실제 도메인에서는 작성 버튼을 숨기고 준비 중이라고 표시합니다. 연결 실패를 로컬 저장 성공으로 바꾸지 않습니다.

공식 참고:
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/auth/auth-captcha
- https://supabase.com/docs/guides/database/postgres/row-level-security
