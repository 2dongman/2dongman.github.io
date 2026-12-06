---
title: "[Pwn.College] Debugging"
slug: "pwn-debugging"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Linux, GDB, Debugging]
visibility: public
draft: false
publishedDate: 2026-03-17
---

## 파일 확인

`file` 명령으로 파일의 종류를 살펴볼 수 있다. 텍스트나 스크립트는 내용을 읽어볼 수 있고, 컴파일된 실행 파일은 GDB로 분석할 수 있다. 파일 종류만으로 어떤 도구를 사용할지 결정되는 것은 아니다.

```sh
file 파일명
```

## GDB 스크립트

GDB 명령을 파일에 저장하면 반복 작업에 사용할 수 있다. 관례적으로 `.gdb` 확장자를 붙이기도 한다.

```sh
gdb 실행파일 -x 스크립트파일
gdb 실행파일 -ex 'set $rax = 0x1000'
```

`-x`와 `-ex`는 GDB를 시작할 때 사용하는 옵션이다. GDB 안에서는 `source 스크립트파일`로 스크립트를 실행할 수 있다.

### 중단점 명령

`commands`와 `end` 사이에 명령을 적으면 지정된 중단점에 도달할 때 실행된다. 번호를 생략하면 가장 최근에 설정한 중단점에 적용된다. 아래 주소와 레지스터, 메모리 위치는 특정 실습 환경의 예시다.

```text
start
break *main+690
set $i = 1
commands
    silent
    set $rip = *main+695
    set *(unsigned long long*)($rbp-0x10) = *(unsigned long long*)($rbp-0x18)
    printf "[loop %d] random num: %p\n", $i, *(unsigned long long*)($rbp-0x10)
    set $i = $i + 1
    continue
end
continue
```

`silent`는 중단점에 도달할 때 나오는 기본 메시지를 감춘다. `continue`로 실행을 재개하면 그 뒤의 명령은 실행되지 않는다. 위의 `$rip` 설정은 표현식의 의미와 해당 실행 파일의 명령어 경계를 확인한 후 사용해야 한다.

중단점마다 서로 다른 명령을 설정하거나, 번호를 지정해 같은 명령을 여러 중단점에 적용할 수 있다.

```text
break point1
commands
end
break point2
commands
end

# 중단점 1과 2에 적용
commands 1 2
end
```

### 이동할 명령어 확인

아래 명령으로 `main`을 역어셈블하고 목표 주소 주변을 확인할 수 있다.

```text
disassemble /r main
p/x (unsigned long)&main + 695
x/5i (unsigned long)&main + 695
```

첫 번째 결과에서 `main`의 시작 주소와 각 명령어의 주소를 비교해 목표 주소가 실제 명령어의 시작점인지 확인한다. `x/5i`는 지정된 주소부터 해석을 시도하므로, 이 출력만으로 그 주소가 올바른 경계라고 판단하면 안 된다. `695`는 10진수 오프셋이며 실행 파일이 달라지면 같은 위치를 가리키지 않을 수 있다.

별도의 Linux x86-64 예제에서 `set $rip = *main+695`는 함수 시작 주소에 695를 더한 값으로 설정됐다. 이 확인은 주소 계산에 관한 것이며, 특정 실습 프로그램에서 그 위치가 원하는 명령어인지 검증한 결과는 아니다. `$rip`을 바꾸는 것만으로 건너뛴 코드의 상태가 준비되지는 않는다.

## 메모리와 편의 변수

`set`으로 메모리에 있는 값을 바꿀 수 있다. 자료형과 접근할 위치를 정확히 확인해야 한다. `$i`처럼 GDB에서 사용하는 편의 변수도 만들 수 있다.

```text
set *(unsigned long long*)($rbp-0x10) = 값
set {unsigned long long}($rbp-0x10) = 값
set $i = 1
```

## 함수와 시스템 콜 찾기

`break read`로 이름이 일치하는 함수에 중단점을 설정할 수 있다. `catch syscall read`는 해당 시스템 콜을 기준으로 멈춘다. 심볼과 중단점의 위치는 실행 파일 및 환경에 따라 달라진다.

`call`로 디버깅 중인 프로그램의 함수를 호출하거나, `jump`로 다른 위치에서 실행을 재개할 수 있다. 함수 호출은 프로그램의 상태를 바꾸거나 오류를 일으킬 수 있다. 반환값을 표시하지 않으려고 `void`로 처리하더라도 실제 함수의 동작이 안전해지는 것은 아니다. `jump`도 건너뛴 코드가 설정할 레지스터나 스택 상태를 자동으로 복구하지 않는다.

## 참고 자료

- [GDB 중단점 명령 목록](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Break-Commands.html)
- [GDB에서 프로그램 함수 호출](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Calling.html)
- [GDB 편의 변수](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Convenience-Vars.html)
- [GDB에서 다른 주소로 실행 이동](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Jumping.html)
