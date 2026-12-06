---
title: "[Pwn.College] Building Web Server ( 1 )"
slug: "building-web-server-1"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Linux, Assembly, Web Server, System Call]
visibility: public
draft: false
publishedDate: 2026-03-16
---

## 개요

Linux x86-64 어셈블리로 소켓을 생성하고 요청을 처리하는 서버 실습이다. `socket`, `bind`, `listen`, `accept`로 연결을 받고, `fork`로 자식 프로세스를 만들어 GET과 POST를 처리한다.

## 처리 흐름

1. 소켓을 생성하고 IPv4 주소와 포트를 연결한 뒤 연결을 기다린다.
2. 연결을 수락한 다음 부모는 다음 연결을 기다리고 자식은 요청을 처리한다.
3. 자식은 요청에서 경로를 찾고, GET은 파일을 읽고 POST는 본문을 파일에 쓴다.
4. 응답 전송과 자식 프로세스 종료를 처리한다.

## 실습 코드

아래 코드는 실습 당시의 코드를 그대로 유지한 것이다. 실행 환경과 오류 처리를 확인하는 학습용 예제다.

```asm
.intel_syntax noprefix
.global _start

_start:

# 1. socket(AF_INET, SOCK_STREAM, 0)
# rdi : domain (AF_INET = 2, IPv4)
# rsi : type (SOCK_STREAM = 1, TCP)
# rdx : protocol (0 = IP)
mov rax, 41
mov rdi, 2
mov rsi, 1
mov rdx, 0
syscall

# 서버 소켓 FD를 r8에 보관 (server socket FD in r8)
mov r8, rax

# 2. bind(sockfd, struct sockaddr_in, addrlen)
# 주소 구조체 생성 (make struct)
# padding, addr(0.0.0.0), port(80), family(IPv4)
sub rsp, 16
mov qword ptr [rsp+8], 0
mov dword ptr [rsp+4], 0
mov word ptr [rsp+2], 0x5000
mov word ptr [rsp], 2

mov rax, 49
mov rdi, r8
mov rsi, rsp
mov rdx, 16
syscall
add rsp, 16

# 3. listen(sockfd, backlog)
# backlog : 대기열 설정
mov rax, 50
mov rdi, r8
mov rsi, 0
syscall

accept_loop: 

# 4. accept(sockfd, client_addr, addr_len)
mov rax, 43
mov rdi, r8
mov rsi, 0
mov rdx, 0
syscall

# 클라이언트 소켓 FD를 r9에 보관 (client socket FD in r9)
mov r9, rax

# 5. fork() : 프로세스 복제 (Duplicate the process)
mov rax, 57
syscall

# rax == 0 이면 자식 프로세스로 이동
cmp rax, 0
je child_process

parent_process:
# 부모 프로세스는 클라이언트 소켓이 필요 없으므로 닫음
mov rax, 3
mov rdi, r9
syscall

# 다시 accept_loop로 돌아가서 다음 손님 대기
jmp accept_loop

child_process:
# 자식 프로세스는 서버 리스닝 소켓이 필요 없으므로 닫음
mov rax, 3
mov rdi, r8
syscall

# --- HTTP 요청처리 ---

# 클라이언트 요청 읽기 (Read client request)
sub rsp, 2048
mov rdi, r9
mov rsi, rsp
mov rdx, 2048
mov rax, 0 
syscall

# 읽은 총 바이트 수 저장 (total bytes read)
mov r12, rax
mov rsi, rsp

# 파싱 1: 첫 번째 공백 찾기 (POST 뒤의 공백)
find1:
cmp byte ptr [rsi], 0x20
je find2
inc rsi
jmp find1

# 파싱 2: 파일 경로 시작 지점 저장
find2:
inc rsi
mov r10, rsi

# 파싱 3: 두 번째 공백 찾기 (파일명 뒤의 공백)
find3:
cmp byte ptr [rsi], 0x20
je find4
inc rsi
jmp find3

# 파싱 4: 파일명 끝에 NULL 삽입 및 헤더 끝 찾기 준비
find4:
mov byte ptr [rsi], 0
inc rsi

# read 이후 rsi(버퍼 시작점)에서 첫 글자 비교
cmp byte ptr [rsp], 'G'  # GET 인지 확인
je handle_get            

cmp byte ptr [rsp], 'P'  # POST 인지 확인
je handle_post           

handle_get:
# 1. 파일 열기 (O_RDONLY = 0)
mov rax, 2               
mov rdi, r10             # 파싱해둔 파일 경로
mov rsi, 0               
syscall
mov r13, rax             # 파일 FD 저장

# 2. 파일 내용 읽기 (read)
mov rax, 0               # sys_read
mov rdi, r13
mov rsi, rsp             # 버퍼 주소 (기존 rsp 재사용)
mov rdx, 1024            # 읽을 크기
syscall

mov r14, rax             # r14 = 실제 읽은 파일 내용 크기
cmp r14, 0
jle exit_child

# 3. 파일 닫기
mov rax, 3
mov rdi, r13
syscall

# 4. HTTP 200 OK 응답 전송 (헤더)
call send_200

# 5. 파일 내용 전송 (Body)
mov rax, 1               # sys_write
mov rdi, r9              # 클라이언트 소켓
mov rsi, rsp             # 파일 내용이 담긴 버퍼
mov rdx, r14             # 읽은 만큼 전송
syscall

jmp exit_child

handle_post:
# 파싱 5: \r\n\r\n (Little Endian: 0x0a0d0a0d) 찾기
find5:
cmp dword ptr [rsi], 0x0a0d0a0d
je find6
inc rsi
jmp find5

# 파싱 6: 바디 시작 지점(r15) 설정 (\r\n\r\n 4바이트 건너뜀)
find6:
add rsi, 4
mov r15, rsi

# 바디 길이 계산 
mov rcx, r15
sub rcx, rsp
mov r14, r12
sub r14, rcx

# 6. open(pathname, flags, mode)
# rsi : (O_WRONLY | O_CREAT) = 65
# rdx : Mode (0777)
mov rax, 2
mov rdi, r10
mov rsi, 65
mov rdx, 0777
syscall
mov r13, rax

# 8. 파일에 바디 쓰기 (Write body to file)
mov rax, 1
mov rdi, r13
mov rsi, r15
mov rdx, r14
syscall

# 파일 닫기
mov rax, 3
mov rdi, r13
syscall

send_200:
# 9. HTTP 200 OK 응답 전송
mov rax, 0x0a0d0a
push rax

mov rax, 0x0d4b4f2030303220
push rax

mov rax, 0x302e312f50545448
push rax

mov rax, 1
mov rdi, r9
mov rsi, rsp
mov rdx, 19
syscall

#
# ret 하려면 꼭 정리해야함 진짜진짜 꼭
#
add rsp, 24
ret

exit_child:
# 클라이언트 소켓 닫기
mov rax, 3
mov rdi, r9
syscall

# 자식 프로세스 종료
mov rax, 60
xor rdi, rdi
syscall
```

