---
title: "[보안] 침투 기법 (Harvesting, Stuffing, Supply Chain, Drive-by)"
slug: "intrusion-techniques"
category: "보안"
subcategory: "기타"
tags: [Security]
visibility: public
draft: false
publishedDate: 2025-12-30
---

## 1. Credential Harvesting

Credential Harvesting은 사용자 ID, 비밀번호, 이메일, API 키 등 인증 정보를 수집하는 공격이다. 피싱 사이트, 악성 소프트웨어, 사회 공학 기법 등을 이용할 수 있다. 수집한 정보는 직접 사용하거나 판매할 수 있다.

## 2. Credential Stuffing

Credential Stuffing은 다른 서비스에서 유출된 사용자 이름과 비밀번호의 조합을 이용해 로그인을 시도하는 공격이다. 여러 사이트에서 같은 인증 정보를 재사용하는 경우를 노린다. 자동화 도구로 많은 계정 조합을 시도할 수 있다.

임의의 비밀번호를 추측하는 공격과 달리 기존에 유출된 조합을 사용하지만, 다른 서비스에서도 유효할지는 비밀번호 재사용 여부 등에 달려 있다.

## 3. Supply Chain Compromise (공급망 침해)

공급망 침해는 대상이 사용하는 소프트웨어나 서비스의 개발·배포 과정을 침해하여 최종 대상에 접근하는 공격이다.

예를 들어 오픈소스 의존성에 악성 코드를 삽입하거나 업데이트 서버를 침해해 업데이트 파일에 악성 코드를 숨길 수 있다. SolarWinds 사건은 정상 업데이트에 백도어가 포함되어 배포된 사례이다.

## 4. Drive-by Compromise

Drive-by Compromise는 사용자가 침해된 웹사이트에 방문했을 때 브라우저나 플러그인 등의 취약점 또는 악성 콘텐츠를 통해 공격을 받는 기법이다. Drive-by Download는 방문 과정에서 악성 파일을 내려받게 하는 방식이다.

예를 들어 공격자가 취약한 웹사이트에 악성 스크립트를 삽입할 수 있다. 파일이 자동으로 실행되거나 감염까지 이어지는지는 대상 환경의 취약점과 보안 설정 등 공격 조건에 따라 달라진다.

## 관련 글

- [[KF-26]REDRACCOON TI 실전 추적 챌린지](https://2dongman.tistory.com/3) (보호된 글)

## 참고 자료

- [MITRE ATT&CK: Credential Stuffing](https://attack.mitre.org/techniques/T1110/004/)
- [MITRE ATT&CK: Supply Chain Compromise](https://attack.mitre.org/techniques/T1195/)
