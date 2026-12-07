---
title: "[Pwn.College] Stack"
slug: "pwn-stack"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Assembly, Stack, Linux, x86]
visibility: public
draft: false
publishedDate: 2026-03-13
---

## 프로그램 시작 시의 스택

![프로그램 시작 시 스택 포인터와 명령행 인자 개수를 보여주는 실습 화면](/images/pwn-computing-101/stack-example.png)

```sh
/tmp/your-program hello world
```

실습 화면은 Linux x86-64 프로그램이 `_start`에서 실행을 시작하는 시점의 예시다. 이때 `rsp`가 가리키는 스택 맨 위에는 명령행 인자의 개수 `argc`가 놓인다. 프로그램 이름도 인자에 포함되므로 이 예시의 `argc`는 `3`이다.

`push`처럼 스택 포인터를 변경하는 명령이 실행되면 `rsp`가 계속 `argc`를 가리킨다고 볼 수 없다. 함수가 호출된 뒤에는 반환 주소나 함수가 사용하는 데이터가 스택에 추가될 수 있다.

## Stack Layout

다음은 32비트 i386에서 설명한 스택 배치 예시다. 환경과 호출 방식에 따라 실제 배치는 달라질 수 있다. 위 실습의 `rsp`는 64비트 레지스터이므로 이 표와 같은 32비트 배치라고 가정하지 않는다.

```text
낮은 주소
...
main의 지역 변수와 저장된 레지스터
main의 반환 주소와 인자
시작 코드에서 사용한 스택
argc
argv 포인터들
argv를 끝내는 NULL
환경 변수 포인터들
envp를 끝내는 NULL
ELF 보조 벡터
인자 문자열, 환경 변수 문자열, 프로그램 이름 등
높은 주소
```

x86에서 스택은 일반적으로 높은 주소에서 낮은 주소 방향으로 확장된다. i386에서는 포인터가 보통 4바이트이고, x86-64에서는 일반적으로 8바이트다. 모든 스택 데이터가 반드시 같은 크기인 것은 아니다.

## argc, argv, envp

- `argc`는 명령행 인자의 개수다.
- `argv`는 각 인자 문자열을 가리키는 포인터들의 배열이다.
- `envp`는 환경 변수 문자열을 가리키는 포인터들의 배열이다.

## 참고 자료

- [Linux stack layout 설명](https://aeb.win.tue.nl/linux/hh/stack-layout.html)
- [x86-64 System V ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)
