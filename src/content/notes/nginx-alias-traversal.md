---
title: "[보안] Nginx alias traversal 취약점"
slug: "nginx-alias-traversal"
category: "보안"
subcategory: "웹 보안"
tags: [Nginx, Web Security, Path Traversal]
visibility: public
draft: false
publishedDate: 2026-04-09
---

## 취약점 개요

Nginx의 `location`과 `alias`를 잘못 조합하면, 의도한 디렉터리 밖의 파일에 접근할 수 있는 경로 탐색(Path Traversal) 문제가 발생할 수 있다. 아래 예시는 `location`의 끝에 `/`가 빠진 경우를 살펴본다.

## 취약한 설정

```nginx
location /i {
    alias /data/w3/images/;
}
```

`location /i`는 `/i`로 시작하는 요청 경로와 일치할 수 있다. 따라서 `/i/`뿐 아니라 `/i../`로 시작하는 경로도 이 설정과 일치할 수 있다. 실제로 어떤 `location`이 선택되는지는 다른 설정을 포함한 전체 구성에 따라 달라진다.

## 경로 탐색 과정

위 설정에 `/i../app/config.py` 요청이 일치한다고 가정하면 다음과 같이 처리된다.

1. 요청 경로의 `/i..`는 하나의 경로 구성 요소이므로, 이 단계에서 `..`가 독립된 상위 디렉터리 표현으로 처리되지 않는다.
2. 일치한 접두사 `/i`가 `alias` 경로로 대체되고, 나머지 `../app/config.py`가 이어진다.
3. 결과 경로는 `/data/w3/images/../app/config.py`가 되며, 파일 시스템에서는 `/data/w3/app/config.py`를 가리킬 수 있다.

실제 파일이 노출되는지는 파일 존재 여부, Nginx 프로세스의 접근 권한, 다른 서버 설정 등에 따라 달라진다.

## 올바른 설정과 비교

`location`과 디렉터리 `alias`를 모두 `/`로 끝나게 설정할 수 있다.

```nginx
location /i/ {
    alias /data/w3/images/;
}
```

이 설정에서 `/i/top.gif`는 `/data/w3/images/top.gif`에 대응한다. `/i../app/config.py`는 `/i/` 접두사와 일치하지 않으므로 위에서 설명한 방식으로 이 `location`을 통해 처리되지 않는다. 이는 해당 예시의 설정 오류를 바로잡는 것이며, 다른 `location`이나 별도의 접근 제어까지 안전함을 보장하지는 않는다.

`/i/../app/config.py`처럼 `..`가 독립된 경로 구성 요소인 경우 Nginx는 `location`을 찾기 전에 URI를 정규화한다. 이 예시는 `/app/config.py`로 정리되므로 `/i/`와 일치하지 않는다. 이후 선택되는 `location`은 서버의 전체 설정에 따라 달라진다.

## 인코딩된 경로

- `%2e%2e`처럼 한 번 인코딩된 `..`는 Nginx가 `location` 매칭 전에 디코딩하고 경로를 정규화한다. 예를 들어 `/i/%2e%2e/app/config.py`는 `/app/config.py`로 정리된다.
- `%252e%252e`처럼 이중 인코딩된 값은 첫 디코딩 후 `%2e%2e` 형태로 남는다. 이후 추가 디코딩이나 경로 해석이 이루어지는지는 프록시와 애플리케이션 등의 구성에 따라 달라지므로 환경별로 확인해야 한다.

`proxy_pass`를 사용하는 구성도 있지만, `alias`와는 처리 방식이 다르므로 별도로 살펴봐야 한다.

## 참고 자료

- [Nginx 공식 문서: location과 URI 정규화](https://nginx.org/en/docs/http/ngx_http_core_module.html#location)
- [Nginx 공식 문서: alias](https://nginx.org/en/docs/http/ngx_http_core_module.html#alias)
- [Nginx 공식 문서: proxy_pass](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass)
- [Nginx alias traversal 참고 글](https://go0g.tistory.com/20)
