---
title: "[KF-39] Fuzzing-101 / Exercise 2 ( CVE-2009-3895 / CVE-2012-2836)"
slug: "fuzzing-101-exercise-2"
category: "Knights Frontier"
subcategory: "Fuzzing-101"
tags: [Fuzzing, libexif]
visibility: public
draft: false
publishedDate: 2026-04-06
---

## 개요

- **실습 대상:** libexif 0.6.14
- **관련 CVE:** CVE-2009-3895, CVE-2012-2836

CVE-2009-3895 : heap-based 버퍼 오버 플로우 취약점. 잘못된 EXIF 이미지를 통해 임의의 코드를 실행할 수 있는 위험이 있다

CVE-2012-2836 : Out-of-bounds Read 취약점. 조작된 태그를 가진 이미지를 통해 프로그램이 죽거나(Dos) 민감한 정보가 유출 될 수 있다

EXIF(Exchangeable Image File Format)는 주로 JPEG, TIFF 등 이미지 파일에 저장되는 메타데이터 형식이다. 카메라 정보, 촬영 설정, 위치 및 시간 등 여러 데이터를 담을 수 있다.

libexif 라이브러리는 프로그램이 이 태그 정보를 읽을 수 있도록 돕는다. 태그 값은 사용자가 조작할 수 있으므로 이를 처리하는 과정에서 취약점이 발생할 수 있다.

* * *

실습 대상은 libexif 0.6.14이다. CVE 설명에서 언급되는 버전과 실습에서 관찰한 충돌의 관계는 각각 확인해야 한다.

## 환경 구축 및 빌드

### libexif 다운로드와 빌드

```bash
wget https://github.com/libexif/libexif/archive/refs/tags/libexif-0_6_14-release.tar.gz
tar -xzvf libexif-0_6_14-release.tar.gz
```

다운로드한 libexif를 빌드하고 설치한다.

```bash
cd libexif-libexif-0_6_14-release/

# Exercise 1 보다 복잡한 빌드 시스템을 사용해서 다른 도구들이 필요하다
sudo apt-get install autopoint libtool gettext libpopt-dev

# 구성 파일 생성 
autoreconf -fvi

# 설치 경로를 현재 작업 디렉토리의 install 폴더로 지정
./configure --enable-shared=no --prefix="$HOME/fuzzing_libexif/install/"

# 컴파일
make
make install
```

### exif 도구 다운로드와 빌드

libexif는 라이브러리이므로 이를 사용하는 `exif` 프로그램도 설치한다.

```bash
cd $HOME/fuzzing_libexif
wget https://github.com/libexif/exif/archive/refs/tags/exif-0_6_15-release.tar.gz
tar -xzvf exif-0_6_15-release.tar.gz
```

다운로드한 `exif`를 빌드하고 설치한다.

```bash
cd exif-exif-0_6_15-release/
autoreconf -fvi

#
# PKG_CONFIG_PATH=$HOME/fuzzing_libexif/install/lib/pkgconfig
# 이 명령어가 첫번째 make 결과물을 찾도록 해준다
#
./configure --enable-shared=no --prefix="$HOME/fuzzing_libexif/install/" PKG_CONFIG_PATH=$HOME/fuzzing_libexif/install/lib/pkgconfig
make
make install
```

### exif 실행과 샘플 이미지 확인

```bash
$HOME/fuzzing_libexif/install/bin/exif
```

테스트할 이미지를 내려받는다.

```bash
cd $HOME/fuzzing_libexif
wget https://github.com/ianare/exif-samples/archive/refs/heads/master.zip
unzip master.zip
```

샘플 이미지를 `exif`로 읽는다.

```bash
$HOME/fuzzing_libexif/install/bin/exif $HOME/fuzzing_libexif/exif-samples-master/jpg/Canon_40D_photoshop_import.jpg
```

### 퍼징용 빌드 설정

```bash
# 현재 사용하는 LLVM 버전이 다르기 때문에 확인
ls /usr/bin/llvm-config*

# 아래 명령은 지정된 install 디렉터리를 삭제한다. 경로와 필요한 파일을 확인한 뒤 사용한다.
rm -r $HOME/fuzzing_libexif/install
cd $HOME/fuzzing_libexif/libexif-libexif-0_6_14-release/
make clean
# 이 실습에서 설정한 LLVM 버전은 18이다
export LLVM_CONFIG="llvm-config-18"
CC=afl-clang-lto ./configure --enable-shared=no --prefix="$HOME/fuzzing_libexif/install/"
make
make install
```

