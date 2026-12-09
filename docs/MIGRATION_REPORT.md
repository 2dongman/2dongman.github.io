# 티스토리 이전 기록

## 현재 상태 (2026-12-09 기준)

티스토리 목록 85개를 2026-12-09에 다시 대조했다. 공개 32개, 보호 53개다. 공개 32개를 모두 이전했다. ID 3(KF-26)은 민감 정보 검토 후 사용자 결정에 따라 원본 그대로 공개 대상에 넣었다. 커밋·푸시·배포는 하지 않았으며 사용자 승인을 기다린다.

| 구분 | 수 |
|---|---:|
| 전체 원본 게시글 | 85 |
| 공개 게시글 | 32 |
| 기존 이전 완료 (2026-12-08 이전, Codex) | 28 |
| 이번 작업 이전 완료 | 4 (ID 37, 33, 25, 3) |
| 비공개 및 보호 게시글 제외 | 53 |
| 남은 공개 게시글 | 0 |

### 이번 작업 방식 (다음 작업자 참고)

- 작업 환경의 셸은 티스토리와 이미지 CDN(`blog.kakaocdn.net`)에 연결할 수 없었다. 데스크톱 앱 내장 브라우저에서 공개 글의 본문 HTML과 이미지를 받아 글마다 JSON(`tistory-<ID>.json`, 프로젝트 밖 다운로드 폴더)으로 저장한 뒤 변환했다.
- 목록은 `/category?page=N`의 글 목록에서 확인했다. 목록 요약이 "보호되어 있는 글입니다."인 글은 보호 글로 분류했고 본문을 요청하지 않았다. `sitemap.xml`에는 일부 글만 있어 목록 기준으로 사용하지 않았다.
- 변환 규칙: h3는 `##`, 이미지는 `/images/notes/<slug>/image-N.png`에 저장하고 원본 캡션을 Markdown 이미지 제목으로 넣어 기존 캡션 기능(`figcaption`)을 사용했다. 티스토리 "더보기" 블록은 `<details>`로, 밑줄은 `<u>`로 유지했다. 코드 블록 언어는 원본 지정값을 기준으로 하되 실제 내용에 맞게 `c`, `python`, `text`(GDB 명령·덤프), `markdown`으로 지정했다.
- 원본 수정일이 작성일과 다르면 `updatedDate`에 넣었다. 태그는 원본에 없어 기존 글과 같은 방식으로 최소한만 붙였다.
- 이전된 글은 원본 URL·제목·작성일로 중복 여부를 확인했다. 새 글 3개와 겹치는 기존 글은 없다.

### 남은 검토 사항

- ID 3 (KF-26 REDRACCOON TI 실전 추적 챌린지): 플래그 2개(이미지), SSH 개인키(이미지), 챌린지 접속 비밀번호(본문 코드·이미지), onion 키, netstat의 실제 IP, Windows 사용자 이름이 포함되어 있다. 2026-12-09 사용자가 원본 그대로 공개하기로 결정해 가림 없이 이전했다. 프로젝트 밖 `Downloads/tistory-review/`의 가림 처리본은 참고용으로만 남아 있다.
- 기존 이전 완료 28개는 이번에 원본과 다시 비교하지 않았다. 일부 글에는 원문에 없는 설명 문장과 바뀐 제목 표기가 있다(예: `werkzeug-debugger-pin`, `fuzzing-101-exercise-1`, `redraccoon-linux-lab-*`). 필요하면 별도로 대조한다.
- ID 37 (KF-53): 결과 이미지에 ROP Emporium의 공통 placeholder 플래그가 보인다. 비밀 값이 아니라 유지했다.

## 게시글별 기록

