---
title: "[보안] ELF 구조 / readelf"
slug: "elf-readelf"
category: "보안"
subcategory: "시스템 보안"
tags: [ELF, Linux]
visibility: public
draft: false
publishedDate: 2026-03-24
---

ELF (Executable and Linkable Format)는 유닉스 계열 운영체제에서 사용되는 표준 바이너리 파일 포맷이다

리눅스의 기본 실행 파일 형식으로 널리 활용된다

## ELF 파일 유형

대표적인 파일 유형은 네 가지이다.

\- 실행 파일 : 독립적으로 실행 가능한 바이너리 파일

\- 오브젝트 파일 : 다른 오브젝트 파일과 링크되어야 실행 가능

\- 공유 라이브러리 : 동적 라이브러리를 의미

\- 코어 덤프 : 프로세스의 메모리 상태를 저장하는 파일

## 헤더와 테이블

ELF 헤더는 파일의 기본 정보를 담으며, 파일 종류에 따라 프로그램 헤더 테이블과 섹션 헤더 테이블이 포함된다.

\- ELF Header : ELF 파일의 시작 부분에 위치, 파일의 구조 및 속성을 정의하는 역할

\- Program header table : 실행 가능한 파일에서 메모리에 적재해야할 세그먼트 정보를 포함

\- Section header table : 링킹과 재배치 정보를 가지는 섹션을 포함

### 섹션 (Section)

링커(Linker)가 사용하며, 실행 파일을 구성하는 코드, 데이터, 심볼 테이블 등을 포함하는 세부적인 논리적 단위임

`.text`, `.rodata`, `.data` 하나하나가 다 섹션이다

### 세그먼트 (Segment)

파일 실행 시 운영체제가 메모리에 적재하는 데이터의 논리적 단위이다

적재 가능한 세그먼트는 코드나 데이터 등을 메모리에 매핑하는 단위이다. 스택은 실행 환경에서 별도로 마련되며, GNU_STACK 프로그램 헤더는 스택의 실행 권한을 표시할 수 있다.

하나의 세그먼트는 **여러 개의 섹션을 포함**할 수 있다

예를 들어, 운영체제가 ELF 파일 형식으로 이루어진 파일을 실행하기 위해 메모리에 올렸을때, `.text`, `.rodata`를 하나하나 메모리에 올리는 것이 아니라 LOAD 라는 세그먼트 단위로 묶어서 올린다

## ELF 헤더 구조

아래는 ELF 헤더의 필드를 설명하기 위한 개념도이다. `ElfN_*`은 32비트 또는 64비트에 대응하는 형식을 나타내는 표기이며, 아래 조각은 그대로 컴파일하는 실행 예제가 아니다. 실제 타입 이름은 환경의 ELF 헤더 정의를 확인한다.

```c
#define EI_NIDENT 16
typedef struct {
    unsigned char e_ident[EI_NIDENT]; /* Magic number and other info */
    ElfN_Half e_type;                 /* Object file type */
    ElfN_Half e_machine;              /* Architecture */
    ElfN_Word e_version;              /* Object file version */
    ElfN_Addr e_entry;                /* Entry point virtual address */
    ElfN_Off e_phoff;                 /* Program header table file offset */
    ElfN_Off e_shoff;                 /* Section header table file offset */
    ElfN_Word e_flags;                /* Processor-specific flags */
    ElfN_Half e_ehsize;               /* ELF header size in bytes */
    ElfN_Half e_phentsize;            /* Program header table entry size */
    ElfN_Half e_phnum;                /* Program header entry count */
    ElfN_Half e_shentsize;            /* Section header table entry size */
    ElfN_Half e_shnum;                /* Section header table entry count */
    ElfN_Half e_shstrndx;             /* Section header string table index */
} Elf32_Ehdr;
```

위의 내용은 ELF header의 구조이다

ELF 파일의 매직 넘버는 4바이트로 " 0x7f, 0x45(E), 0x4c(L), 0x46(F) " 값이 할당된다

## readelf 사용법

```bash
$ readelf [옵션] 파일명
#
# Option 설명
# -h : ELF 헤더 정보
# -l : 프로그램 헤더 정보
# -s : 심볼 테이블 정보
# -S : 섹션 헤더 정보
#
```

readelf 명령어를 사용하여 ELF 파일의 구조 정보를 쉽게 볼 수 있다

이 명령어를 사용하여 값을 쓸 수 있는 섹션이 어디인지, 권한이 있는지 확인 가능하다

출처 : [https://bnzn2426.tistory.com/82](https://bnzn2426.tistory.com/82)

## 참고 자료

- [GNU readelf 공식 문서](https://sourceware.org/binutils/docs/binutils/readelf.html)
