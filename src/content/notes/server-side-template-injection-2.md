---
title: "[보안] SSTI ( Server Side Template Injection ) 2"
slug: "server-side-template-injection-2"
category: "보안"
subcategory: "웹 보안"
tags: [SSTI, Jinja2, Flask, Web Security]
visibility: public
draft: false
publishedDate: 2026-03-31
relatedNotes: [server-side-template-injection-1]
---

## 필터링 우회

[SSTI 1편](/notes/server-side-template-injection-1/)에서는 사용자 입력이 템플릿 소스에 들어가 평가되는 과정을 살펴봤다. 이 글은 원문에 나온 Jinja 표현식을 바탕으로, 일부 문자나 문자열을 차단하는 필터가 왜 충분한 방어가 아닐 수 있는지 정리한다.

예시의 동작은 템플릿 엔진과 버전, 사용할 수 있는 객체, 샌드박스, 필터가 적용되는 위치에 따라 달라진다. 실습은 권한이 있는 환경에서 진행한다.

## 점(`.`)이 제한된 경우

Jinja에서 속성이나 항목에 접근할 때 점 외에도 대괄호와 `attr` 필터를 사용할 수 있다. 원문의 `config.items()` 예시는 다음과 같이 표현할 수 있다.

```jinja
{{ config.items() }}
{{ config['items']() }}
{{ config|attr('items')() }}
```

단, 이 세 방식이 모든 객체에서 항상 같은 것은 아니다. `obj.name`은 속성을 먼저 찾고, `obj['name']`은 항목을 먼저 찾는다. `attr` 필터는 속성을 찾는다. 따라서 동일한 이름의 항목과 속성이 함께 있거나 객체의 접근 방식이 다르면 결과도 달라질 수 있다.

## 특정 문자열이 제한된 경우

단순히 특정 문자열이 입력에 그대로 들어 있는지만 검사하면, 문자열을 조합하거나 이스케이프 표현으로 만드는 방식에 따라 필터가 예상하지 못한 값이 만들어질 수 있다.

```jinja
{{ self['__cla' + 'ss__'] }}
{{ self['__ssalc__'[::-1]] }}
{{ self['\x5f\x5fclass\x5f\x5f'] }}
```

첫 번째는 문자열을 이어 붙이고, 두 번째는 문자열을 뒤집어 속성 이름을 만든다. 세 번째의 `\x5f`는 밑줄 문자 `_`를 16진수로 표현한 예시다. 사용 가능한 이스케이프와 해석 결과는 엔진 및 입력 처리 단계에 따라 확인해야 한다.

원문의 역순 예시는 `self['__ssalc__'][::-1]` 형태였는데, 이 경우 속성을 먼저 조회한 뒤 그 결과를 뒤집는다. 위 예시는 **문자열을 먼저 뒤집고 그 결과로 속성을 조회**하도록 괄호 위치를 바꾸었다.

## `{{ }}`가 제한된 경우

Jinja의 `{% ... %}`는 조건문 등 템플릿 제어문을 작성할 때 사용한다. 표현식 출력 구문이 차단되어도 제어문이 허용되고 그 결과가 응답에 반영된다면, 조건의 참·거짓을 구분할 수 있는 상황이 생길 수 있다.

```jinja
{% if config.SECRET_KEY == 'A' %}참{% else %}거짓{% endif %}
```

원문에는 `{% print(config.items()) %}`와 외부 주소로 전송하는 `os.popen` 예시도 있다. `{% ... %}` 안에서 임의의 Python 문장을 그대로 실행할 수 있는 것은 아니며, 태그 문법과 `config`·`os` 같은 객체의 사용 가능 여부는 엔진과 템플릿 문맥에 따라 다르다. 원문의 `curl` 예시는 따옴표와 연결 방식이 완전하지 않으므로 독립 실행 가능한 코드로 간주하지 않는다.

## 밑줄(`_`)이 제한된 경우

원문은 밑줄을 `\x5f` 등으로 표현하거나, 다른 입력 경로에서 속성 이름을 받아 `attr`에 전달하는 방식을 소개한다.

```jinja
{{ request|attr(request.args.u) }}
```

예를 들어 URL 파라미터 `u`에 속성 이름을 넣는 방식이다. 이 예시는 표현식에 `.`을 포함하므로 점까지 차단된 상황을 해결하는 예시는 아니다. 또한 다른 파라미터가 필터를 통과할 수 있는지, `request` 객체를 사용할 수 있는지에 따라 동작 여부가 달라진다. 8진수·Unicode 이스케이프 표기도 입력을 해석하는 계층에 따라 지원 여부가 달라질 수 있다.

## 여러 문자가 동시에 제한된 경우

원문은 `attr` 필터와 16진수 이스케이프를 조합해 점, 밑줄, 대괄호를 직접 쓰지 않는 다음 예시를 제시한다.

```jinja
{{ request|attr('application')|attr('\x5f\x5fglobals\x5f\x5f')|attr('\x5f\x5fgetitem\x5f\x5f')('\x5f\x5fbuiltins\x5f\x5f')|attr('\x5f\x5fgetitem\x5f\x5f')('\x5f\x5fimport\x5f\x5f')('os')|attr('popen')('id')|attr('read')() }}
```

이 예시는 특정 Flask/Jinja 문맥에서 접근 가능한 객체와 속성에 의존한다. 런타임 구성과 버전, 이스케이프 처리 및 샌드박스 설정에 따라 실패할 수 있으므로 보편적으로 동작하는 구문은 아니다. 특히 Jinja 샌드박스는 기본적으로 비공개·내부 속성 접근을 제한한다.

## 대응 방법

- 사용자 입력을 템플릿 소스에 직접 합치지 말고, 고정된 템플릿에 필요한 값을 데이터로 전달한다.
- 문자나 키워드 차단만을 주된 방어 수단으로 삼지 않는다. 입력이 해석되는 모든 경로를 확인한다.
- 사용자가 템플릿을 작성해야 하는 경우 제공할 객체와 기능을 최소화하고, 적절한 격리와 자원 제한을 적용한다. Jinja 샌드박스만으로 완전한 보안이 보장되지는 않는다.

## 참고 자료

- [SSTI 1편](/notes/server-side-template-injection-1/)
- [Jinja 공식 문서: 변수와 속성 접근](https://jinja.palletsprojects.com/en/stable/templates/#variables)
- [Jinja 공식 문서: 샌드박스](https://jinja.palletsprojects.com/en/stable/sandbox/)
- [원문에서 소개한 Jinja2 SSTI 자료](https://hacktricks.wiki/en/pentesting-web/ssti-server-side-template-injection/jinja2-ssti.html)
- [SSTI 참고 글](https://ssongkit.tistory.com/173)
