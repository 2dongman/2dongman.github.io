---
title: "[Pwn.College] objdump, strace, GDB"
slug: "objdump-strace-gdb"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Linux, objdump, strace, GDB]
visibility: public
draft: false
publishedDate: 2026-03-13
---

## objdump

`objdump`는 오브젝트 파일의 헤더, 섹션과 명령어 등을 살펴볼 때 사용한다.

| 옵션 | 설명 |
| --- | --- |
| `-d` | 코드가 들어 있을 것으로 예상되는 섹션을 역어셈블한다. |
| `-D` | 내용이 있는 모든 섹션을 역어셈블한다. 데이터도 명령어처럼 해석될 수 있다. |
| `-M 옵션` | 아키텍처별 역어셈블 옵션을 지정한다. 예를 들어 x86에서 `-M intel`을 사용할 수 있다. `reg-names-std`는 ARM의 레지스터 표기 옵션이다. |
| `-S` | 가능한 경우 소스 코드와 역어셈블 결과를 함께 보여준다. 디버그 정보와 소스 파일이 필요할 수 있다. |
| `-x` | 파일의 헤더 정보를 출력한다. |
| `-j 섹션` | 지정한 섹션으로 출력을 제한한다. |
| `-s` | 선택한 섹션의 전체 내용을 출력한다. |

## strace

`strace`는 프로그램이 호출하는 시스템 콜과 전달받는 신호를 추적한다.

```sh
strace [옵션] 프로그램
```

| 옵션 | 설명 |
| --- | --- |
| `-p PID` | 실행 중인 프로세스에 연결해 추적한다. |
| `-o 파일명` | 추적 결과를 파일에 저장한다. |
| `-c` | 시스템 콜 통계를 출력한다. |
| `-e 표현식` | 추적할 시스템 콜 등을 지정한다. |

## GDB

### 실행 및 종료

| 명령어 | 설명 |
| --- | --- |
| `gdb 파일` | GDB에서 실행 파일을 불러온다. |
| `run` (`r`) | 프로그램을 실행한다. 중단점이나 오류 등을 만나면 멈출 수 있다. |
| `start` | `main`에 임시 중단점을 설정하고 실행한다. |
| `starti` | 실행을 시작해 첫 명령어에서 멈춘다. |
| `quit` (`q`) | GDB를 종료한다. |

### 중단점과 흐름 제어

| 명령어 | 설명 |
| --- | --- |
| `break main` (`b main`) | 함수에 중단점을 설정한다. |
| `break *주소` | 지정한 주소에 중단점을 설정한다. |
| `info breakpoints` (`info b`) | 중단점 목록을 확인한다. |
| `delete 번호` | 지정한 중단점을 삭제한다. |
| `stepi` (`si`) | 한 명령어를 실행한다. |
| `step` (`s`) | 소스 단위로 실행하며 함수 안으로 들어갈 수 있다. |
| `next` (`n`) | 소스 단위로 실행하며 함수 호출 내부로 들어가지 않는다. |
| `continue` (`c`) | 실행을 계속한다. |
| `jump *주소` | 지정한 위치에서 실행을 재개한다. 건너뛴 코드가 만든 상태는 자동으로 준비되지 않는다. |

### 상태와 메모리 확인

| 명령어 | 설명 |
| --- | --- |
| `info registers` | 레지스터 값을 확인한다. |
| `x/개수형식단위 주소` | 지정한 주소의 메모리를 살펴본다. |
| `disassemble` (`disas`) | 명령어를 역어셈블해 보여준다. |
| `info proc` | 지원되는 환경에서 프로세스 정보를 확인한다. |
| `info proc status` | 지원되는 환경에서 프로세스 상태를 확인한다. |

`x`의 출력 형식에는 `t`(2진수), `o`(8진수), `d`(10진수), `u`(부호 없는 10진수), `x`(16진수), `c`(문자), `f`(부동소수점), `a`(주소), `i`(명령어)가 있다. 단위는 `b`(1바이트), `h`(2바이트), `w`(4바이트), `g`(8바이트)다.

```text
x/8bx $rsp
```

위 명령은 `$rsp`가 가리키는 위치부터 8바이트를 각각 16진수로 표시한다.

## 참고 자료

- [GNU objdump](https://sourceware.org/binutils/docs/binutils/objdump.html)
- [strace 문서](https://man7.org/linux/man-pages/man1/strace.1.html)
- [GDB 문서](https://sourceware.org/gdb/current/onlinedocs/gdb.html/)
