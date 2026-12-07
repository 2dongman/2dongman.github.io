---
title: "[보안] Unicode 정규화 취약점 / toLowerCase( ), toUpperCase( )"
slug: "unicode-normalization-case-conversion"
category: "보안"
subcategory: "웹 보안"
tags: [Unicode, JavaScript, Web Security]
visibility: public
draft: false
publishedDate: 2026-04-15
---

## Unicode와 문자열 비교

ASCII는 알파벳, 숫자, 특수 문자 등을 7비트로 표현하지만, 한글과 다양한 언어의 문자를 표현하기에는 부족하다. Unicode는 여러 언어와 기호를 표현하기 위한 문자 체계이다.

Unicode에서는 화면에 같은 글자로 보이더라도 서로 다른 코드 포인트의 조합으로 표현되는 경우가 있다. 예를 들어 `é`는 하나의 코드 포인트로 표현할 수도 있고, `e`와 결합 악센트의 조합으로 표현할 수도 있다. 두 문자열은 같아 보여도 직접 비교하면 다를 수 있다.

## Unicode 정규화

정규화는 같은 의미로 표현할 수 있는 문자들을 일정한 형태로 맞추는 과정이다. Unicode에는 다음 네 가지 정규화 방식이 있다.

- **NFC**: 표준 분해 후 표준 결합
- **NFD**: 표준 분해
- **NFKC**: 호환 분해 후 표준 결합
- **NFKD**: 호환 분해

NFC는 널리 사용되는 방식으로, 문자를 표준 분해한 뒤 가능한 문자를 다시 결합한다. NFKC와 NFKD는 모양이나 용도가 다른 호환 문자까지 변환할 수 있으므로 용도에 맞게 선택해야 한다.

JavaScript에서는 `normalize()`로 정규화할 수 있다.

```js
// e + 결합 악센트 = é
const str = '\u0065\u0301';

// 하나의 코드 포인트로 표현한 é와 비교
console.log(str === '\u00e9'); // false

const normalized = str.normalize('NFC');
console.log(normalized === '\u00e9'); // true
console.log(normalized.length); // 1
console.log(str.length); // 2
```

## 대소문자 변환과 검증 순서

문자열 검증 후에 대소문자를 변환하면, 검증 시점과 실제 저장 시점의 값이 달라져 제한을 우회할 수 있다. 예를 들어 다음 코드는 `korea`라는 아이디를 막으려 한다.

```js
if (str !== 'korea') {
  str = str.toLowerCase();
  // 소문자로 변환한 str을 사용자 아이디로 가입 처리
}
```

`korea`는 조건을 통과하지 못하지만, 첫 글자에 켈빈 기호 `K`(U+212A)를 사용한 `Korea`는 원래 문자열이 `korea`와 다르므로 조건을 통과한다. 이후 `toLowerCase()`가 `K`를 `k`로 바꾸면 저장되는 값은 `korea`가 된다.

```js
const str = 'Korea';

console.log(str !== 'korea'); // true
console.log(str.toLowerCase()); // 'korea'
```

이 예시의 핵심은 **검증한 값과 저장하는 값이 다르다**는 점이다. 정규화와 대소문자 변환은 서로 다른 처리이며, JavaScript의 `toLowerCase()`는 소문자 변환이지 일반적인 Unicode case folding과 동일하지 않다. 따라서 시스템에서 사용할 문자열 형태와 허용할 문자를 정하고, 변환된 값을 기준으로 검증과 저장을 일관되게 처리해야 한다.

정규화 과정에서 변환될 수 있는 문자 목록은 [Unicode Normalization 참고 자료](https://appcheck-ng.com/wp-content/uploads/unicode_normalization.html)에서 확인할 수 있다.

## 참고 자료

- [When “Zoë” !== “Zoë”. Or why you need to normalize Unicode strings](https://withblue.ink/2019/03/11/why-you-need-to-normalize-unicode-strings.html)
- [ECMAScript: String.prototype.toLowerCase](https://tc39.es/ecma262/2025/multipage/text-processing.html#sec-string.prototype.tolowercase)
