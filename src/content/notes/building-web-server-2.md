---
title: "[Pwn.College] Building Web Server ( 2 )"
slug: "building-web-server-2"
category: "pwn.college"
subcategory: "Computing 101"
tags: [Linux, Socket, System Call, Networking]
visibility: public
draft: false
publishedDate: 2026-03-17
---

## 서버 처리 순서

소켓을 생성하고 주소를 연결한 뒤 접속을 기다린다. 접속이 수락되면 데이터를 주고받고 소켓을 닫는다.

```c
int sockfd = socket(...);
bind(sockfd, ...);
listen(sockfd, ...);
int connfd = accept(sockfd, ...);
// read()와 write()로 데이터 송수신
close(connfd);
close(sockfd);
```

아래 시스템 콜 번호와 레지스터 설명은 **Linux x86-64**를 기준으로 한다. C 라이브러리 함수를 사용할 때와 시스템 콜을 직접 호출할 때의 오류 반환 방식은 다르다.

## socket

```c
#include <sys/socket.h>
int socket(int domain, int type, int protocol);
```

시스템 콜 번호는 `41`이다. 성공하면 소켓을 가리키는 파일 디스크립터를 반환한다.

### domain

통신에 사용할 주소 체계를 지정한다. 정의 위치는 시스템에 따라 다를 수 있으며 보통 `<sys/socket.h>`를 포함한다.

| 값 | 용도 |
| --- | --- |
| `AF_INET` / `PF_INET` | IPv4 |
| `AF_INET6` / `PF_INET6` | IPv6 |
| `AF_LOCAL` / `PF_LOCAL` | 로컬 UNIX 소켓 |
| `PF_PACKET` | 저수준 패킷 인터페이스 |
| `PF_IPX` | IPX 프로토콜 |

### type

| 값 | 설명 |
| --- | --- |
| `SOCK_STREAM` | 연결 지향 바이트 스트림. 인터넷 소켓에서는 주로 TCP와 함께 사용한다. |
| `SOCK_DGRAM` | 데이터그램 소켓. 인터넷 소켓에서는 주로 UDP와 함께 사용한다. |
| `SOCK_RAW` | 저수준 프로토콜 접근을 위한 원시 소켓. Linux에서 생성 시 적절한 권한이 필요하다. |

### protocol

사용할 프로토콜을 지정한다. 예를 들어 `IPPROTO_TCP`, `IPPROTO_UDP`를 사용할 수 있다. `0`을 지정하면 해당 주소 체계와 소켓 타입에 맞는 기본 프로토콜을 선택한다.

## bind

```c
int bind(int sockfd, const struct sockaddr *addr, socklen_t addrlen);
```

시스템 콜 번호는 `49`다. 소켓에 주소를 연결하며 IPv4에서는 보통 `sockaddr_in`에 주소와 포트를 지정한다. `sockfd`는 소켓의 파일 디스크립터이고 `addrlen`은 주소 구조체의 크기다. 로컬 소켓에서는 `sockaddr_un`을 사용한다.

원문에서 비교한 주소 구조체는 다음과 같다. 실제 필드의 타입과 정의는 사용하는 시스템의 헤더를 기준으로 확인해야 한다.

| 구조체 | 용도와 주요 필드 |
| --- | --- |
| `sockaddr` | 범용 소켓 주소 형식. `sa_family`와 `sa_data`를 포함한다. |
| `sockaddr_in` | IPv4 주소 형식. 주소 체계 `sin_family`, 포트 `sin_port`, IP 주소 `sin_addr`를 사용한다. |
| `sockaddr_un` | UNIX 도메인 소켓 주소 형식. 주소 체계 `sun_family`와 경로 `sun_path`를 사용한다. |

IPv4의 포트와 주소는 네트워크 바이트 순서를 사용하므로 값을 넣을 때 변환이 필요할 수 있다.

## listen

```c
int listen(int sockfd, int backlog);
```

시스템 콜 번호는 `50`이다. 소켓을 연결 수락 대기 상태로 만들며 `backlog`는 대기 중인 연결 큐의 길이에 영향을 준다. 큐가 가득 찼을 때의 동작은 운영체제와 프로토콜에 따라 달라진다.

## accept

```c
int accept(int sockfd, struct sockaddr *addr, socklen_t *addrlen);
```

시스템 콜 번호는 `43`이다. 성공하면 연결된 클라이언트와 통신할 새 파일 디스크립터를 반환한다. `addr`과 `addrlen`은 상대 주소를 받을 때 사용하며 `addrlen`에는 크기 값이 저장된 주소를 전달한다. 호출 전에는 버퍼 크기로 초기화하고, 호출 후에는 실제 주소의 크기를 확인할 수 있다.

## fork

```c
pid_t fork(void);
```

시스템 콜 번호는 `57`이다. 성공하면 자식 프로세스에는 `0`, 부모 프로세스에는 자식의 PID가 반환된다. 실패하면 C 함수는 `-1`을 반환한다.

```asm
mov rax, 57
syscall
cmp rax, 0
jl error_handler
je child_process
ja parent_process
```

## open

```c
int open(const char *pathname, int flags, ... /* mode_t mode */);
```

시스템 콜 번호는 `2`다. `O_RDONLY`, `O_WRONLY`, `O_RDWR`로 접근 방식을 선택하고 `O_CREAT`, `O_TRUNC` 등의 플래그를 조합할 수 있다. 예를 들어 `O_WRONLY | O_CREAT`는 쓰기용으로 열고 파일이 없으면 생성한다. `O_TRUNC`는 조건에 맞는 기존 파일을 열 때 길이를 0으로 줄인다.

원문에서 사용한 Linux x86-64 환경의 플래그 값은 다음과 같다. 숫자 값은 플랫폼에 따라 다를 수 있으므로 C 코드에서는 상수 이름을 사용하는 것이 좋다.

| 플래그 | 예시 값 | 의미 |
| --- | --- | --- |
| `O_RDONLY` | `0` | 읽기 전용 |
| `O_WRONLY` | `1` | 쓰기 전용 |
| `O_RDWR` | `2` | 읽기와 쓰기 |
| `O_CREAT` | `64` | 파일이 없으면 생성 |
| `O_TRUNC` | `512` | 기존 파일 길이를 0으로 줄임 |

이 환경에서 `O_WRONLY | O_CREAT`는 비트 OR 결과가 `65`다.

파일을 생성할 때 지정하는 모드는 소유자·그룹·기타 사용자 권한을 나타낸다. 읽기·쓰기·실행은 각각 `4`, `2`, `1`이며, `0755`처럼 앞의 `0`은 C에서 8진수 표기임을 나타낸다. 실제 생성 권한에는 `umask`도 영향을 준다.

## 관련 글과 참고 자료

- [Building Web Server ( 1 )](https://2dongman.tistory.com/30)
- [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html), [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html), [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)
- [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html), [open(2)](https://man7.org/linux/man-pages/man2/open.2.html)
