---
title: "[보안] SSTI ( Server Side Template Injection ) 1"
slug: "server-side-template-injection-1"
category: "보안"
subcategory: "웹 보안"
tags: [SSTI, Jinja2, Flask, Web Security]
visibility: public
draft: false
publishedDate: 2026-03-30
---

## SSTI란?

SSTI(Server Side Template Injection)는 공격자가 제어하는 입력이 서버 측 템플릿의 **소스**에 포함되어 템플릿 구문으로 해석될 때 발생할 수 있는 취약점이다. 템플릿 엔진과 애플리케이션의 설정에 따라 정보 노출이나 서버 측 코드 실행 등으로 이어질 수 있다.

사용자 입력을 템플릿에 전달하는 모든 경우가 SSTI는 아니다. 신뢰할 수 있는 고정 템플릿에 입력을 **데이터 변수**로 전달하는 것과 입력을 템플릿 소스에 직접 합치는 것은 구분해야 한다.

## 취약점 발생 과정

원문의 이미지에서는 요청에서 `kw`를 받아 템플릿 문자열의 `%s` 자리에 삽입한 뒤 `render_template_string`으로 렌더링한다. 아래는 이 흐름의 핵심을 이해하기 쉽게 재구성한 예시다. 원본 이미지에는 생략된 코드가 있어 전체 프로그램을 그대로 옮긴 것은 아니다.

```python
kw = request.args.get('kw', type=str, default='')

# 사용자 입력을 템플릿 소스에 직접 결합하는 예시
template = '<label>%s</label>' % kw
return render_template_string(template)
```

1. 요청에서 받은 `kw`가 문자열 서식으로 템플릿 소스에 합쳐진다.
2. 그 결과를 `render_template_string`에 템플릿 소스로 전달한다.
3. 예를 들어 `kw`에 `{{ 7*7 }}`이 들어가면, Jinja 환경에서는 이 부분이 템플릿 표현식으로 해석되어 `49`가 출력될 수 있다.

여기서 문제는 입력이 단순히 HTML 코드로 보인다는 점보다 **렌더링 전에 템플릿 소스에 들어간다**는 점이다. `{{ ... }}`는 Jinja의 표현식 구분자이며, 비슷한 구문을 쓰는 다른 엔진도 있다.

## 템플릿 엔진 추정

템플릿 엔진마다 구문이 다르므로 입력에 대한 응답을 살펴 사용 중인 엔진을 추정할 수 있다. 원문에서는 다음과 같은 구문을 비교한다.

- `${7*7}`: 계산 결과가 나타나는지 확인한다.
- `a{*comment*}b`: Smarty의 주석 구문을 살펴볼 때 사용하는 예시다.
- `${"z".join("ab")}`: Mako 계열을 구분할 때 참고할 수 있는 예시다.
- `{{7*7}}`과 `{{7*'7'}}`: Jinja2와 Twig 등에서 표현식과 연산 결과를 비교할 때 사용한다.

이 결과들은 엔진을 좁히는 **단서**다. 같은 구문을 여러 엔진이 지원하거나 설정·버전·응답 처리에 따라 결과가 달라질 수 있으므로, 한 번의 결과만으로 엔진이나 취약점 여부를 확정하지 않는다. 실제 확인은 권한이 있는 환경에서 진행한다.

## Flask/Jinja2 예시

### 설정 객체 확인

Flask의 Jinja 템플릿에는 기본 문맥 변수로 `config`가 제공된다. 사용자 입력이 템플릿 소스로 해석되는 취약한 환경이라면 `{{config}}`가 평가되어 애플리케이션 설정이 노출될 수 있다. 어떤 값이 설정에 포함되고 실제로 표시되는지는 애플리케이션 구성과 실행 환경에 따라 달라진다.

### 객체 탐색

원문은 Python 객체의 속성과 상속 관계를 따라가는 예시도 소개한다.

```jinja
{{ ' '.__class__ }}
{{ ' '.__class__.__mro__[1] }}
{{ ' '.__class__.__mro__[1].__subclasses__() }}
```

- `__class__`는 객체의 클래스를 가리킨다.
- `__mro__`는 클래스의 메서드 탐색 순서다. 예시의 `str`에서는 두 번째 항목이 `object`다.
- `__subclasses__()`는 해당 클래스의 직접 하위 클래스 목록을 반환한다. 여기에 `open` 함수나 `os` 모듈이 직접 나열되는 것은 아니며, 목록과 접근 가능성은 실행 환경에 따라 달라진다.

원문에는 `self`의 함수 전역 이름 공간과 내장 기능을 거쳐 `/etc/passwd`를 읽는 예시도 있다.

```jinja
{{ self.__init__.__globals__['__builtins__']['open']('/etc/passwd').read() }}
```

이 표현식이 항상 동작하는 것은 아니다. `self`가 참조하는 객체, 접근 가능한 속성, Jinja 버전과 샌드박스 설정, 파일 권한 등에 따라 실패할 수 있다. `config`를 확인하는 것과 함수의 전역 이름 공간을 탐색하는 것은 서로 다른 접근 방식이다.

## 대응 방법

- 사용자 입력을 템플릿 소스에 문자열 연결이나 서식 지정으로 합치지 않는다. 고정된 템플릿에 필요한 입력을 변수로 전달한다.
- 템플릿에 필요한 데이터만 전달하고, 민감한 객체나 부작용이 있는 기능을 불필요하게 노출하지 않는다.
- 사용자가 템플릿을 직접 작성해야 하는 경우 제한된 환경과 자원 제한 등 추가 통제가 필요하다. Jinja 샌드박스만으로 완전한 보안이 보장되지는 않는다.

고정 템플릿에 `kw`를 데이터로 전달하는 예시는 다음과 같다.

```python
kw = request.args.get('kw', type=str, default='')
return render_template_string('<label>{{ kw }}</label>', kw=kw)
```

위 예시에서는 입력값 자체를 템플릿 소스로 합치지 않는다. HTML 이스케이프는 출력 맥락에 따른 XSS 방어와도 관련되지만, 사용자 입력을 템플릿 소스로 취급하지 않는 원칙과는 구분해서 이해해야 한다.

## 참고 자료

- [Flask: 템플릿 렌더링 API](https://flask.palletsprojects.com/en/stable/api/#template-rendering)
- [Flask: 템플릿 기본 문맥](https://flask.palletsprojects.com/en/stable/templating/#standard-context)
- [Jinja: 샌드박스](https://jinja.palletsprojects.com/en/stable/sandbox/)
- [Server Side Template Injection 취약점 보고서](https://www.monitorapp.com/ko/resources/report/143)
- [웹 템플릿 엔진 기반 SSTI 취약점 분석](https://www.igloo.co.kr/security-information/%EC%9B%B9-%ED%85%9C%ED%94%8C%EB%A6%BF-%EC%97%94%EC%A7%84-%EA%B8%B0%EB%B0%98%EC%9D%98-ssti-%EC%B7%A8%EC%95%BD%EC%A0%90-%EB%B6%84%EC%84%9D/)