```bash
cd $HOME/fuzzing_libexif/exif-exif-0_6_15-release
make clean
export LLVM_CONFIG="llvm-config-18"
CC=afl-clang-lto ./configure --enable-shared=no --prefix="$HOME/fuzzing_libexif/install/" PKG_CONFIG_PATH=$HOME/fuzzing_libexif/install/lib/pkgconfig
make
make install
```

### 퍼징 실행

```bash
afl-fuzz -i $HOME/fuzzing_libexif/exif-samples-master/jpg/ -o $HOME/fuzzing_libexif/out/ -s 123 -- $HOME/fuzzing_libexif/install/bin/exif @@
```

퍼징을 시작할 때 아래 오류가 발생했다. 표시된 `core_pattern` 변경은 시스템 전체의 코어 덤프 처리에 영향을 주므로 실습 환경에서 기존 설정을 확인한 뒤 적용하고, 실습 후 복원한다.

```text
[-] Your system is configured to send core dump notifications to an
    external utility. This will cause issues: there will be an extended delay
    between stumbling upon a crash and having this information relayed to the
    fuzzer via the standard waitpid() API.
    If you're just experimenting, set 'AFL_I_DONT_CARE_ABOUT_MISSING_CRASHES=1'.

    To avoid having crashes misinterpreted as timeouts, please
    temporarily modify /proc/sys/kernel/core_pattern, like so:
	
    # 아래의 명령어를 사용하면 해결된다
    echo core | sudo tee /proc/sys/kernel/core_pattern

[-] PROGRAM ABORT : Pipe at the beginning of 'core_pattern'
         Location : check_crash_handling(), src/afl-fuzz-init.c:2653
         
# 리눅스 시스템은 프로그램에서 Crash가 나면 원인 분석을 위해 Core Dump라는 파일을 생성한다
# 현대의 리눅스들은 이 파일을 바로 생성하지 않고, apport 같은 외부 오류 보고 도구로 먼저 보낸다
# 하지만 AFL++ 1초에 수천번씩 프로그램을 실행하기 때문에, 크래시 생길때마다 apport하면 문제가 생긴다
# 실습에서는 위 명령으로 core_pattern을 일시적으로 변경했다.
```

* * *

## 퍼징과 크래시 분석

![실습 화면 1](/images/fuzzing-101-exercise-2/image-1.png)

Fuzzer 실행 결과

이클립스로 crash 파일을 분석했다

![실습 화면 2](/images/fuzzing-101-exercise-2/image-2.png)

Call Stack

위의 사진은 Call Stack에 대한 사진이다

컴퓨터가 함수를 실행할 때 지금 어디를 실행 중인지, 그리고 이 함수가 끝나면 어디로 돌아가야 하는지 기록해둔 것이다

사진속의 스택은 프로그램에서 Crash가 발생한 순간의 Call Stack이다

아래부터 스택이 쌓였기 때문에 최근에 실행한 위쪽 함수부터 분석해 나가면 된다

결론적으로 아래에서 위로 올라갈수록 Crash가 발생한 부분과 가까워지기 때문에, 위에서부터 분석해나가면 된다

**exif\_mnote\_data\_canon\_load()**