## 확인할 부분

- GET 경로는 `call send_200`으로 응답 함수를 호출한다. POST 경로는 `send_200`으로 바로 이어지므로, 해당 함수의 `ret`이 유효한 반환 주소를 사용하는지 확인이 필요하다.
- `read`의 반환값 및 요청 경계를 검증하지 않고 공백과 헤더 끝을 찾으므로, 짧거나 분할된 요청에서 범위를 벗어날 수 있다.
- 파일 경로와 쓰기 권한, 시스템 콜 실패, 자식 프로세스 회수 등은 사용 환경에 맞춘 추가 처리가 필요하다.

### POST 응답 반환 흐름 수정안

POST에서 파일을 닫은 뒤 `send_200`으로 바로 이어지면 `call`이 반환 주소를 스택에 저장하지 않는다. 그 상태에서 함수 끝의 `ret`은 유효한 반환 주소가 아닌 값을 사용할 수 있다. 파일을 닫은 뒤 응답 함수를 호출하고 자식 종료 지점으로 이동하도록 다음 두 명령을 추가할 수 있다.

```asm
# POST: 파일 닫기
mov rax, 3
mov rdi, r13
syscall

call send_200
jmp exit_child

send_200:
    # 기존 응답 전송 코드
```

위 수정안은 반환 흐름만 다룬다. 요청 검증, 파일 경로 처리, 시스템 콜 오류 등은 별도로 보완해야 한다.

## 관련 글과 참고 자료

- [Building Web Server ( 2 )](/notes/building-web-server-2/)
- [Linux 시스템 콜 호출 규약](https://man7.org/linux/man-pages/man2/syscall.2.html)
- [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html)
