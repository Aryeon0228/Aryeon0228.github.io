# 관측소 방명록

GitHub Pages에서 Supabase Data API에 직접 연결합니다. 회원가입, 익명 계정, CAPTCHA를 사용하지 않습니다.

## 설치와 확인

1. 새 프로젝트에서는 pgcrypto가 extensions 스키마에 있는지 확인합니다. SQL Editor에서 migrations/202612040001_guestbook.sql, migrations/202612060001_guestbook_ip.sql, migrations/202612060002_guestbook_retention.sql, migrations/202612060003_guestbook_rgb.sql, migrations/202612060004_guestbook_32.sql을 순서대로 한 번씩 실행합니다. Vault와 pg_cron이 필요합니다. 이미 적용한 변경은 다시 실행하지 않습니다.
2. guestbook-config.js에 프로젝트 URL과 공개 키만 넣습니다. enabled가 false이면 로컬에서만 미리보기를 제공합니다. true일 때는 로컬에서도 실제 서버에 연결합니다.
3. 공용 키로 공개 글만 조회되는지 확인합니다. 비공개 테스트 환경에서 연속 등록 거부와 다른 브라우저의 삭제 거부, 작성 브라우저의 삭제 성공을 확인합니다.

## 저장과 삭제

방문자는 guestbook_post로 글을 남기고 guestbook_remove로 삭제합니다. 글마다 브라우저가 임의의 256비트 삭제 키를 생성합니다. 서버는 비공개 테이블에 키의 SHA-256 해시만 저장합니다. 브라우저 데이터를 지우면 직접 삭제할 수 없습니다. 관리자는 Table Editor의 guestbook_entries에서 삭제할 수 있습니다.

기존 8×8 그림은 칠한 칸의 번호를 그대로 보관합니다. 32×32 및 64×64 그림은 `pixels` 배열의 첫 값에 `-1`을 넣고 왼쪽 위부터 가로로 각각 1,024칸과 4,096칸의 색을 저장합니다. 투명한 칸은 0, 색을 칠한 칸은 RGB 정수에 1을 더한 값입니다. 그림이 없는 글은 빈 배열을 사용합니다.

## 도배 방지

Supabase로 들어오는 CF-Connecting-IP를 사용합니다. 헤더가 없으면 등록을 거부합니다. 다른 프록시로 이전하면 신뢰할 수 있는 헤더가 전달되는지 다시 확인합니다. 같은 IP에서 60초에 한 번, UTC 기준 하루 8개까지 허용합니다. 공유망에서는 제한을 함께 쓰며 IP가 바뀌면 별도 집계됩니다.

공개 글에는 IP를 기록하지 않습니다. 비공개 제한 테이블에는 매일 다른 비밀 키로 계산한 HMAC 값과 시간, 날짜, 횟수를 저장합니다. 자정 직후에도 60초 제한이 이어지도록 전날 기록은 제한 시간이 지난 후 다음 정상 등록 시 정리합니다. 예약 작업도 매분 같은 기록을 정리합니다. 인프라 접속 로그는 별도입니다.

## 비공개 기록

게시 시점부터 2,160시간 동안 원본 IP, 게시물과 동의 기록을 암호화합니다. 공개 글을 지워도 만료일은 바뀌지 않습니다. 이후 매분 실행하는 guestbook-private-expiry-v1이 만료된 기록을 지웁니다. 프로젝트 중지나 장애 시 복구 직후 실행 상태와 미처리 기록을 확인합니다. 예약 작업 이력은 Supabase Cron에서 확인합니다.

사건 대응 시 관리자만 SQL Editor에서 아래 123을 해당 글 번호로 바꿔 조회합니다. 결과를 공개 저장소, 일반 로그, 채팅에 올리지 마세요.

```sql
select extensions.pgp_sym_decrypt(e.ciphertext,
  (select v.decrypted_secret from vault.decrypted_secrets v where v.name='guestbook_retention_v1'))::jsonb
from guestbook_private.evidence e
where e.entry_id = 123 and e.expires_at > now();
```

보관 기간이나 처리 목적을 바꾸면 처리방침과 작성 안내, 프런트엔드와 SQL의 동의 버전을 함께 갱신합니다. 기존 기록은 소급해 연장하지 않습니다.
