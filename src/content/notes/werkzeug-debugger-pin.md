---
title: "[보안] Werkzeug 디버거 PIN 분석"
slug: "werkzeug-debugger-pin"
category: "보안"
subcategory: "웹 보안"
tags: [Werkzeug, Flask, Debugger, Web Security]
visibility: public
draft: false
publishedDate: 2026-04-04
---

## Werkzeug 디버거

Werkzeug의 디버거는 개발 중 발생한 예외의 traceback을 보여주고, 설정에 따라 각 프레임에서 Python 코드를 평가하는 대화형 콘솔을 제공한다. PIN은 콘솔을 실수로 노출했을 때 악용을 어렵게 하는 보조 장치다. 디버거를 완전히 보호하는 인증 수단은 아니므로 운영 환경이나 공개 서버에서는 활성화하지 않아야 한다.

이 글은 원문의 분석 흐름에 맞춰 **Werkzeug 3.1.3**의 소스 코드를 기준으로 설명한다. 실제 동작은 버전과 실행 환경에 따라 달라지므로 분석할 때 해당 버전의 코드를 확인해야 한다.

## 디버거 요청 처리

`DebuggedApplication.__call__`은 요청을 살펴 `__debugger__=yes`인 경우 디버거용 요청을 처리한다. 원문에서 소개한 주요 분기는 다음과 같다.

| 요청 내용 | 역할 |
| --- | --- |
| `cmd=resource` | 디버거 패키지의 정적 리소스를 가져온다. |
| `cmd=pinauth` | 전달된 값과 PIN 인증 상태를 확인한다. |
| `cmd=printpin` | 조건이 맞을 때 서버 로그에 PIN을 출력하도록 요청한다. |
| 그 밖의 `cmd` | 필요한 조건을 만족하면 지정된 프레임에서 콘솔 명령으로 처리한다. |

`pinauth`와 `printpin` 분기에는 디버거의 `secret` 확인이 있다. 콘솔 명령 실행에는 `evalex` 활성화, 유효한 프레임, 일치하는 `secret`, PIN 신뢰 상태 등이 필요하며, `execute_command`에서도 호스트 신뢰 여부를 확인한다. `secret`과 사용자가 입력하는 PIN은 서로 다른 값이다.

3.1.3의 `resource`는 패키지의 `shared` 리소스를 읽는 경로다. 원문에 적힌 특정 확장자만 허용한다는 설명을 일반적인 파일 확장자 검사로 단정하지 말고, 실제 버전의 리소스 처리 코드를 확인해야 한다.

## PIN 생성 과정

`get_pin_and_cookie_name`은 PIN과 인증 상태에 사용할 쿠키 이름을 준비한다. 3.1.3의 기본 생성 흐름은 다음과 같다.

1. `WERKZEUG_DEBUG_PIN`이 `off`이면 PIN 검사가 비활성화된다. 숫자가 명시되어 있으면 해당 값을 PIN으로 사용한다.
2. PIN이 지정되지 않은 경우 사용자 이름, 애플리케이션 정보와 시스템 식별 정보를 모은다.
3. 값들을 순서대로 SHA-1 해시에 넣고 `cookiesalt`를 더해 쿠키 이름을 만든다.
4. 같은 해시에 `pinsalt`를 더한 뒤 10진수의 앞 9자리를 사용하고, 읽기 쉽게 하이픈으로 나눈다.

3.1.3에서 사용하는 정보는 다음과 같이 나뉜다.

- `probably_public_bits`: 사용자 이름, 애플리케이션 모듈 이름, 애플리케이션 이름 또는 클래스 이름, 모듈 파일 경로
- `private_bits`: `str(uuid.getnode())`와 `get_machine_id()` 결과

이 분류는 코드 내부의 이름이며, 각 값이 항상 공개 또는 비공개로 유지된다는 보장은 아니다.

## 시스템 식별 정보

