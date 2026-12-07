---
title: "[KF-39] Fuzzing-101 / Exercise 1 ( CVE-2019-13288 )"
slug: "fuzzing-101-exercise-1"
category: "Knights Frontier"
subcategory: "Fuzzing-101"
tags: [Fuzzing, Xpdf]
visibility: public
draft: false
publishedDate: 2026-03-30
---

## 개요

- **실습 대상:** Xpdf 3.02
- **관련 CVE:** CVE-2019-13288

Xpdf 4.01.01 버전에서 Parser.cc의 " Parser::getObj() " 함수가 생성된 파일을 통해 무한 재귀에 빠질 수 있는 취약점이다

이 취약점은 공격자가 원격으로 DOS 공격을 유발할 수 있다. CVE-2018-16646 와 비슷하다고 한다

실습에서 사용한 버전은 Xpdf 3.02이며, 위 CVE 설명은 Xpdf 4.01.01을 지칭한다. 이 실습에서 관찰한 충돌이 해당 CVE와 동일한지는 별도 검증이 필요하다.

## 환경 구축 및 빌드

```bash
sudo apt install build-essential
```

필수 도구들을 세트로 깔아주는 명령어이다. 아래의 도구들이 깔린다

*   **gcc / g++** : C와 C++ 코드를 기계어로 바꿔주는 컴파일러이다
*   **make** : 수많은 소스 파일을 어떤 순서로 빌드할지 관리하는 **빌드 자동화 도구**이다 ( ' ./configure ' 후에 make 명령어를 칠 수 있는 이유이다 )
*   **libc6-dev** : C 언어의 표준 라이브러리와 헤더 파일이다
*   **dpkg-dev** : 데비안 패키지를 생성하고 관리하는 도구이다 

### Xpdf 다운로드

```bash
wget https://dl.xpdfreader.com/old/xpdf-3.02.tar.gz
tar -xvzf xpdf-3.02.tar.gz
```

### Xpdf 빌드

```bash
cd xpdf-3.02
sudo apt update && sudo apt install -y build-essential gcc
./configure --prefix="$HOME/fuzzing_xpdf/install/"
make
make install
```

### 샘플 PDF 다운로드와 빌드 확인

빌드한 프로그램을 확인하기 위해 샘플 PDF를 내려받는다.

```bash
cd $HOME/fuzzing_xpdf
mkdir pdf_examples && cd pdf_examples
wget https://github.com/mozilla/pdf.js-sample-files/raw/master/helloworld.pdf
wget http://www.africau.edu/images/default/sample.pdf
wget https://www.melbpc.org.au/wp-content/uploads/2017/10/small-example-pdf-file.pdf
```

`pdfinfo` 실행 파일로 샘플 PDF의 정보를 확인한다.

```bash
$HOME/fuzzing_xpdf/install/bin/pdfinfo -box -meta $HOME/fuzzing_xpdf/pdf_examples/helloworld.pdf
```

### 퍼징용 환경 변수 설정

```bash
export CC=$HOME/AFLplusplus/afl-cc
export CXX=$HOME/AFLplusplus/afl-c++
```

### 퍼징용 Xpdf 재빌드

```bash
cd $HOME/fuzzing_xpdf/xpdf-3.02/
make clean

./configure --prefix="$HOME/fuzzing_xpdf/install/"
make
make install
```

### 퍼징 실행

```bash
afl-fuzz -i $HOME/fuzzing_xpdf/pdf_examples/ -o $HOME/fuzzing_xpdf/out/ -s 123 -- $HOME/fuzzing_xpdf/install/bin/pdftotext @@ $HOME/fuzzing_xpdf/output

#
# -i : 입력용 샘플 PDF가 들어있는 폴더
# -o : 결과(Crash 등)가 저장될 폴더
# -s 123 : 난수 발생기의 시드를 지정한다. 실행 환경과 스케줄 등에 따라 결과가 항상 같지는 않다
# -- : 뒤쪽은 타겟 프로그램의 실행 명령어라는 의미이다
# @@ : AFL++가 변조한 PDF 파일을 넣을 위치
#
```

* * *

## 퍼징과 크래시 분석

![실습 화면 1](/images/fuzzing-101-exercise-1/image-1.png)

Fuzzer 실행 결과

퍼저를 계속 돌리다가 saved crashes 부분의 숫자가 바뀌면서 crash가 발생하였다

![실습 화면 2](/images/fuzzing-101-exercise-1/image-2.png)

Crashes 발생

발생한 crash에 대한 정보는 $HOME/fuzzing\_xpdf/out 경로에서 확인 하였다

```text
id:000000,sig:11,src:001453,time:1053746,execs:713935,op:havoc,rep:3
```

이게 진짜로 crash를 발생시키는지 아래의 명령어로 확인해보았다

```bash
$HOME/fuzzing_xpdf/install/bin/pdftotext $HOME/fuzzing_xpdf/out/default/crashes/id:000000*
```

확인 결과 Segmentaion fault 오류가 발생하였다

```bash
gdb --args $HOME/fuzzing_xpdf/install/bin/pdftotext $HOME/fuzzing_xpdf/out/default/crashes/id:000000*
```

