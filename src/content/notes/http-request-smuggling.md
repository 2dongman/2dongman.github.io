---
title: "[보안] HTTP Request Smuggling 취약점"
slug: "http-request-smuggling"
category: "보안"
subcategory: "웹 보안"
tags: [HTTP, Request Smuggling, Web Security]
visibility: public
draft: false
publishedDate: 2026-04-29
---

## 개요

HTTP Request Smuggling은 프런트엔드와 백엔드가 HTTP 요청의 경계를 다르게 해석할 때 발생할 수 있는 취약점이다. 예를 들어 두 서버가 `Content-Length`와 `Transfer-Encoding`을 다르게 처리하면 한쪽에서 하나의 요청으로 본 데이터의 일부를 다른 쪽에서 다음 요청으로 해석할 수 있다.

프록시와 백엔드 사이의 연결이 여러 요청에 재사용되는 환경에서는 이러한 불일치가 다른 사용자의 요청 처리에도 영향을 줄 수 있다. HTTP/1.1에서 나타나는 문제지만 HTTP/2를 사용하는 환경에서도 백엔드 연결과 변환 방식에 따라 위험이 생길 수 있다.

## 요청 처리 흐름

정상적인 경우 프런트엔드가 사용자의 요청을 백엔드로 전달하고, 백엔드의 응답을 다시 사용자에게 돌려준다. 요청 경계가 불일치하면 백엔드에 남은 데이터가 뒤따르는 요청과 결합될 수 있다. 영향은 서버 구성에 따라 달라지며 요청 변조나 다른 사용자의 데이터 노출로 이어질 수 있다.

### 정상적인 요청 처리

![사용자들의 요청이 프런트엔드를 거쳐 백엔드로 구분되어 전달되는 흐름](/images/http-request-smuggling/request-normal.png)

각 사용자의 요청은 프런트엔드를 거쳐 백엔드에서 서로 구분된 요청으로 처리된다.

### 요청 경계가 어긋난 경우

![삽입된 요청 일부가 뒤따르는 사용자의 요청과 결합되는 흐름](/images/http-request-smuggling/request-smuggled.png)

서버 간 요청의 끝을 판단하는 기준이 다르면, 앞선 요청에서 남은 데이터가 뒤따르는 사용자의 요청 앞에 붙을 수 있다.

## 취약점 유형

아래 예시는 이해를 돕기 위한 가상의 **본문 바이트**다. 이어지는 실습 화면에서 관찰한 요청을 재현한 것은 아니다. 두 서버 사이에서 바이트가 변형되지 않고 전달되며, 각 서버가 표에 적힌 기준대로 해석한다고 가정한다. `\r\n`은 CR과 LF 두 바이트를 나타낸다. 실제 프록시는 요청을 거부하거나 재작성할 수 있다.

| 유형 | 프런트엔드의 해석 기준 | 백엔드의 해석 기준 |
| --- | --- | --- |
| CL.TE | `Content-Length` | `Transfer-Encoding` |
| TE.CL | `Transfer-Encoding` | `Content-Length` |
| TE.TE | `Transfer-Encoding` 처리 | 표현이나 중복에 따른 다른 `Transfer-Encoding` 처리 |

### CL.TE

프런트엔드가 `Content-Length`로 본문 길이를 판단하고 백엔드가 청크 인코딩을 기준으로 판단하면, 두 서버가 요청의 끝을 서로 다르게 볼 수 있다. 청크 종료 뒤의 데이터가 백엔드에서 다음 요청으로 해석되는 상황이 한 예다.

예를 들어 프런트엔드는 `Content-Length: 8`을, 백엔드는 `Transfer-Encoding: chunked`를 따른다고 가정한다.

```text
본문 바이트: 0\r\n\r\nABC
```