3.1.3의 `get_machine_id()`는 Linux에서 `/etc/machine-id`와 `/proc/sys/kernel/random/boot_id`를 순서대로 확인해 처음 찾은 값을 사용한다. 이후 읽을 수 있다면 `/proc/self/cgroup`의 **첫 줄**에서 마지막 `/` 뒤에 있는 값을 덧붙인다. 두 파일이 모두 없더라도 cgroup에서 얻은 값이 사용될 수 있다. macOS와 Windows에서는 별도의 식별 정보 조회를 시도한다.

원문에서 소개한 명령은 자신이 관리하는 환경의 설정을 확인할 때 참고할 수 있다.

```sh
whoami
ls /sys/class/net/
cat /sys/class/net/eth0/address
cat /etc/machine-id
cat /proc/sys/kernel/random/boot_id
cat /proc/self/cgroup
python -c "import flask; print(flask.__file__)"
```

다만 `whoami`는 명령을 실행한 계정을 표시하며, 실제 서비스의 실행 계정과 다를 수 있다. 인터페이스 이름이 `eth0`가 아닐 수도 있고, `uuid.getnode()`가 선택한 값이 특정 인터페이스의 MAC 주소와 반드시 같지는 않다. Flask 경로, 파일 존재 여부, 컨테이너의 cgroup 내용도 환경마다 다르다.

## 예시 PIN 생성 코드

아래 코드는 **Werkzeug 3.1.3의 기본 생성 흐름을 이해하기 위한 독립 예시**다. 모든 입력은 가상의 값이며, 환경 변수로 지정된 PIN이나 다른 Werkzeug 버전의 처리까지 재현하지 않는다.

```python
import hashlib
from itertools import chain

username = 'example-user'
modname = 'flask.app'
classname = 'Flask'
app_path = '/example/site-packages/flask/app.py'

probably_public_bits = [username, modname, classname, app_path]

mac_address = 'aa:bb:cc:dd:ee:ff'
node_id = str(int(mac_address.replace(':', ''), 16))
machine_id = 'example-machine-id' + 'example-cgroup'
private_bits = [node_id, machine_id]

h = hashlib.sha1()
for bit in chain(probably_public_bits, private_bits):
    if not bit:
        continue
    if isinstance(bit, str):
        bit = bit.encode('utf-8')
    h.update(bit)

h.update(b'cookiesalt')
cookie_name = '__wzd' + h.hexdigest()[:20]
h.update(b'pinsalt')
digits = f'{int(h.hexdigest(), 16):09d}'[:9]
pin = '-'.join(digits[i:i + 3] for i in range(0, 9, 3))

print('Example cookie name:', cookie_name)
print('Example PIN:', pin)
```

이 코드는 예시 입력에 대한 결과만 보여준다. 실제 PIN은 명시적인 환경 변수, 애플리케이션 객체, 시스템 정보, Werkzeug 버전 및 실행 환경에 따라 달라진다. `WERKZEUG_DEBUG_PIN`으로 숫자를 직접 지정한 경우 이 계산을 사용하지 않는다.

## 버전 차이와 방어

Werkzeug는 버전에 따라 PIN 생성과 시스템 식별 정보를 처리하는 방식이 달라질 수 있다. 예를 들어 공식 개발 소스에는 SHA-1 대신 SHA3-256과 다른 cgroup 처리 방식이 나타난다. 개발 브랜치는 정식 릴리스와 다를 수 있으므로, 사용 중인 설치 버전의 코드를 기준으로 확인한다.

- 운영 환경이나 공개 서버에서 대화형 디버거를 활성화하지 않는다.
- 디버거 PIN과 허용 호스트 설정을 보조 장치로 취급하고, 이것만으로 공개 노출이 안전하다고 가정하지 않는다.
- 실습과 코드 분석은 자신이 관리하거나 명시적으로 허가받은 환경에서 수행한다.

## 참고 자료

- [Werkzeug 공식 문서: Debugging Applications](https://werkzeug.palletsprojects.com/en/stable/debug/)
- [Werkzeug 3.1.3 디버거 소스 코드](https://github.com/pallets/werkzeug/blob/3.1.3/src/werkzeug/debug/__init__.py)
- [Werkzeug 개발 브랜치 디버거 소스 코드](https://github.com/pallets/werkzeug/blob/main/src/werkzeug/debug/__init__.py)