![실습 화면 3](/images/fuzzing-101-exercise-1/image-3.png)

gdb에서 실행시켜본 결과이다

이제 bt (Backtrace)를 입력하여 어디가 문제인지 찾아보았다

![실습 화면 4](/images/fuzzing-101-exercise-1/image-4.png)

위의 사진과 같은 호출 패턴이 반복되는 것을 확인 할 수 있었다

무한 재귀 때문에 스택 오버플로우가 발생하였었다

gdb의 #12번 라인을 보면 156번째 줄의 코드가 실행 되는 것을 볼 수 있다

그래서 문제가 발생한 함수인 makeStream을 찾아봤다

**#12**

![실습 화면 5](/images/fuzzing-101-exercise-1/image-5.png)

Parser::makeStream, Parser.cc : 156

**#13**

![실습 화면 6](/images/fuzzing-101-exercise-1/image-6.png)

Parser::getObj, Parser.cc : 94

**#14**

![실습 화면 7](/images/fuzzing-101-exercise-1/image-7.png)

XRef::fetch, XRef.cc : 823

**#15**

![실습 화면 8](/images/fuzzing-101-exercise-1/image-8.png)

Object::dictLookup, Object.h : 253

위와 같은 함수들이 재귀적으로 호출되어서 문제가 생겼다

그래서 반복 호출 횟수를 제한하는 방향으로 패치를 했다

* * *

## 실습에서 적용한 재귀 제한 패치

아래 코드는 실습에서 적용한 변경이며 공식 수정본으로 확인된 것은 아니다.

**\- Parser.cc에 패치 적용**

```cpp
Object *Parser::getObj(Object *obj, Guchar *fileKey,
		       CryptAlgorithm encAlgorithm, int keyLength,
		       int objNum, int objGen) {
  char *key;
  Stream *str;
  Object obj2;
  int num;
  DecryptStream *decrypt;
  GString *s, *s2;
  int c;

  if (recursion > 100) {
    error(-1, "Infinite recursion detected in Parser::getObj");
    return obj->initNull();
  }

  recursion++;

  // refill buffer after inline image data
  if (inlineImg == 2) {
    buf1.free();
    buf2.free();
    lexer->getObj(&buf1);
    lexer->getObj(&buf2);
    inlineImg = 0;
  }

  // array
  if (buf1.isCmd("[")) {
    shift();
    obj->initArray(xref);
    while (!buf1.isCmd("]") && !buf1.isEOF())
      obj->arrayAdd(getObj(&obj2, fileKey, encAlgorithm, keyLength,
			   objNum, objGen));
    if (buf1.isEOF())
      error(getPos(), "End of file inside array");
    shift();

  // dictionary or stream
  } else if (buf1.isCmd("<<")) {
    shift();
    obj->initDict(xref);
    while (!buf1.isCmd(">>") && !buf1.isEOF()) {
      if (!buf1.isName()) {
	error(getPos(), "Dictionary key must be a name object");
	shift();
      } else {
	key = copyString(buf1.getName());
	shift();
	if (buf1.isEOF() || buf1.isError()) {
	  gfree(key);
	  break;
	}
	obj->dictAdd(key, getObj(&obj2, fileKey, encAlgorithm, keyLength,
				 objNum, objGen));
      }
    }
    if (buf1.isEOF())
      error(getPos(), "End of file inside dictionary");
    // stream objects are not allowed inside content streams or
    // object streams
    if (allowStreams && buf2.isCmd("stream")) {
      if ((str = makeStream(obj, fileKey, encAlgorithm, keyLength,
			    objNum, objGen))) {
	obj->initStream(str);
      } else {
	obj->free();
	obj->initError();
      }
    } else {
      shift();
    }

  // indirect reference or integer
  } else if (buf1.isInt()) {
    num = buf1.getInt();
    shift();
    if (buf1.isInt() && buf2.isCmd("R")) {
      obj->initRef(num, buf1.getInt());
      shift();
      shift();
    } else {
      obj->initInt(num);
    }

  // string
  } else if (buf1.isString() && fileKey) {
    s = buf1.getString();
    s2 = new GString();
    obj2.initNull();
    decrypt = new DecryptStream(new MemStream(s->getCString(), 0,
					      s->getLength(), &obj2),
				fileKey, encAlgorithm, keyLength,
				objNum, objGen);
    decrypt->reset();
    while ((c = decrypt->getChar()) != EOF) {
      s2->append((char)c);
    }
    delete decrypt;
    obj->initString(s2);
    shift();

  // simple object
  } else {
    buf1.copy(obj);
    shift();
  }

  recursion--;
  return obj;
}
```

![실습 화면 9](/images/fuzzing-101-exercise-1/image-9.png)

패치 결과

패치결과 Segmentation 대신 Weird page 문구가 나온 것을 확인하였다

## 참고 자료

- [Fuzzing101 Exercise 1](https://github.com/antonio-morales/Fuzzing101/tree/main/Exercise%201)
- [Ubuntu CVE-2019-13288](https://ubuntu.com/security/CVE-2019-13288)
