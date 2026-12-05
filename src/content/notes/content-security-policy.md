---
title: "[보안] CSP( Content-Security-Policy ) 란?"
slug: "content-security-policy"
category: "보안"
subcategory: "웹 보안"
tags: [CSP, Web Security, XSS]
visibility: public
draft: false
publishedDate: 2026-04-07
---

## CSP란?

CSP(Content Security Policy)는 브라우저가 웹 페이지에서 리소스를 불러오거나 특정 동작을 수행하는 방식을 제한하는 보안 정책이다. 스크립트의 출처나 실행 방식을 제한하여 XSS와 같은 콘텐츠 주입 공격의 피해를 줄이는 데 활용할 수 있다.

CSP는 보안 계층 중 하나이며, 입력 검증과 출력 인코딩을 대신하지는 않는다.

## 설정 예시

CSP는 HTTP 응답 헤더로 전달할 수 있다.

```http
Content-Security-Policy: default-src 'self'; script-src 'none'
```

이 예시에서 `default-src 'self'`는 별도 지시문이 없는 일부 리소스 유형에 같은 출처를 기본값으로 적용하고, `script-src 'none'`은 스크립트 실행을 차단한다. `'self'`는 단순히 도메인 이름만이 아니라 출처를 기준으로 판단한다.

원문처럼 HTML의 `<meta>` 요소로도 일부 정책을 설정할 수 있다.

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'none'">
```

`default-src 'none'`은 별도로 지정하지 않은 관련 리소스 가져오기 지시문에 차단을 기본값으로 적용한다. 모든 CSP 지시문에 대한 전역 차단을 뜻하지는 않는다. 여러 지시문은 세미콜론(`;`)으로 구분한다.

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'">
```

`<meta>` 방식에는 적용 시점과 지원 지시문에 제한이 있다. 예를 들어 `frame-ancestors`, `sandbox`, 보고 지시문은 `<meta>`로 전달한 정책에서 지원되지 않으므로 필요한 경우 HTTP 응답 헤더를 사용한다.

## 주요 지시문

### 리소스와 연결

| 지시문 | 역할 |
| --- | --- |
| `default-src` | 지정되지 않은 일부 리소스 가져오기 지시문의 기본값 |
| `script-src` | JavaScript 등 스크립트의 출처와 실행 방식 제한 |
| `style-src` | 스타일시트와 스타일 적용 방식 제한 |
| `connect-src` | `fetch()`, `XMLHttpRequest`, WebSocket 등 스크립트 인터페이스의 연결 대상 제한 |
| `img-src` | 이미지 출처 제한. 필요한 경우 `data:` URL을 별도로 허용할 수 있음 |
| `object-src` | `<object>`, `<embed>` 등 플러그인 리소스 출처 제한 |
| `media-src` | 오디오와 비디오 리소스 출처 제한 |
| `font-src` | 웹 폰트 출처 제한 |

### 문서와 제출

- `form-action`: 양식이 제출될 수 있는 대상을 제한한다.
- `base-uri`: 문서의 `<base>` 요소에서 사용할 수 있는 URL을 제한한다.
- `sandbox`: 문서에 샌드박스 제한을 적용한다. HTTP 헤더로 전달해야 한다.

`form-action`과 `base-uri`처럼 `default-src`를 기본값으로 사용하지 않는 지시문도 있으므로, 필요한 정책을 각각 지정해야 한다.

## 소스 표현식과 nonce

- `'none'`: 해당 지시문에서 어떤 출처도 허용하지 않는다.
- `'self'`: 현재 문서와 같은 출처를 허용한다.
- `'unsafe-inline'`: 관련 지시문에서 인라인 스크립트 또는 스타일을 허용할 수 있다. 악성 인라인 코드도 실행될 여지가 커지므로 주의해야 한다.

`nonce`는 독립된 `script-nonce` 지시문이 아니라, `script-src` 또는 `style-src`에 지정하는 소스 표현식이다. 서버가 응답마다 예측하기 어려운 새 값을 생성하고, 정책과 허용할 `<script>` 또는 `<style>` 요소에 같은 값을 넣는다.

```http
Content-Security-Policy: script-src 'nonce-exampleNonce123'
```

```html
<script nonce="exampleNonce123">/* 허용할 스크립트 */</script>
```

위 값은 형식을 설명하기 위한 자리표시자다. 실제 적용에서는 응답마다 안전하게 생성한 nonce를 사용해야 한다.

## 위반 보고와 이전 지시문

`report-uri`는 CSP 위반 보고를 보낼 URL을 지정하던 지시문으로, 현재는 `report-to`로 대체되는 중이다. 브라우저 지원 차이를 고려해 두 방식을 함께 설정하는 경우가 있다. 보고 기능은 응답 헤더로 구성해야 한다.

원문에 언급된 `reflected-xss`는 과거 제안되었던 항목으로, 현재 CSP 정책을 구성할 때 일반적인 표준 지시문처럼 의존하지 않는다.

## 참고 자료

- [W3C: Content Security Policy Level 3](https://www.w3.org/TR/CSP/)
- [MDN: Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
- [MDN: CSP 적용 가이드](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP)
- [콘텐츠 보안 정책 원문 참고 글](https://yamyam-naengmyeon-donkats.tistory.com/46)