```cpp
static void
exif_mnote_data_canon_load (ExifMnoteData *ne,
	const unsigned char *buf, unsigned int buf_size)
{
	ExifMnoteDataCanon *n = (ExifMnoteDataCanon *) ne;
	ExifShort c;
	unsigned int i, o, s;

	if (!n || !buf || !buf_size || (buf_size < 6 + n->offset + 2)) return;

	/* Read the number of entries and remove old ones. */
	c = exif_get_short (buf + 6 + n->offset, n->order);
	exif_mnote_data_canon_clear (n);

	/* Parse the entries */
	for (i = 0; i < c; i++) {
		o = 6 + 2 + n->offset + 12 * i;
	  if (o + 8 > buf_size) return;

		n->count = i + 1;
		n->entries = exif_mem_realloc (ne->mem, n->entries,
				sizeof (MnoteCanonEntry) * (i+1));
		memset (&n->entries[i], 0, sizeof (MnoteCanonEntry));
	  n->entries[i].tag        = exif_get_short (buf + o, n->order);
	  n->entries[i].format     = exif_get_short (buf + o + 2, n->order);
	  n->entries[i].components = exif_get_long (buf + o + 4, n->order);
	  n->entries[i].order      = n->order;

	  /*
	   * Size? If bigger than 4 bytes, the actual data is not
	   * in the entry but somewhere else (offset).
	   */
	  s = exif_format_get_size (n->entries[i].format) * n->entries[i].components;
		if (!s) return;
		o += 8;
		if (s > 4) o = exif_get_long (buf + o, n->order) + 6;
		if (o + s > buf_size) return;

		/* Sanity check */
		n->entries[i].data = exif_mem_alloc (ne->mem, sizeof (char) * s);
		if (!n->entries[i].data) return;
		n->entries[i].size = s;
        
        /* Crash 발생 부분 */
		memcpy (n->entries[i].data, buf + o, s);
	}
}
```

위의 함수에서 마지막 memcpy 과정에서 Crash가 발생했다

```cpp
/*
* Size? If bigger than 4 bytes, the actual data is not
* in the entry but somewhere else (offset).
*/
s = exif_format_get_size (n->entries[i].format) * n->entries[i].components;
if (!s) return;
o += 8;
if (s > 4) o = exif_get_long (buf + o, n->order) + 6;
if (o + s > buf_size) return;

/* Sanity check */
n->entries[i].data = exif_mem_alloc (ne->mem, sizeof (char) * s);
if (!n->entries[i].data) return;
n->entries[i].size = s;

/* Crash 발생 부분 */
memcpy (n->entries[i].data, buf + o, s);
```

중요한 부분은 위쪽의 함수 부분이다

buf : 파일에서 읽어온 데이터가 담긴 메모리 주소

buf\_size : 읽어온 메모리가 실제로 몇 바이트인지 알려준다

o : offset, 데이터의 시작 위치

s : size, 몇 글자(바이트)를 읽을 지 알려준다

o + s : 데이터를 다 읽었을 때 도착할 지점

**\- 정상적인 경우**

```cpp
if (o + s > buf_size) return;
```

o + s 가 읽어온 메모리의 실제 크기인 buf\_size 보다 크다면, 더 읽을 내용이 없기 때문에 함수를 종료한다

**\- Crash 발생하는 경우**

o는 unsigned int 로 32비트 크기의 숫자이다

만약, o를 최대치에 가까운 값으로 설정하여 o+s의 값에서 정수오버플로우가 발생하면, 아주 작은 숫자로 바뀔 수 있다

그럴 경우 위의 if문 로직을 통과하면서 memcpy로 이상한 주소값의 내용을 읽어오면서 Crash가 발생한 것이다

* * *

## 실습에서 검토한 수정 방안

아래 경계 검사는 실습에서 검토한 예시이며, 해당 CVE의 공식 수정 전체를 재현하거나 검증한 것은 아니다.

```cpp
if (o + s > buf_size) return;
```

기존의 이 조건문의 로직을 오버플로우도 감지하도록 수정하면 된다

```cpp
sum = o+s
if (sum < o ||o + s > buf_size) return;
```

위의 코드처럼 sum을 만드는 방식뿐만 아니라, 아래의 뺄셈 방식으로도 개선이 가능하다고 한다

```cpp
// o가 이미 buf_size를 넘었거나, 
// 남은 공간(buf_size - o)이 s보다 작다면 (즉, o + s > buf_size라면)
if (o > buf_size || s > buf_size - o) {
    return;
}
```

## 참고 자료

- [Fuzzing101 Exercise 2](https://github.com/antonio-morales/Fuzzing101/tree/main/Exercise%202)
- [NVD CVE-2009-3895](https://nvd.nist.gov/vuln/detail/CVE-2009-3895)
- [NVD CVE-2012-2836](https://nvd.nist.gov/vuln/detail/CVE-2012-2836)