| ID | 원본 제목 | 기존 카테고리 | 이전 후 카테고리 | 생성 파일 | 상태 | 이미지 누락 | 검토 사항 |
|---:|---|---|---|---|---|---|---|
| [88](https://2dongman.tistory.com/88) | [H4CKING GAME] Web / Season2🔥: Ugly code | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [87](https://2dongman.tistory.com/87) | [H4CKING GAME] Web / Season2🔥: pedis | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [86](https://2dongman.tistory.com/86) | [Dreamhack] level S1) One zero away | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [85](https://2dongman.tistory.com/85) | [Redraccoon] Linux Lab ( 3 ) / file tar gzip zip 7z | RedRaccoon/Linux Lab | RedRaccoon / Linux Lab | `src/content/notes/redraccoon-linux-lab-3.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [84](https://2dongman.tistory.com/84) | [Redraccoon] Linux Lab ( 2 ) / cut sed tr openssl | RedRaccoon/Linux Lab | RedRaccoon / Linux Lab | `src/content/notes/redraccoon-linux-lab-2.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [83](https://2dongman.tistory.com/83) | [Redraccoon] Linux Lab ( 1 ) / ls, find, grep, strings, nmap, nc, scripting | RedRaccoon/Linux Lab | RedRaccoon / Linux Lab | `src/content/notes/redraccoon-linux-lab-1.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [82](https://2dongman.tistory.com/82) | [Dreamhack] level B1) php-1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [81](https://2dongman.tistory.com/81) | [H4CKING GAME] Web / Season1 : ghost php | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [80](https://2dongman.tistory.com/80) | Knights Frontier 수료증 | 메모장 | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음; 수료증 |
| [79](https://2dongman.tistory.com/79) | [H4CKING GAME] System / Season1 : Qualification, bof, apple pie | H4CKING GAME/H4CKING GAME \| System | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [78](https://2dongman.tistory.com/78) | [Dreamhack] level B4) sint | Dreamhack/Dreamhack \| Wargame System | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [77](https://2dongman.tistory.com/77) | [Dreamhack] level B4) out_of_bound | Dreamhack/Dreamhack \| Wargame System | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [76](https://2dongman.tistory.com/76) | [Dreamhack] level 4) patch | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [75](https://2dongman.tistory.com/75) | [H4CKING GAME] Web / Season1 : Real PHP LFI | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [74](https://2dongman.tistory.com/74) | [H4CKING GAME] Web / Season1 : Smuggling | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [73](https://2dongman.tistory.com/73) | [보안] HTTP Request Smuggling 취약점 | 보안 | 보안 / 웹 보안 | `src/content/notes/http-request-smuggling.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [72](https://2dongman.tistory.com/72) | [Dreamhack] level 3) rev-basic-9 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [71](https://2dongman.tistory.com/71) | [Dreamhack] level 1) rev-basic-7 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [70](https://2dongman.tistory.com/70) | [Dreamhack] level 1) rev-basic-8 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [69](https://2dongman.tistory.com/69) | [Dreamhack] level 1) rev-basic-6 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [68](https://2dongman.tistory.com/68) | [Dreamhack] level 1) rev-basic-5 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [67](https://2dongman.tistory.com/67) | [Dreamhack] level 1) rev-basic-4 | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [66](https://2dongman.tistory.com/66) | [Dreamhack] level 3) CRC | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [65](https://2dongman.tistory.com/65) | [Dreamhack] level 2) just read memory | Dreamhack/Dreamhack \| Wargame Reversing | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [64](https://2dongman.tistory.com/64) | [Dreamhack] level 5) ejs@3.1.8 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [63](https://2dongman.tistory.com/63) | [Dreamhack] level 2) filestorage | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [62](https://2dongman.tistory.com/62) | [Dreamhack] level 5) Environment Pollution (Redeploy) | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [61](https://2dongman.tistory.com/61) | [보안] javascript Prototype Pollution 취약점 | 보안 | 보안 / 웹 보안 | `src/content/notes/javascript-prototype-pollution.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [60](https://2dongman.tistory.com/60) | [보안] Unicode 정규화 취약점 / toLowerCase( ), toUpperCase( ) | 보안 | 보안 / 웹 보안 | `src/content/notes/unicode-normalization-case-conversion.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [59](https://2dongman.tistory.com/59) | [Dreamhack] level 5) Note | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [58](https://2dongman.tistory.com/58) | [보안] EJS Server Side Template Injection [CVE-2022-29078] | 보안 | 보안 / 웹 보안 | `src/content/notes/ejs-cve-2022-29078.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [57](https://2dongman.tistory.com/57) | [H4CKING GAME] Web / Season2🔥: only local | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [56](https://2dongman.tistory.com/56) | [보안] Nginx alias traversal 취약점 | 보안 | 보안 / 웹 보안 | `src/content/notes/nginx-alias-traversal.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [55](https://2dongman.tistory.com/55) | [H4CKING GAME] Web / Season2🔥: Slight Miss | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [54](https://2dongman.tistory.com/54) | [H4CKING GAME] Web / Season2🔥: special auth | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [53](https://2dongman.tistory.com/53) | [보안] Nginx란 ? | 보안 | 보안 / 웹 보안 | `src/content/notes/nginx-introduction.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [52](https://2dongman.tistory.com/52) | [Week 1] Web / Calculator | HSPACE 1기/[KF-33] CyKor 트랙 | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [51](https://2dongman.tistory.com/51) | [Week 2] Web / CSP Bypass Advanced, login-1, QR Online( Dreamhack ) | HSPACE 1기/[KF-33] CyKor 트랙 | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [50](https://2dongman.tistory.com/50) | [Dreamhack] level 4) QR Online | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [49](https://2dongman.tistory.com/49) | [Dreamhack] level 2) login-1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [48](https://2dongman.tistory.com/48) | [Dreamhack] level 3) CSP Bypass Advanced | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [47](https://2dongman.tistory.com/47) | [보안] CSP( Content-Security-Policy ) 란? | 보안 | 보안 / 웹 보안 | `src/content/notes/content-security-policy.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [46](https://2dongman.tistory.com/46) | [KF-39] Fuzzing-101 / Exercise 2 ( CVE-2009-3895 / CVE-2012-2836) | HSPACE 1기/[KF-39] Fuzzing-101 | Knights Frontier / Fuzzing-101 | `src/content/notes/fuzzing-101-exercise-2.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [45](https://2dongman.tistory.com/45) | [Week 1] Web / Debug Mode ( Dreamhack ) | HSPACE 1기/[KF-33] CyKor 트랙 | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [44](https://2dongman.tistory.com/44) | [Dreamhack] level 6) I can Read | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [43](https://2dongman.tistory.com/43) | [보안] Werkzeug 디버거 PIN 분석 | 보안 | 보안 / 웹 보안 | `src/content/notes/werkzeug-debugger-pin.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [42](https://2dongman.tistory.com/42) | [보안] SSTI ( Server Side Template Injection ) 2 | 보안 | 보안 / 웹 보안 | `src/content/notes/server-side-template-injection-2.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [41](https://2dongman.tistory.com/41) | [KF-39] Fuzzing-101 / Exercise 1 ( CVE-2019-13288 ) | HSPACE 1기/[KF-39] Fuzzing-101 | Knights Frontier / Fuzzing-101 | `src/content/notes/fuzzing-101-exercise-1.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [40](https://2dongman.tistory.com/40) | [H4CKING GAME] Web / Calculator | H4CKING GAME/H4CKING GAME \| Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [39](https://2dongman.tistory.com/39) | [보안] SSTI ( Server Side Template Injection ) 1 | 보안 | 보안 / 웹 보안 | `src/content/notes/server-side-template-injection-1.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [38](https://2dongman.tistory.com/38) | [보안] 퍼징(Fuzzing)? | 보안 | 보안 / 기타 | `src/content/notes/fuzzing-introduction.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [37](https://2dongman.tistory.com/37) | [KF-53] ROP Emporium 올클리어 | HSPACE 1기 | Knights Frontier / 기타 | `src/content/notes/rop-emporium.md` | 이전 완료 | 없음 (13/13) | 결과 화면에 ROP Emporium 공통 placeholder 플래그 `ROPE{a_placeholder_32byte_flag!}` 노출. 모든 사용자에게 동일한 공개 문자열이라 유지함. 원하면 가림 처리 가능. |
| [36](https://2dongman.tistory.com/36) | [보안] ELF 구조 / readelf | 보안 | 보안 / 시스템 보안 | `src/content/notes/elf-readelf.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [35](https://2dongman.tistory.com/35) | [보안] RTL / ROP | 보안 | 보안 / 시스템 보안 | `src/content/notes/rtl-rop.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [34](https://2dongman.tistory.com/34) | [Pwn.College] Dealing with Data | pwn.college/Playing with Program | pwn.college / Playing with Program | `src/content/notes/dealing-with-data.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [33](https://2dongman.tistory.com/33) | [KF-50] BombLab 올클리어 & 바이너리 패치 수행 | HSPACE 1기 | Knights Frontier / 기타 | `src/content/notes/bomblab.md` | 이전 완료 (부분 이전 보완) | 없음 (2/2, 기존 `screen-1/2.png` 재사용) | Codex가 남긴 미커밋 부분본은 본문은 있었으나 굵게·밑줄 강조, 구분선, 더보기 블록이 빠져 있어 원본 기준으로 다시 변환함. 부분본 백업: 프로젝트 밖 `Downloads/tistory-review/bomblab.codex-partial.md`. |
| [32](https://2dongman.tistory.com/32) | [Pwn.College] Debugging | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/pwn-debugging.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [31](https://2dongman.tistory.com/31) | [Pwn.College] Building Web Server ( 2 ) | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/building-web-server-2.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [30](https://2dongman.tistory.com/30) | [Pwn.College] Building Web Server ( 1 ) | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/building-web-server-1.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [29](https://2dongman.tistory.com/29) | [Pwn.College] objdump, strace, GDB | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/objdump-strace-gdb.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [28](https://2dongman.tistory.com/28) | [Pwn.College] Stack | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/pwn-stack.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [27](https://2dongman.tistory.com/27) | [Pwn.College] Memory | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/pwn-memory.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [26](https://2dongman.tistory.com/26) | [Pwn.College] Assembly / Registers | pwn.college/Computing 101 | pwn.college / Computing 101 | `src/content/notes/assembly-registers.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [25](https://2dongman.tistory.com/25) | [KF-45] CVE-2026-20841 / 1-day 분석 | HSPACE 1기 | Knights Frontier / 기타 | `src/content/notes/cve-2026-20841.md` | 이전 완료 | 없음 (1/1) | 원본 Open Graph 링크 카드는 일반 링크로 변환. 원본에서 `java`로 지정된 디컴파일 코드는 `c`로 지정. |
| [24](https://2dongman.tistory.com/24) | [Dreamhack] level 3) admin only | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [23](https://2dongman.tistory.com/23) | [Dreamhack] level 6) Guest book v0.2 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [22](https://2dongman.tistory.com/22) | [Dreamhack] level 5) Guest book | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [21](https://2dongman.tistory.com/21) | [Dreamhack] level 4) pharmacy | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [20](https://2dongman.tistory.com/20) | [Dreamhack] level 5) Pyramid 2 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [19](https://2dongman.tistory.com/19) | [Dreamhack] level 4) Pyramid | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [18](https://2dongman.tistory.com/18) | [Dreamhack] level 1) image-storage | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [16](https://2dongman.tistory.com/16) | [Dreamhack] level 0) file-download-1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [15](https://2dongman.tistory.com/15) | [Dreamhack] level 0) command-injection-1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [14](https://2dongman.tistory.com/14) | [Dreamhack] Web Hacking - Unit 7, 8, 9 정리 | 카테고리 없음 | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [13](https://2dongman.tistory.com/13) | [Dreamhack] level 2) Mango | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [12](https://2dongman.tistory.com/12) | [Dreamhack] Web Hacking - Unit 5, 6 정리 | Dreamhack/Dreamhack \| Web Hacking | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [11](https://2dongman.tistory.com/11) | [Dreamhack] level 1) simple_sqli | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [10](https://2dongman.tistory.com/10) | [Dreamhack] level 1) csrf - 1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [9](https://2dongman.tistory.com/9) | [Dreamhack] Web Hacking - Unit 3, 4 정리 | Dreamhack/Dreamhack \| Web Hacking | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [8](https://2dongman.tistory.com/8) | [Dreamhack] level 1) XSS - 2 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [7](https://2dongman.tistory.com/7) | [Dreamhack] level 1) XSS -  1 | Dreamhack/Dreamhack \| Wargame Web | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [6](https://2dongman.tistory.com/6) | [Dreamhack] Web Hacking - Unit 1, 2 정리 | Dreamhack/Dreamhack \| Web Hacking | - | - | 비공개 및 보호 게시글 제외 | - | 보호 글. 접근 제한을 우회하지 않음 |
| [4](https://2dongman.tistory.com/4) | [보안] 침투 기법 (Harvesting, Stuffing, Supply Chain, Drive-by) | 보안 | 보안 / 기타 | `src/content/notes/intrusion-techniques.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |
| [3](https://2dongman.tistory.com/3) | [KF-26]REDRACCOON TI 실전 추적 챌린지 | HSPACE 1기 | Knights Frontier / 기타 | `src/content/notes/redraccoon-ti-challenge.md` | 이전 완료 | 없음 (17/17) | 플래그·SSH 키·비밀번호·onion 키·실제 IP·사용자 이름 포함. 사용자 결정(2026-12-09)으로 원본 그대로 공개. 접속 명령과 비밀번호가 함께 있는 코드 블록은 원본 `python` 대신 `text`로 지정. |
| [1](https://2dongman.tistory.com/1) | [KF-27] git 배우기 | HSPACE 1기 | Knights Frontier / 기타 | `src/content/notes/learning-git.md` | 기존 이전 완료 | 미확인 | 이번 작업에서 수정하지 않음 |

## 초기 기록 (2026-12-03)

### 공개 목록 초기 확인

2026-12-03에 읽기 전용으로 확인한 티스토리 공개 홈의 전체 글 표시는 85개였다. 공개 목록에는 비밀번호가 걸린 워게임 글과 자격·수료 관련 글도 섞여 있다. 이 숫자는 목록 표시값이며, 모든 페이지와 글의 공개 상태나 본문을 확인한 결과는 아니다.

보호 글은 우회하지 않는다. 별도 백업으로 제공받더라도 기존 보호 여부와 플랫폼 공개 정책을 먼저 검토하고, 수료증 원본과 플래그는 공개 배포에서 제외한다.

이전 시 원본 게시물 목록·날짜·공개 상태를 확인하고, 변환 결과와 원본을 비교한 뒤 사용자의 검토와 승인을 받는다. 수료증 원본, 플래그와 공개 금지 콘텐츠는 공개 결과물에 넣지 않는다.

2026-12-03: 가상 자료로 원본 누락과 인식하지 못한 본문을 보고서에 기록하고, 누락 이미지 수를 검토 대상으로 표시하는 동작을 확인했다. 준비 형식과 검토 절차는 TISTORY_GUIDE.md에 기록했다. 실제 자료는 처리하지 않았다.