- 프런트엔드는 `Content-Length`에 따라 `0\r\n\r\nABC` 전체 8바이트를 첫 요청의 본문으로 본다.
- 백엔드는 `0\r\n\r\n`에서 청크 본문이 끝났다고 본다. 남은 `ABC` 3바이트는 다음 요청의 시작 부분으로 해석될 수 있다.

`ABC`는 경계 차이를 나타내기 위한 표시일 뿐, 그 자체로 유효한 HTTP 요청은 아니다.

#### 실습 화면

![CL.TE로 기록한 첫 요청과 200 응답](/images/http-request-smuggling/cl-te-request.png)

CL.TE 실습으로 기록한 첫 화면에는 `Content-Length: 6`, `Transfer-Encoding: chunked`가 있는 요청과 `200 OK` 응답이 보인다.

![CL.TE로 기록한 이후 요청과 403 응답](/images/http-request-smuggling/cl-te-followup.png)

이어진 요청 화면에는 `403 Forbidden`과 `Unrecognized method GPOST` 메시지가 표시된다. 이는 해당 실습에서 관찰된 응답이다. 다만 이 화면만으로 각 서버가 어떤 헤더를 기준으로 요청을 나눴는지 확정할 수 없으므로, 서버 설정과 실제 전달된 요청을 확인하기 전까지 유형을 단정하지 않는다.

### TE.CL

프런트엔드가 청크 인코딩으로 요청을 처리하고 백엔드가 `Content-Length`로 길이를 판단하는 경우다. 남은 데이터가 다음 요청에 붙으면 아래 실습 화면의 `GPOST`처럼 잘못된 메서드가 만들어질 수 있다. 그런 응답만으로 원인이나 악용 성공을 단정할 수는 없다.

이번에는 프런트엔드가 청크 인코딩을, 백엔드가 `Content-Length: 3`을 따른다고 가정한다.

```text
본문 바이트: 3\r\nabc\r\n0\r\n\r\n
```

- 프런트엔드는 크기 `3`인 청크 `abc`와 종료 청크를 포함한 전체 13바이트를 본문으로 본다.
- 백엔드는 `Content-Length`에 따라 처음 3바이트인 `3\r\n`을 본문으로 본다. 남은 `abc\r\n0\r\n\r\n` 10바이트는 다음 요청의 일부로 처리될 수 있다.

남은 바이트가 실제로 어떤 응답을 일으키는지는 별도 문제다. 위 예시에서는 프록시가 청크를 그대로 전달한다는 가정만 살펴본다.

#### 실습 화면

![TE.CL로 기록한 첫 요청과 200 응답](/images/http-request-smuggling/te-cl-request.png)

TE.CL 실습으로 기록한 첫 화면에는 `Content-Length: 4`, `Transfer-Encoding: chunked`, 청크 크기 `56`과 `200 OK` 응답이 보인다. 청크 크기 `56`은 16진수이므로 10진수로는 **86바이트**다.

![TE.CL로 기록한 이후 요청과 403 응답](/images/http-request-smuggling/te-cl-followup.png)

이어진 요청에 대한 화면에는 `403 Forbidden`과 `Unrecognized method GPOST`가 나타난다. 서버 간 경계 해석 차이로 다음 요청의 메서드가 달라졌을 가능성을 살펴볼 수 있지만, 화면에 나타난 응답만으로 내부 처리 과정이나 유형을 확정하지 않는다.

### TE.TE

두 서버가 `Transfer-Encoding` 헤더의 표현이나 중복을 다르게 받아들이는 경우다. 어떤 헤더를 인식하는지와 실제 요청 처리는 각 서버의 구현 및 설정에 따라 달라진다.

예를 들어 한 서버는 변형된 헤더를 무효로 보지만 다른 서버는 이를 `Transfer-Encoding`으로 받아들인다면, 결과적으로 두 서버가 서로 다른 본문 길이 기준을 사용할 수 있다. 중복 헤더가 있다는 사실만으로 반드시 취약하다는 뜻은 아니다.

