---
title: "[RedRaccoon] Linux Lab (2) / cut, sed, tr, openssl"
slug: "redraccoon-linux-lab-2"
category: "RedRaccoon"
subcategory: "Linux Lab"
tags: [Linux, RedRaccoon, command, shell]
visibility: public
draft: false
publishedDate: 2026-07-07
---

## cut 명령어

`cut`은 각 행에서 지정한 문자나 필드를 추출하는 리눅스 명령어이다.

```sh
cut [옵션] [파일]
```

### 주요 옵션

- `-c`: 지정한 문자 위치나 범위를 추출한다.
- `-d`: 필드를 구분하는 기호를 지정한다.
- `-f`: 특정 필드를 선택한다. 예를 들어 `-f 2`는 두 번째 필드, `-f 1-2`는 첫 번째부터 두 번째까지의 필드를 선택한다.

## sed 명령어

`sed`는 명령행에서 텍스트를 검색, 치환, 삭제, 삽입할 수 있는 비대화형 편집기이다.

```sh
sed [패턴] [파일명]
cat [파일명] | sed [패턴]
```

### 사용 예시

```sh
# a가 포함된 행 삭제
sed '/a/d' test.txt

# 각 행의 공백 제거
sed 's/ //g' test.txt

# 공백조차 없는 빈 행 삭제
sed '/^$/d' test.txt
```

`d`는 해당 행을 삭제하는 명령이다. 위 예시는 편집 결과를 출력하며 원본 파일을 직접 수정하지 않는다.

패턴과 옵션은 [Linux SED 명령어 사용법](https://velog.io/@inhwa1025/Linux-SED-%EB%AA%85%EB%A0%B9%EC%96%B4-%EC%82%AC%EC%9A%A9%EB%B2%95)을 참고한다.

## tr 명령어

`tr`은 표준 입력에서 특정 문자를 변환하거나 삭제한다.

```sh
tr [옵션] [SET1] [SET2]
```

`SET1`은 변환할 문자 집합, `SET2`는 대체할 문자 집합이다. 기본 변환에서는 `SET1`의 각 문자를 `SET2`의 대응 문자로 치환한다.

### 주요 옵션

- `-d`: 지정한 문자를 삭제한다.
- `-s`: 지정한 문자가 연속으로 반복되면 하나로 줄인다.
- `-c`: 지정한 문자 집합의 보집합을 사용한다.

### 사용 예시

```sh
$ echo "hello world" | tr 'a-z' 'A-Z'
HELLO WORLD

$ echo "hello world" | tr -d 'l'
heo word

$ echo "aaabbbccc" | tr -s 'b'
aaabccc
```

## openssl 명령어

OpenSSL은 SSL/TLS와 암호화 기능을 제공하는 오픈소스 도구 및 라이브러리이다. 데이터 암·복호화, 개인키 생성, 인증서 관리 등에 사용된다.

```sh
openssl [명령어] [옵션] [매개변수]
```

### 파일 암호화 및 복호화

`enc` 명령으로 파일을 암호화하거나 복호화할 수 있다.

```sh
# 암호화
openssl enc -aes256 -in [원본파일] -out [암호화파일]

# 복호화
openssl enc -d -aes256 -in [암호화파일] -out [복원파일]
```

- `-aes256`: 사용할 암호화 알고리즘을 지정한다.
- `-in`: 입력 파일 경로를 지정한다.
- `-out`: 결과를 저장할 경로를 지정한다.
- `-d`: 복호화 모드를 사용한다.

위 명령은 원문의 실습 예시이다. 실제 데이터 보호에 사용하기 전에는 사용하는 OpenSSL 버전의 비밀번호 유도 방식과 무결성 검증 여부를 확인해야 한다.

### 개인키와 CSR 생성

```sh
# 2048비트 RSA 개인키 생성
openssl genrsa -out private.key 2048

# 인증서 서명 요청(CSR) 생성
openssl req -new -key private.key -out request.csr
```

`genrsa`는 RSA 개인키를 생성하며, `2048`은 키 길이를 지정한다. `req -new`는 새 인증서 요청서를 생성하고 `-key private.key`는 사용할 개인키를 지정한다.
