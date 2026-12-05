---
title: "[보안] javascript Prototype Pollution 취약점"
slug: "javascript-prototype-pollution"
category: "보안"
subcategory: "웹 보안"
tags: [JavaScript, Prototype Pollution, Web Security]
visibility: public
draft: false
publishedDate: 2026-04-15
---

## 프로토타입이란?

JavaScript는 프로토타입 기반의 상속을 사용한다. `class` 문법도 제공하지만, 객체 간 상속은 프로토타입을 바탕으로 동작한다.

먼저 생성자 함수로 두 객체를 만들고 각각에 속성을 추가해 보자.

```js
function Test(a, b, c) {
  this.a = a;
  this.b = b;
  this.c = c;
}

const first = new Test(1, 2, 3);
const second = new Test(4, 5, 6);

first.dd = 1;
second.dd = 1;
```

`first.dd`와 `second.dd`는 값이 같지만, 각각의 객체에 직접 정의된 별도 속성이다. 공통 프로토타입에 속성을 정의하면 그 프로토타입을 공유하는 객체에서 속성을 찾아 사용할 수도 있다.

```js
function Test(a, b, c) {
  this.a = a;
  this.b = b;
  this.c = c;
}

const first = new Test(1, 2, 3);
const second = new Test(4, 5, 6);

Test.prototype.dd = 1;
console.log(second.dd); // 1
```

`second`에 `dd`가 직접 없더라도 공통 프로토타입인 `Test.prototype`에서 찾아 값을 반환한다.

## 프로토타입 체인

객체의 속성을 읽을 때 해당 객체에 속성이 없으면 연결된 프로토타입을 따라 탐색한다. 이 연결을 **프로토타입 체인**이라고 한다.

- 일반 객체 `{}`는 보통 `Object.prototype`을 상속한다.
- 배열 `[]`은 `Array.prototype`을 거쳐 `Object.prototype`으로 이어진다.
- 일반 함수는 `Function.prototype`을 거쳐 `Object.prototype`으로 이어진다.

체인의 마지막은 `null`이다. 예외적으로 `Object.create(null)`로 만든 객체처럼 `Object.prototype`을 상속하지 않는 객체도 있다.

서로 다른 생성자로 만든 객체는 각 생성자의 프로토타입을 공유하지 않는다. 그러나 그 프로토타입들의 상위 체인에 같은 객체가 있다면 그 상위 객체의 변경은 양쪽에 영향을 줄 수 있다.

```js
function User() {}
function Product() {}

const kim = new User();
const phone = new Product();

console.log(Object.getPrototypeOf(kim) === User.prototype); // true
console.log(Object.getPrototypeOf(phone) === Product.prototype); // true
console.log(Object.getPrototypeOf(User.prototype) === Object.prototype); // true
console.log(Object.getPrototypeOf(Product.prototype) === Object.prototype); // true
```

## Prototype Pollution

Prototype Pollution은 공격자가 프로토타입의 속성을 추가하거나 변경해, 이를 상속하는 다른 객체의 동작에 영향을 주는 취약점이다. 특히 사용자 입력을 검증하지 않고 객체의 속성 이름으로 사용하면 문제가 생길 수 있다.

일반 객체에서는 `__proto__`를 통해 프로토타입에 접근할 수 있다. 다음처럼 두 단계의 속성 이름을 외부 입력으로 받아 쓰는 코드가 있다면, 입력에 따라 공유 프로토타입이 변경될 수 있다.

```js
object[key1][key2] = value;
```

## 서버 코드 예시

다음은 원문의 동작을 바탕으로 정리한 실습용 Express 서버이다. `/groupadd`는 그룹을 만들고, `/register`는 그룹에 사용자를 추가한다. `/admin`은 입력한 비밀번호를 `admin` 객체의 값들과 비교한다.

```js
'use strict';
const express = require('express');
const app = express();
const port = 8080;

const admin = { admin: 'superSecretPassword' };
const users = {};

app.use(express.json());

app.post('/admin', (req, res) => {
  for (const id in admin) {
    if (admin[id] === req.body.password) {
      return res.send('flag{flag_is_flag}');
    }
  }
  return res.send('You are not admin');
});

app.post('/register', (req, res) => {
  users[req.body.group][req.body.id] = req.body.password;
  res.send('register OK!!');
});

app.post('/groupadd', (req, res) => {
  users[req.body.group] = {};
  res.send(req.body.group + ' group add');
});

app.listen(port, () => console.log('simple login system'));
```

여기서 `/register`의 동적 속성 할당이 문제가 된다. 예를 들어 `group`에 `__proto__`, `id`에 `abc`, `password`에 `abc`를 넣으면 다음과 같은 동작이 된다.

```js
users['__proto__']['abc'] = 'abc';
```

1. 일반 객체인 `users`의 `__proto__`를 통해 `Object.prototype`에 접근한다.
2. 공유 프로토타입에 `abc` 속성을 추가한다.
3. `admin`도 일반 객체이므로 프로토타입에서 `abc`를 찾을 수 있다.
4. `/admin`의 `for...in`은 열거 가능한 상속 속성도 순회하므로, 입력한 비밀번호가 `abc`라면 예시의 인증 조건이 참이 될 수 있다.

코드의 `flag{flag_is_flag}`는 동작을 설명하기 위한 예시 문자열이다. 예제에서는 인증 성공 후 `return`을 추가해 응답이 중복 전송되지 않도록 했다.

## 방어 방법

- 사용자 입력을 검증하고 허용할 키를 제한한다. `__proto__`, `constructor`, `prototype`과 같은 위험한 키를 처리할 때 특히 주의한다.
- 객체의 고유 속성만 순회해야 한다면 `for...in` 대신 `Object.keys()`와 `for...of`를 사용하거나 `Object.hasOwn()`으로 확인한다.
- 외부 입력을 키로 저장하는 용도라면 `Map`이나 `Object.create(null)`로 만든 객체를 고려한다. 단, 전체 입력 처리 경로를 함께 검토해야 한다.

## 참고 자료

- [MDN: JavaScript prototype pollution](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution)
- [MDN: 상속과 프로토타입 체인](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain)
- [MDN: JavaScript 클래스](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [javascript proto pollution 참고 글](https://jjy-security.tistory.com/30)
