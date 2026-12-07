---
title: "[Pwn.College] Dealing with Data"
slug: "dealing-with-data"
category: "pwn.college"
subcategory: "Playing with Program"
tags: [Python, Encoding]
visibility: public
draft: false
publishedDate: 2026-03-20
---

프로그램에 입력을 전달하는 방법과 문자열·바이트 데이터의 인코딩을 정리한다.

## 프로그램과 입출력

터미널에서 엔터를 눌러 입력하면 일반적으로 줄바꿈 문자 `\n`이 함께 전달된다. 줄바꿈 없이 입력을 보내려면 `echo -n`을 사용할 수 있다.

```bash
echo -n "password123" | ./challenge
```

`echo -e`는 일부 셸에서 `\x`와 같은 이스케이프를 해석한다. `echo`의 옵션과 동작은 셸마다 달라질 수 있다.

```bash
echo -ne "\xde\xad\xbe\xef" | ./challenge
```

리다이렉션으로 데이터를 파일에 저장한 뒤 프로그램의 표준 입력으로 전달할 수도 있다.

```bash
echo -ne "\x41\x41\x41\x41" > payload
./challenge < payload
```

프로그램이 특정 파일을 직접 읽는 경우에는 파일을 만들어 둘 수 있다. `python3 -c`로 한 줄짜리 Python 코드를 실행하는 방법도 있다.

```bash
printf "password" > solve
python3 -c 'print("password", end="")' > solve
```

### Python 모듈 이름 충돌

실습에서 파일 이름을 `pwn.py`로 만들었더니 `import pwn`이 설치된 pwntools 대신 같은 이름의 로컬 파일을 찾는 문제가 생겼다. Python의 모듈 검색 경로에 스크립트 디렉터리가 포함되기 때문이다. 실습 파일은 라이브러리와 다른 이름으로 만드는 것이 좋다.

## 문자열과 바이트

인코딩은 문자열을 바이트로, 디코딩은 바이트를 문자열로 변환한다. `str.encode()`와 `bytes.decode()`는 기본적으로 UTF-8을 사용한다. pwntools의 `send()` 등으로 데이터를 전송할 때는 바이트 문자열을 사용한다.

```python
s = "abcdef123"       # 문자열
s1 = u"abcdef123"     # Python 3의 문자열
s2 = b"abcdef123"     # 바이트
s = s.encode()        # 기본 인코딩: UTF-8

name = "hacker"
print(f"Hello, {name}!")
path = r"C:\users\name\note.txt"  # raw 문자열
```

### 디코딩

아래 바이트는 `한글`을 UTF-8로 인코딩한 값이다. 서로 다른 인코딩으로 디코딩하면 오류가 나거나 다른 문자가 나타날 수 있다.

```python
b = b'\xed\x95\x9c\xea\xb8\x80'
print(b.decode('utf-8'))    # 한글
# b.decode('euc-kr')       # UnicodeDecodeError
print(b.decode('latin-1'))  # 다른 문자열로 해석됨

raw_data = b"Hello\xff\xfeWorld"
print(raw_data.decode('utf-8', errors='ignore'))  # HelloWorld
```

`errors='ignore'`는 디코딩할 수 없는 바이트를 버리므로 데이터가 손실될 수 있다.

### 이진수 형식으로 출력

`format()`의 `08b`는 숫자를 2진수로 변환하고 여덟 자리까지 앞을 `0`으로 채운다. `#`은 진법 접두사를 표시하며, `d`, `b`, `x`, `X`는 각각 10진수·2진수·16진수·대문자 16진수 형식을 지정한다.

```python
c = b"abc"
s = b"".join(format(value, "08b").encode("ascii") for value in c)
print(s)  # b'011000010110001001100011'
```

## Base64

Base64는 바이너리 데이터를 텍스트로 표현하는 인코딩 방식이다. 기본 Base64는 세 바이트를 6비트씩 나누어 네 문자로 나타낸다. 입력 길이가 세 바이트의 배수가 아니면 끝에 `=` 패딩이 붙을 수 있다.

```text
$ echo -n A | base64
QQ==
$ echo -n AA | base64
QUE=
$ echo -n AAA | base64
QUFB
$ echo -n AAAA | base64
QUFBQQ==
```

`A`의 비트는 `01000001`이며, 이를 6비트씩 `010000`, `010000`으로 나누면 각각 `Q`가 된다.

```python
import base64

s = b"AAA"
encoded = base64.b64encode(s)
print(f"Encoded: {encoded}")
decoded = base64.b64decode(encoded)
print(f"Decoded: {decoded}")
```

## 참고 자료

- [Python 문자열과 바이트 타입](https://docs.python.org/3/library/stdtypes.html)
- [Python base64 모듈](https://docs.python.org/3/library/base64.html)