#### 실습 화면

![TE.TE로 기록한 첫 요청과 200 응답](/images/http-request-smuggling/te-te-request.png)

TE.TE 실습으로 기록한 요청 화면에는 `Transfer-Encoding: chunked`와 `Transfer-Encoding: foobar`, `Content-Length: 4`가 함께 보이며 응답은 `200 OK`다. 청크 크기 `5c`는 16진수로, 10진수 **92바이트**다.

![TE.TE로 기록한 이후 요청과 403 응답](/images/http-request-smuggling/te-te-followup.png)

이어진 화면에는 `403 Forbidden`과 `Unrecognized method GPOST`가 보인다. 중복 헤더와 `Content-Length`가 함께 있는 사례이므로, 정확히 어떤 해석 차이가 발생했는지는 서버 설정과 실제 전달된 요청을 확인해야 한다.

## 탐지와 대응

다음 실습은 요청 처리 오류와 응답 지연을 이용해 서버 간 해석 차이를 살펴본 사례다.

### CL.TE 시간 지연

프런트엔드가 본문을 전달했지만 백엔드의 청크 처리가 추가 데이터를 기다리면 응답이 늦어질 수 있다.

![CL.TE 탐지 요청과 500 타임아웃 응답](/images/http-request-smuggling/detect-cl-te.png)

화면에는 `500 Internal Server Error`와 통신 시간 초과 메시지가 보인다. 응답 화면만으로 실제 대기 시간이나 서버 내부 원인을 확정할 수는 없다.

### TE.CL 비정상 응답

두 서버가 요청 길이를 다르게 처리할 경우 요청이 올바르지 않다고 판단될 수 있다.

![TE.CL 탐지 요청과 400 잘못된 요청 응답](/images/http-request-smuggling/detect-te-cl-error.png)

화면에는 `400 Bad Request`와 `Invalid request` 메시지가 보인다. 이 응답만으로 서버 간 요청 경계가 어긋났다고 확정할 수는 없다.

### TE.CL 시간 지연

백엔드가 `Content-Length`에 지정된 만큼의 데이터를 기다리지만 추가 데이터가 도착하지 않으면 시간 초과가 발생할 수 있다.

![TE.CL 탐지 요청과 500 타임아웃 응답](/images/http-request-smuggling/detect-te-cl-timeout.png)

화면에는 `500 Internal Server Error`와 통신 시간 초과 메시지가 보인다. 실제 지연 시간과 원인은 별도로 확인해야 한다.

응답 지연이나 오류는 다른 원인으로도 발생하므로 하나의 징후로만 사용하고 서버 로그와 안전한 테스트 환경에서 함께 확인해야 한다. `400`, `403`, `500`과 같은 응답 코드는 해당 실습 환경의 예시이며 특정 코드만으로 취약점 여부를 확정하지 않는다.

HTTP/1.1에서는 모호한 요청을 거부하고, 중간 서버와 백엔드가 일관되게 메시지 경계를 해석하도록 구성하는 것이 중요하다. 사용하는 프록시와 서버의 보안 업데이트 및 설정 지침도 확인한다.

<!-- 검토 필요: 각 사례의 내부 서버 동작과 실제 전달 바이트는 확인되지 않았다. -->

## 참고 자료

- [RFC 9112: HTTP/1.1 메시지 본문 길이](https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3)
- [PortSwigger: HTTP Request Smuggling](https://portswigger.net/web-security/request-smuggling)
- [HTTP Request Smuggling 취약점의 발생 원리와 대응 방안](https://www.igloo.co.kr/security-information/http-request-smuggling-%EC%B7%A8%EC%95%BD%EC%A0%90%EC%9D%98-%EB%B0%9C%EC%83%9D-%EC%9B%90%EB%A6%AC%EC%99%80-%EB%8C%80%EC%9D%91-%EB%B0%A9%EC%95%88/)
