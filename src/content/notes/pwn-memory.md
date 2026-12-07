---
title: "[Pwn.College] Memory"
slug: "pwn-memory"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Assembly, Memory, x86-64]
visibility: public
draft: false
publishedDate: 2026-03-13
---

## 스택과 메모리

x86-64에서 `rsp`는 스택의 맨 위를 가리킨다. 일반적인 `push`는 스택 포인터를 낮은 주소 쪽으로 옮기며 값을 저장하고, `pop`은 값을 꺼내면서 스택 포인터를 높은 주소 쪽으로 옮긴다. 이동 크기는 명령의 피연산자 크기에 따라 달라진다.

x86은 여러 바이트로 된 값을 리틀엔디안 방식으로 저장한다. 낮은 주소에 낮은 자리의 바이트가 놓인다.

## 메모리 값 읽기

```asm
mov rax, 0x12345
mov rbx, [rax]
```

`[rax]`는 `rax`에 저장된 주소의 메모리를 참조한다. 위 예시는 해당 위치에 접근할 수 있다고 가정한다.

레지스터와 배율을 이용해 주소를 계산할 수도 있다.

```asm
mov rax, 0
mov rbx, [rsp+rax*8]
inc rax
mov rcx, [rsp+rax*8]
```

첫 번째 읽기는 `[rsp]`, 두 번째 읽기는 `[rsp+8]`의 값을 가져온다.

## 주소 계산과 LEA

아래의 `mov rbx, [rsp+rax*8]`는 계산된 주소의 **메모리 값**을 읽는다. `lea`는 메모리를 읽지 않고 계산된 **주소 값**을 레지스터에 넣는다.

```asm
mov rbx, [rsp+rax*8]  # 계산한 위치의 값
lea rbx, [rsp+rax*8]  # 계산한 주소
```

일반적인 x86 주소 계산 형식은 다음과 같다.

```text
Base + (Index × Scale) + Displacement
```

`Base`와 `Index`는 레지스터, `Displacement`는 상수이며 `Scale`은 `1`, `2`, `4`, `8` 중 하나다. 실제 사용 가능한 조합은 명령과 실행 모드에 따라 달라진다.

## 참고 자료

- [GNU 어셈블러: 메모리 참조](https://sourceware.org/binutils/docs/as/i386_002dMemory.html)
- [Intel 아키텍처 개발자 매뉴얼](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
