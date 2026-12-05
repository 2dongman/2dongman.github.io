# 2dongman. Personal Archive

Astro 기반 개인 포트폴리오 및 기술 아카이브. 현재 초기 구성 단계이며 완성된 사이트가 아닙니다.

## 실행

Node.js와 npm이 준비된 환경에서 `npm install`, `npm run dev`를 실행합니다. PowerShell에서 npm.ps1이 차단되면 `npm.cmd install`, `npm.cmd run dev`를 사용합니다. 정적 빌드와 샘플 대상 브라우저 검증을 수행했습니다. 전체 접근성·보안 검토는 남아 있습니다.

로컬 빌드의 기본 주소 `example.invalid`는 배포용이 아닙니다. GitHub Pages 워크플로는 실제 주소와 하위 경로를 설정합니다.

## 보안

비공개 원문, 보호할 첨부파일, 플래그와 비밀번호를 이 프로젝트에 넣거나 커밋하지 않습니다. 암호화는 테스트 단계입니다. 실제 비공개 콘텐츠를 사용하지 마세요. 상세 상태는 `docs/SECURITY.md`를 참고하세요.

## 작업 명령

PowerShell에서 `npm.ps1`이 차단되는 경우 아래 명령에 `npm.cmd`를 사용합니다.

- `npm.cmd run dev`: 로컬 개발 서버 실행.
- `npm.cmd run build`: 스키마 검사, 정적 사이트 빌드 및 샘플 유출 검사.
- `npm.cmd test`: 단위 테스트.
- `npm.cmd run test:browser`: 브라우저 자동 테스트. 실행 전 Playwright Chromium 설치가 필요합니다.
- `npm.cmd run new:note -- my-note C:\private-blog`: 공개 프로젝트 밖의 기존 비공개 폴더에 초안 생성. `new:writeup`, `new:project`, `new:experience`도 같은 형식입니다.

새 초안의 `visibility: private`, `draft: true`는 비공개 폴더에서 사용합니다. 공개할 내용과 첨부파일을 별도 검토한 다음에만 공개용 메타데이터를 채워 공개 컬렉션에 추가합니다. 민감한 초안은 공개 폴더에 넣지 않습니다.

글 작성부터 공개·배포까지의 순서는 `docs/BLOG_GUIDE.md`를 참고합니다. 티스토리 이전 준비 및 가상 목록 예시는 `docs/TISTORY_GUIDE.md`를 참고합니다. 블로그 디자인과 글 형식 기준은 `docs/DESIGN_GUIDE.md`를 참고합니다.

## 콘텐츠 및 프로필

- 공개 콘텐츠는 `src/content/projects`, `experience`, `notes`, `writeups`의 Markdown/MDX에 저장합니다.
- 공개 허용된 프로필만 `src/data/profile.ts`에 작성합니다. 공개용 이력서는 `public` 아래에 두고 해당 경로를 설정합니다.
- Notes 분류를 추가하려면 `src/data/taxonomy.ts`를 수정합니다.
- 코드 펜스에 `showLineNumbers {1,3-5}`를 쓰면 줄 번호와 강조를 적용합니다. `terminal`을 추가하면 터미널 블록으로 표시합니다.
- 이미지 문법에서 제목을 지정하면 캡션으로 표시합니다: `![설명](이미지경로 "캡션")`.
- `sample-*`는 시험용 예시이며 실제 이력이 아닙니다. 실사용 전 공개 내용을 검토하고 교체해야 합니다.

## 배포 상태

샘플 사이트는 https://2dongman.github.io/ 에 게시되어 있습니다. 실제 콘텐츠는 아직 준비되지 않았습니다. GitHub Pages 배포 워크플로는 main에 변경 사항이 올라오면 검사를 통과한 뒤 자동으로 배포하며 사이트 주소와 하위 경로를 GitHub Pages 설정에서 가져옵니다. 필요하면 수동으로도 실행할 수 있습니다.
