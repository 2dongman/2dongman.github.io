---
title: "[KF-27] git 배우기"
slug: "learning-git"
category: "Knights Frontier"
subcategory: "기타"
tags: [Git]
visibility: public
draft: false
publishedDate: 2025-12-29
---

## 실습 개요

- **목표:** Git 기초 명령어를 익힌다.
- **수행 과정:** [Learn Git Branching](https://learngitbranching.js.org/?locale=ko)의 단계를 완료한다.
- **산출물:** 스크린샷
- **최소 인원:** 1명
- **예상 기간:** 하루

## 커밋과 브랜치

- `git commit`: 스테이징된 변경을 새 커밋으로 기록한다.
- `git commit --amend`: 마지막 커밋을 수정한 내용으로 대체한다. 실제로는 새 커밋이 만들어지므로 이미 공유한 커밋을 수정할 때 주의한다.
- `git branch <브랜치>`: 현재 커밋을 가리키는 새 브랜치를 만든다.
- `git branch -f <브랜치> <커밋>`: 지정한 브랜치가 가리키는 커밋을 옮긴다. 대상은 커밋 ID나 `^`, `~`를 사용한 상대 참조로 지정할 수 있다.

Git의 브랜치는 가벼운 참조이므로 작은 작업 단위로 나누어 사용할 수 있다.

## 이동과 이력 변경

- `git checkout <브랜치>`: 해당 브랜치로 이동한다.
- `git checkout <커밋 ID>`: 지정한 커밋을 체크아웃하며 분리된 HEAD 상태가 된다.
- `git checkout <브랜치>^`: 해당 브랜치가 가리키는 커밋의 첫 번째 부모로 이동한다.
- `git checkout <브랜치>~<숫자>`: 첫 번째 부모를 지정한 횟수만큼 따라가 이동한다.
- `git merge <브랜치>`: 지정한 브랜치의 변경 이력을 현재 브랜치에 병합한다.
- `git rebase <브랜치>`: 현재 브랜치의 커밋을 지정한 기준 위에 재적용한다. 공유한 커밋을 재작성하면 협업에 영향을 줄 수 있다.
- `git rebase -i HEAD~<숫자>`: 최근 커밋을 대상으로 대화형 편집을 시작한다.
- `git reset`: 지정한 위치로 이력을 되돌릴 때 사용한다. 모드에 따라 브랜치 참조, 스테이징 영역과 작업 디렉터리에 미치는 영향이 다르므로 실행 전에 확인한다.
- `git revert HEAD`: 마지막 커밋의 변경을 되돌리는 새 커밋을 만든다.
- `git cherry-pick <커밋1> <커밋2>`: 지정한 커밋들의 변경을 현재 위치에 적용하여 새 커밋을 만든다.

`HEAD`는 보통 현재 브랜치를 가리키며, 분리된 HEAD 상태에서는 커밋을 직접 가리킨다.

## 태그와 이력 확인

- `git tag <태그 이름> <커밋 ID>`: 지정한 커밋에 태그를 붙인다.
- `git describe <ref>`: 참조를 도달 가능한 태그를 기준으로 설명한다. 기본적으로 주석 태그를 사용한다.

정확히 태그가 붙은 커밋이 아니라면 출력은 보통 `<tag>-<numCommits>-g<hash>` 형태다. 태그 이름, 태그 이후의 커밋 수, 축약 커밋 해시를 나타낸다. 옵션과 저장소 상태에 따라 출력은 달라질 수 있다.

## 실습 전용 명령어

`git fakeTeamwork`는 Learn Git Branching에서 원격 저장소에 가상의 커밋을 추가해 동료의 작업을 시뮬레이션하는 연습용 명령어다. 실제 Git 명령어는 아니다.

## 실습 화면

![Learn Git Branching의 원격 저장소 단계 완료 화면](/images/notes/learning-git/completion.png)

## 참고 자료

- [Learn Git Branching](https://learngitbranching.js.org/?locale=ko)
- [Git 공식 문서: commit](https://git-scm.com/docs/git-commit)
- [Git 공식 문서: branch](https://git-scm.com/docs/git-branch)
- [Git 공식 문서: rebase](https://git-scm.com/docs/git-rebase)
- [Git 공식 문서: reset](https://git-scm.com/docs/git-reset)
- [Git 공식 문서: revert](https://git-scm.com/docs/git-revert)
- [Git 공식 문서: describe](https://git-scm.com/docs/git-describe)
