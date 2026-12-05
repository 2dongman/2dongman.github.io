# 티스토리 이전 준비 안내

일부 글은 이전되어 공개 중이다. 이 도구는 사용자가 준비한 HTML과 목록을 비공개 초안으로 변환한다. 티스토리 백업을 자동으로 다운로드하거나 모든 백업 형식을 자동 인식하지 않는다.

## 준비할 자료

1. 공개 프로젝트 바깥의 비공개 폴더에 원본 HTML과 이미지 등 백업을 보관한다. 원본은 수정하지 말고 별도로 보존한다.
2. 글마다 제목, 고유 영문 슬러그, 원래 공개 상태, 작성일과 HTML 파일 경로를 확인해 아래 목록을 UTF-8 JSON으로 작성한다. HTML과 로컬 이미지 파일은 목록 파일이 있는 폴더 또는 그 하위에 둔다. HTML은 `contents_style`, `article-view`, `tt_article_useless_p_margin` 중 하나의 본문 컨테이너를 포함해야 한다. 보유한 백업이 이 형태가 아니면 변환 전에 형식을 확인해야 한다.
3. 결과를 저장할 **별도의 빈 비공개 폴더**를 미리 만든다. 비공개 자료나 비밀번호를 이 프로젝트 폴더에 넣지 않는다.

예시 폴더 구조:

```text
private-backup/
  manifest.json
  posts/example.html
  posts/example.png
private-output/       (처음에는 빈 폴더)
```

`manifest.json` 예시 (가상 자료):

```json
{
  "posts": [
    {
      "slug": "example-post",
      "title": "예시 글",
      "visibility": "public",
      "source": "posts/example.html",
      "createdDate": "2026-01-15",
      "updatedDate": "2026-01-16",
      "originalUrl": "https://example.tistory.com/1",
      "category": "예시 분류",
      "tags": ["example"]
    }
  ]
}
```

`slug`, `title`, `visibility`, `source`, `createdDate`는 필수다. 슬러그는 소문자 영문·숫자와 중간 하이픈만 허용하며 글마다 달라야 한다. `visibility`는 원본 상태에 따라 `public`, `protected`, `private` 중 하나를 적는다. 날짜는 실제 존재하는 `YYYY-MM-DD` 형식이다. 나머지 필드는 선택 사항이다. 원본이 보호 글이었다면 우회하지 않으며 사용자가 권한을 가진 백업만 다룬다.

## 변환과 검토

프로젝트 폴더의 PowerShell에서 예시 경로를 실제 경로로 바꿔 실행한다.

```powershell
npm.cmd run migrate -- "C:\private-backup\manifest.json" "C:\private-output"
```

기본 실행은 원격 이미지를 내려받지 않는다. 필요한 경우에만 명령 끝에 `--download-public-images`를 추가하면 공개 글에 한해 허용된 티스토리 관련 HTTPS 호스트의 이미지를 시도한다. 로컬 이미지와 다운로드 결과는 출력 폴더의 `assets`에 저장된다. 이 도구는 이미지 외 모든 첨부파일의 이전을 보장하지 않는다.

`converted`의 결과는 모두 `visibility: private`, `draft: true`이며, 공개 사이트에 자동 반영되지 않는다. `migration-report.json`에서 `skipped`와 `needsReview`의 이미지 누락 수를 확인하고, 각 글의 본문·코드·표·수식·날짜·분류·링크와 모든 이미지 및 첨부파일을 원본과 비교한다. 인식하지 못한 본문이나 누락된 원본은 보고서에서 확인해 수동 처리한다. 실패로 일부 파일이 생성됐다면 원인을 확인한 후 **새 빈 출력 폴더**로 재실행한다. 기존 파일은 덮어쓰지 않는다.

수료증 원본, 플래그, 공개가 금지되거나 불확실한 자료는 공개하지 않는다. 검토를 마친 콘텐츠만 사용자의 별도 승인 후 공개 컬렉션에 반영한다. 비밀글 기능은 보안 검토가 끝나지 않았으므로 실제 보호 자료에 사용하지 않는다.

## 글 형식 검토 원칙

티스토리 글을 가져올 때는 원본의 내용과 맥락을 유지하면서 제목, 소제목, 문단, 목록, 코드, 이미지, 링크 등 전체 형식을 점검한다. 가독성을 위해 바꾸면 좋을 부분이 있으면 어떤 내용을 어떻게 바꿀지 구체적으로 제안하고, 사용자가 허락한 뒤에 반영한다. 별도 요청이 없다면 글의 코드 블록은 블로그의 공통 디자인을 따른다.
