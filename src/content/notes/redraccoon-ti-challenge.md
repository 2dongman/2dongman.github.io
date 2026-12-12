---
title: "[KF-26]REDRACCOON TI 실전 추적 챌린지"
slug: "redraccoon-ti-challenge"
category: "Knights Frontier"
subcategory: "기타"
tags: [RedRaccoon, Threat Intelligence, OSINT]
visibility: public
draft: false
publishedDate: 2025-12-30
updatedDate: 2026-02-06
---

## 미션 개요

미션 설명: 레드라쿤 TI 챌린지를 기반으로 공격자 인프라 분석 및 IOC 정리를 수행하는 실전형 미션입니다.

미션 목표: 피싱 기반 공격 인프라 분석, IOC 도출, 간단한 TI 분석 산출물 작성

수행 과정:

1) 피싱 이메일 분석

2) 인프라(OSINT) pivot

3) IOC 정리

4) CTF 해결

5) 간단한 분석 보고서 생성

산출물: WARGAME , 기술블로그 / 분석문등

보상: 레드라쿤 채널에 리포트 제(출시 bhpt,pnt 강의 쿠폰 제공)

최소 인원: 1명

예상 기간: 2주

참고 링크: [https://discord.com/invite/8kFPCWKBe9](https://discord.com/invite/8kFPCWKBe9) 공지사항

레드라쿤 CTF 사이트

[https://ctf.redraccoon.kr/challenges](https://ctf.redraccoon.kr/challenges)

## 피싱 메일 분석

![피싱메일 원본 사진](/images/notes/redraccoon-ti-challenge/image-1.png "피싱메일 원본 사진")

메일에 있는 링크를 눌러보면 피싱사이트( [http://vpn.racooncoin.site/](http://vpn.racooncoin.site/) )로 이동을 하게 된다. 피싱사이트의 도메인은 영어 철자가 다르게 되어있다.

이러한 공격기법을 **Typosquatting**( 사용자가 웹 브라우저에 주소를 입력할 때 발생하는 오타(Typo)를 이용해 가짜 사이트로 유도하는 사이버 공격 기법입니다. ) 이라고 부른다.

그리고 다음과 같은 방법으로 사용자의 Credential을 모으는 공격을 **Credential Harvesting** 이라고 부른다.

## 피싱 사이트 분석

![피싱 사이트](/images/notes/redraccoon-ti-challenge/image-2.png "피싱 사이트")

VPN접속을 누를 경우 **'연결 중...'** 이 뜨고, [https://www.raccooncoin.site](https://www.raccooncoin.site) 로 이동하게 된다.

**피싱 사이트 HTML**

```html
<script>
      document.getElementById('year').textContent = new Date().getFullYear();

      const form = document.getElementById('vpn-form');
      const submitBtn = document.getElementById('submitBtn');
      const demoBtn = document.getElementById('demoBtn');
      const result = document.getElementById('result');

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = '연결 중...';
        result.style.display = 'none';

        window.location.href = 'http://140.238.194.224';

        setTimeout(() => {
          window.location.href = 'https://www.raccooncoin.site';
        }, 3000);
      });

</script>
```

피싱 사이트의 html 코드를 보면 **140.238.194.224**로 이동하고, 3초 뒤에 **raccooncoin.site**로 이동된다.

## 인프라 조사

![nmap 포트 스캔 결과](/images/notes/redraccoon-ti-challenge/image-3.png "nmap 포트 스캔 결과")

8081포트가 열려있어서 http://140.238.194.224:8081 에 접속해보았다.

![8081 포트 접속 사진](/images/notes/redraccoon-ti-challenge/image-4.png "8081 포트 접속 사진")

접속해서 `raccooncoin_info.zip` 파일을 다운로드 가능하다.

![DB 파일](/images/notes/redraccoon-ti-challenge/image-5.png "DB 파일")

zip 파일 안에 존재하는 DB 파일이다.

![사칭 Linkedin 계정](/images/notes/redraccoon-ti-challenge/image-6.png "사칭 Linkedin 계정")

사칭 Linkedin 계정이다. `plan.txt` 파일(어떻게 피싱을 진행할지 적어놓은 파일이다.)을 통해 알아냈다.

**tech lead**를 **teach lead**로 바꿔서 등록했다.

Github repository는 raccooncoin 이라고 검색하면 나온다

`git clone` 후에 `git log`를 통해 커밋 로그를 확인해보았다.

![commit log](/images/notes/redraccoon-ti-challenge/image-7.png "commit log")

github는 UTC를 사용하기 때문에, commit log를 통해 UTC보다 5시간 느린 지역이라는 것 추측가능 하였다.

미국 동부 or 남미쪽이고, 문제를 통해 콜롬비아인것 확인하였다.

![commit log (1)](/images/notes/redraccoon-ti-challenge/image-8.png "commit log (1)")

![commit log (2)](/images/notes/redraccoon-ti-challenge/image-9.png "commit log (2)")

## 접속 및 추가 분석

`git log -p`로 커밋 로그를 확인하였다. openssh private key를 확인할 수 있었다.

이것을 활용해서 ssh에 접속하였다.

```text
ssh -i ~/id_ed25518 spark@140.238.194.224
passkey : SSH@@RACOONCOIN!@#
```

id_ed25518이라는 openssh key를 저장한 파일을 만들고, 위의 명령어를 사용하여 접속하였다.

이후 flag 파일이 확인 가능하였다.

flag 파일은 .flag.txt이기 때문에 단순히 ls가 아니라 ls -al로 세부정보를 조회해야 확인이 가능했다.

![.bashrc 파일](/images/notes/redraccoon-ti-challenge/image-10.png ".bashrc 파일")

.bashrc 파일을 열어보면 C2 서버의 IP가 158.180.x.x인 것을 알 수 있다.

.onion 주소는 다크웹내에서만 접속 가능한 주소라고 한다.

![netstat](/images/notes/redraccoon-ti-challenge/image-11.png "netstat")

`netstat` 명령어를 활용하여 활성화 되어있는 네트워크들을 확인하였다.

이전의 사진을 통해 158.180.6.169가 C2 서버의 IP인 것을 찾았다.

![다크웹 접속화면](/images/notes/redraccoon-ti-challenge/image-12.png "다크웹 접속화면")

다크웹 주소에 접속한 뒤 왼쪽 위의 Navigation을 통해 Dashboard에 들어온 화면이다.

공격 어드민 패널을 확인하였다.

![Quick Artifacts](/images/notes/redraccoon-ti-challenge/image-13.png "Quick Artifacts")

위의 Quick Artifacts 중 stolen_payment_records.csv 을 열어보면 Flag 값을 확인 할 수 있다.

![stolen_payment_records.csv](/images/notes/redraccoon-ti-challenge/image-14.png "stolen_payment_records.csv")

## 결과와 해시 확인

그리고 `ransom_loader_v2.exe`라는 랜섬웨어 바이너리 파일을 확인 할 수있다.

해시값을 확인하기 위해 두가지 방법을 사용해보았다.

1. 링크를 복사한 후, Virustotal 사이트를 활용하여 SHA256 해시값을 확인 가능했다.

![랜섬웨어 바이너리 해시값](/images/notes/redraccoon-ti-challenge/image-15.png "랜섬웨어 바이너리 해시값")

2. 파일을 다운로드 후 certutil 명령어를 활용하여 확인하는 방법을 사용했다.

![랜섬웨어 바이너리 해시값](/images/notes/redraccoon-ti-challenge/image-16.png "랜섬웨어 바이너리 해시값")

![문제 해결 사진](/images/notes/redraccoon-ti-challenge/image-17.png "문제 해결 사진")
