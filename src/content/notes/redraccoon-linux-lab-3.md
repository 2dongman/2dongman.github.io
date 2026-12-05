---
title: "[RedRaccoon] Linux Lab (3) / file, tar, gzip, zip, 7z"
slug: "redraccoon-linux-lab-3"
category: "RedRaccoon"
subcategory: "Linux Lab"
tags: [Linux, RedRaccoon, command, archive]
visibility: public
draft: false
publishedDate: 2026-07-08
---

## file 명령어

`file`은 지정된 파일의 종류를 확인하는 명령어이다.

```sh
file [옵션] [파일명]
```

### file 주요 옵션

- `-b`: 파일 이름을 표시하지 않고 종류만 간략하게 출력한다.
- `-i`: 사람이 읽기 쉬운 설명 대신 MIME 타입을 출력한다.
- `-z`: 압축된 파일의 내용을 살펴본다.
- `-L`: 심볼릭 링크가 가리키는 파일의 종류를 확인한다.

## tar 명령어

`tar`는 여러 파일이나 디렉터리를 하나의 아카이브로 묶고 다시 풀 때 사용하는 명령어이다.

### 묶기 및 압축

```sh
# tar 아카이브 생성
tar -cvf 파일이름.tar 대상폴더

# tar로 묶고 gzip으로 압축
tar -zcvf 파일이름.tar.gz 대상폴더
```

### 풀기 및 압축 해제

```sh
# tar 아카이브 풀기
tar -xvf 파일이름.tar

# tar.gz 압축 해제
tar -zxvf 파일이름.tar.gz

# 지정한 디렉터리에 압축 해제
tar -zxvf 파일이름.tar.gz -C /풀고자하는/경로
```

### tar 주요 옵션

- `-c` (Create): 아카이브를 생성한다.
- `-x` (Extract): 아카이브를 푼다.
- `-v` (Verbose): 처리 과정을 자세히 출력한다.
- `-f` (File): 사용할 아카이브 파일 이름을 지정한다.
- `-z` (gzip): gzip으로 압축하거나 압축을 해제한다.

## gzip 명령어

`gzip`은 파일을 압축하는 명령어이다. 일반적으로 원본 파일을 압축한 `.gz` 파일로 대체한다.

```sh
gzip [옵션] [파일명]
gunzip [옵션] [파일명.gz]
```

`gzip`은 파일을 압축하고, `gunzip` 또는 `gzip -d`는 압축을 해제한다.

### gzip 주요 옵션

- `-d`: 압축을 해제한다.
- `-r`: 디렉터리 내부의 파일을 재귀적으로 처리한다.
- `-1` ~ `-9`: 압축 수준을 지정한다. `-1`은 빠르고 `-9`는 압축률을 높이는 쪽이며 기본값은 `-6`이다.
- `-l`: 압축 파일의 크기와 압축률 등을 확인한다.
- `-c`: 결과를 표준 출력으로 내보낸다. 이를 이용하면 원본을 유지하면서 압축 결과를 다른 파일에 저장할 수 있다.

## zip 명령어

`zip`은 파일과 디렉터리를 `.zip` 형식으로 압축하는 명령어이다.

```sh
zip [압축파일명.zip] [대상파일/폴더]

# 여러 파일 압축
zip files.zip file1.txt file2.pdf file3.jpg

# 디렉터리 전체 압축
zip -r my_folder.zip /path/to/my_folder
```

### zip 주요 옵션

- `-r`: 하위 디렉터리와 파일을 포함한다.
- `-P [비밀번호]`: 명령행에서 비밀번호를 지정한다.
- `-e`: 비밀번호를 대화형으로 입력한다.
- `-q`: 압축 과정의 메시지를 줄인다.

`-P`로 입력한 비밀번호는 명령 기록이나 프로세스 정보에 노출될 수 있으므로 주의한다.

### 압축 해제

```sh
# 현재 디렉터리에 압축 해제
unzip my_folder.zip

# 지정한 디렉터리에 압축 해제
unzip my_folder.zip -d /target/directory/
```

## 7z 파일

원문에서는 p7zip 패키지의 `7za` 명령어를 사용하여 `.7z` 파일을 만들고 압축을 해제한다.

### 압축

```sh
# 파일 압축
7za a 압축파일명.7z 대상파일명

# 디렉터리 압축
7za a 압축파일명.7z 대상폴더명
```

### 압축 해제

```sh
# 현재 디렉터리에 압축 해제
7za x 압축파일명.7z

# 지정한 디렉터리에 압축 해제
7za x 압축파일명.7z -o경로
```

`-o` 옵션과 경로 사이에는 공백을 넣지 않는다. 예를 들어 `7za x myarchive.7z -o/home/user/documents`와 같이 사용한다.
