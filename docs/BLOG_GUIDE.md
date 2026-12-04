# 블로그 글 작성과 공개 안내

이 안내는 공개할 글을 준비하고 GitHub Pages에 반영하는 순서입니다. 현재 사이트의 `sample-*` 글은 테스트용입니다.

## 1. 프로젝트 밖에서 초안 작성

초안 폴더를 먼저 만들고 프로젝트 폴더에서 아래 명령을 실행합니다. 경로는 실제 폴더로 바꾸세요.

```powershell
npm.cmd run new:note -- my-first-note "C:\private-blog"
```

`my-first-note`는 글의 주소에 사용할 고유한 이름입니다. 영문 소문자와 숫자, 단어 사이의 하이픈을 사용합니다. 생성된 파일은 `C:\private-blog\notes\my-first-note.md`입니다. 같은 파일이 이미 있으면 덮어쓰지 않습니다. `new:project`, `new:experience`, `new:writeup`도 같은 방식입니다.

제목, 날짜, 본문과 이미지를 작성하고, 개인정보·비밀번호·토큰·플래그·공개 권한이 없는 자료가 없는지 원문과 첨부파일을 함께 확인합니다. 자동 검사는 모든 민감한 정보를 찾아주지 않습니다. 암호화 기능은 시험 단계이므로 실제 보호할 글에 사용하지 않습니다.

## 2. 공개용 파일 준비

공개를 결정한 글만 프로젝트의 `src/content/notes/` 등에 복사합니다. 공개 저장소에 푸시하면 `draft: true`여도 원본 파일을 다른 사람이 볼 수 있습니다. 비공개 초안은 프로젝트 밖에 보관하세요.

다음은 Notes의 가상 공개 예시입니다. 제목, 날짜, 분류와 내용은 실제 글에 맞게 바꾸세요.

```markdown
---
title: "첫 번째 노트"
slug: "my-first-note"
visibility: public
draft: false
publishedDate: 2026-12-04
updatedDate: null
category: "Other"
subcategory: "Other"
tags: [example]
---

## 내용

공개할 내용을 작성합니다.
```

`slug`는 같은 종류의 다른 글과 겹치지 않게 정하고 파일 이름과 같게 유지하세요. 날짜는 실제 존재하는 `YYYY-MM-DD` 형식이어야 합니다. 선택 항목 `seoDescription: "글을 소개하는 짧은 설명"`을 추가하면 검색과 공유용 설명으로 사용됩니다. 작성하지 않으면 프로젝트·경험의 설명 또는 사이트 기본 설명이 사용됩니다. Notes의 `category`와 `subcategory`는 `src/data/taxonomy.ts`에 있는 조합을 사용합니다. 다른 종류의 필수 항목은 해당 `src/content` 폴더의 샘플과 `src/content.config.ts`를 참고하세요. 공개할 이미지는 글의 Markdown 파일과 함께 복사하고 상대 경로를 확인합니다. `public` 폴더에 넣은 파일도 공개됩니다.

## 3. 로컬에서 확인

```powershell
npm.cmd run build
npm.cmd run dev
```

빌드 오류가 있으면 오류에 표시된 파일과 항목을 수정한 뒤 다시 실행합니다. 개발 서버가 표시하는 주소를 열어 글, 이미지, 링크, 검색과 분류를 확인합니다. 서버는 터미널에서 `Ctrl+C`로 종료합니다. `npm.cmd run build`는 형식·내부 링크와 일부 샘플 유출 여부를 검사하지만 공개 적합성을 대신 판단하지 않습니다.

## 4. GitHub 반영과 배포

`git status --short`와 `git diff`로 공개될 변경 사항을 살펴봅니다. 새 파일은 `git diff`에 본문이 표시되지 않으므로 편집기에서 따로 확인합니다. 검토가 끝난 파일만 추가해 커밋하고 `main`에 푸시합니다. 푸시하면 공개 저장소에 파일이 공개됩니다.

main에 푸시하면 `Deploy GitHub Pages`가 자동으로 실행되어 자체 검사에 성공한 변경 사항을 배포합니다. 별도의 `Verify` 검사도 실행됩니다. [Actions](https://github.com/2dongman/2dongman.github.io/actions)에서 배포 성공 여부를 확인한 후 [블로그](https://2dongman.github.io/)에서 글과 이미지·링크를 확인합니다. 필요하면 `Deploy GitHub Pages`의 **Run workflow**에서 `main`을 선택해 수동으로 다시 배포할 수 있습니다.

티스토리 원본을 가져오는 작업은 별도 절차인 `docs/TISTORY_GUIDE.md`를 따릅니다. 백업 여부와 실제 자료는 아직 확인되지 않았습니다.
