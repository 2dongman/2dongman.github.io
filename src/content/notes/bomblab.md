---
title: "[KF-50] BombLab 올클리어 & 바이너리 패치 수행"
slug: "bomblab"
category: "Knights Frontier"
subcategory: "기타"
tags: [BombLab, GDB]
visibility: public
draft: false
publishedDate: 2026-03-18
updatedDate: 2026-03-19
---

- **file bomb**

<details>
<summary>더보기</summary>

bomb: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 2.6.24, BuildID[sha1]=11c83ac9c51d3036cf2669235060f17e2cd0400b, with debug_info, not stripped

</details>

ELF 실행파일이고, x86-64 아키텍처인것을 확인하였다

우선 gdb는 기본으로 at&t 문법을 사용하기 때문에, 분석에 용이하기 위해 intel 문법으로 교체해주었다

```text
set disassembly-flavor intel
```

![info func](/images/notes/bomblab/screen-1.png "info func")

info func로 함수 심볼이 뭐가 있는지 확인하였다

phase가 1~6 까지 있는 것을 보니, 이 심볼들을 확인해보면 될 것 같다

그리고 secret_phase가 존재하는 것을 보니 이스터에그 같은게 있는 것 같다

근데 main 함수 심볼이 존재하지 않아서 _start를 disassemble 해보았다

```text
(gdb) disassemble _start
Dump of assembler code for function _start:
   0x0000000000400c90 <+0>:     xor    ebp,ebp
   0x0000000000400c92 <+2>:     mov    r9,rdx
   0x0000000000400c95 <+5>:     pop    rsi
   0x0000000000400c96 <+6>:     mov    rdx,rsp
   0x0000000000400c99 <+9>:     and    rsp,0xfffffffffffffff0
   0x0000000000400c9d <+13>:    push   rax
   0x0000000000400c9e <+14>:    push   rsp
   0x0000000000400c9f <+15>:    mov    r8,0x4022a0
   0x0000000000400ca6 <+22>:    mov    rcx,0x402210
   0x0000000000400cad <+29>:    mov    rdi,0x400da0
   0x0000000000400cb4 <+36>:    call   0x400b70 <__libc_start_main@plt>
   0x0000000000400cb9 <+41>:    hlt
   0x0000000000400cba <+42>:    nop
   0x0000000000400cbb <+43>:    nop
End of assembler dump.
```

\<__libc_start_main@plt> 를 호출하기 전에, rdi 레지스터에 0x400da0을 넣어주는 것으로 보아 main 함수의 주소값을 확인할 수 있었다

하지만 이 문제에서는 main의 심볼을 삭제한 것은 아니기 때문에 info를 통해서도 확인이 가능하였다

```text
(gdb) info address main
Symbol "main" is a function at address 0x400da0.
```

---

## main

```text
(gdb) disassemble main
Dump of assembler code for function main:
   0x0000000000400da0 <+0>:     push   rbx
   0x0000000000400da1 <+1>:     cmp    edi,0x1
   0x0000000000400da4 <+4>:     jne    0x400db6 <main+22>
   0x0000000000400da6 <+6>:     mov    rax,QWORD PTR [rip+0x20299b]        # 0x603748 <stdin@@GLIBC_2.2.5>
   0x0000000000400dad <+13>:    mov    QWORD PTR [rip+0x2029b4],rax        # 0x603768 <infile>
   0x0000000000400db4 <+20>:    jmp    0x400e19 <main+121>
   0x0000000000400db6 <+22>:    mov    rbx,rsi
   0x0000000000400db9 <+25>:    cmp    edi,0x2
   0x0000000000400dbc <+28>:    jne    0x400df8 <main+88>
   0x0000000000400dbe <+30>:    mov    rdi,QWORD PTR [rsi+0x8]
   0x0000000000400dc2 <+34>:    mov    esi,0x4022b4
   0x0000000000400dc7 <+39>:    call   0x400c10 <fopen@plt>
   0x0000000000400dcc <+44>:    mov    QWORD PTR [rip+0x202995],rax        # 0x603768 <infile>
   0x0000000000400dd3 <+51>:    test   rax,rax
   0x0000000000400dd6 <+54>:    jne    0x400e19 <main+121>
   0x0000000000400dd8 <+56>:    mov    rcx,QWORD PTR [rbx+0x8]
   0x0000000000400ddc <+60>:    mov    rdx,QWORD PTR [rbx]
   0x0000000000400ddf <+63>:    mov    esi,0x4022b6
   0x0000000000400de4 <+68>:    mov    edi,0x1
   0x0000000000400de9 <+73>:    call   0x400c00 <__printf_chk@plt>
   0x0000000000400dee <+78>:    mov    edi,0x8
   0x0000000000400df3 <+83>:    call   0x400c20 <exit@plt>
   0x0000000000400df8 <+88>:    mov    rdx,QWORD PTR [rsi]
   0x0000000000400dfb <+91>:    mov    esi,0x4022d3
   0x0000000000400e00 <+96>:    mov    edi,0x1
   0x0000000000400e05 <+101>:   mov    eax,0x0
   0x0000000000400e0a <+106>:   call   0x400c00 <__printf_chk@plt>
   0x0000000000400e0f <+111>:   mov    edi,0x8
   0x0000000000400e14 <+116>:   call   0x400c20 <exit@plt>
   0x0000000000400e19 <+121>:   call   0x4013a2 <initialize_bomb>
   0x0000000000400e1e <+126>:   mov    edi,0x402338
   0x0000000000400e23 <+131>:   call   0x400b10 <puts@plt>
   0x0000000000400e28 <+136>:   mov    edi,0x402378
   0x0000000000400e2d <+141>:   call   0x400b10 <puts@plt>
   0x0000000000400e32 <+146>:   call   0x40149e <read_line>
   0x0000000000400e37 <+151>:   mov    rdi,rax
   0x0000000000400e3a <+154>:   call   0x400ee0 <phase_1>
   0x0000000000400e3f <+159>:   call   0x4015c4 <phase_defused>
   0x0000000000400e44 <+164>:   mov    edi,0x4023a8
   0x0000000000400e49 <+169>:   call   0x400b10 <puts@plt>
   0x0000000000400e4e <+174>:   call   0x40149e <read_line>
   0x0000000000400e53 <+179>:   mov    rdi,rax
   0x0000000000400e56 <+182>:   call   0x400efc <phase_2>
   0x0000000000400e5b <+187>:   call   0x4015c4 <phase_defused>
   0x0000000000400e60 <+192>:   mov    edi,0x4022ed
   0x0000000000400e65 <+197>:   call   0x400b10 <puts@plt>
   0x0000000000400e6a <+202>:   call   0x40149e <read_line>
   0x0000000000400e6f <+207>:   mov    rdi,rax
   0x0000000000400e72 <+210>:   call   0x400f43 <phase_3>
   0x0000000000400e77 <+215>:   call   0x4015c4 <phase_defused>
   0x0000000000400e7c <+220>:   mov    edi,0x40230b
   0x0000000000400e81 <+225>:   call   0x400b10 <puts@plt>
   0x0000000000400e86 <+230>:   call   0x40149e <read_line>
   0x0000000000400e8b <+235>:   mov    rdi,rax
   0x0000000000400e8e <+238>:   call   0x40100c <phase_4>
   0x0000000000400e93 <+243>:   call   0x4015c4 <phase_defused>
   0x0000000000400e98 <+248>:   mov    edi,0x4023d8
   0x0000000000400e9d <+253>:   call   0x400b10 <puts@plt>
   0x0000000000400ea2 <+258>:   call   0x40149e <read_line>
   0x0000000000400ea7 <+263>:   mov    rdi,rax
   0x0000000000400eaa <+266>:   call   0x401062 <phase_5>
   0x0000000000400eaf <+271>:   call   0x4015c4 <phase_defused>
   0x0000000000400eb4 <+276>:   mov    edi,0x40231a
   0x0000000000400eb9 <+281>:   call   0x400b10 <puts@plt>
   0x0000000000400ebe <+286>:   call   0x40149e <read_line>
   0x0000000000400ec3 <+291>:   mov    rdi,rax
   0x0000000000400ec6 <+294>:   call   0x4010f4 <phase_6>
   0x0000000000400ecb <+299>:   call   0x4015c4 <phase_defused>
   0x0000000000400ed0 <+304>:   mov    eax,0x0
   0x0000000000400ed5 <+309>:   pop    rbx
   0x0000000000400ed6 <+310>:   ret
```

main 함수를 disassemble 한 결과이다

phase 마다 phase_defused 가 붙는 것을 보니, 각 phase를 해결하면 해체가 가능할 것 같았다

---

## phase_1

```text
   0x0000000000400e32 <+146>:   call   0x40149e <read_line>
   0x0000000000400e37 <+151>:   mov    rdi,rax
   0x0000000000400e3a <+154>:   call   0x400ee0 <phase_1>
```

main의 phase_1 근처 코드를 보니 read로 입력을 받고, 반환된 주소값을 rdi에 넣어서 전송하는 것을 확인하였다

```text
(gdb) disassemble phase_1
Dump of assembler code for function phase_1:
   0x0000000000400ee0 <+0>:     sub    rsp,0x8
   0x0000000000400ee4 <+4>:     mov    esi,0x402400
   0x0000000000400ee9 <+9>:     call   0x401338 <strings_not_equal>
   0x0000000000400eee <+14>:    test   eax,eax
   0x0000000000400ef0 <+16>:    je     0x400ef7 <phase_1+23>
   0x0000000000400ef2 <+18>:    call   0x40143a <explode_bomb>
   0x0000000000400ef7 <+23>:    add    rsp,0x8
   0x0000000000400efb <+27>:    ret
End of assembler dump.
```

phase_1 의 disassemble 코드이다

\<strings_not_equal> 함수를 호출한다

근데 첫번째 인자로 써야 할 rdi의 값을 수정하지 않고, rsi의 값만 수정하는 것이 확인가능하다

이를 통해 rsi에 해체 코드가 존재한다고 추측이 가능하였다

<u>**하지만, 이런 추측은 아키텍쳐나 운영체제에 따라 사용하는 인자가 달라질 수 있기 때문에 미리 환경을 파악해 놓아야 한다**</u>

```text
(gdb) x/s 0x402400
0x402400:       "Border relations with Canada have never been better."
```

그래서 해체 코드를 확인하였다

찾아보니 disassemble 할때 **" /r "** 옵션을 넣어주면 기계어 코드도 같이 보여준다는 것을 알았다

```text
(gdb) disassemble /r phase_1
Dump of assembler code for function phase_1:
   0x0000000000400ee0 <+0>:     48 83 ec 08             sub    rsp,0x8
   0x0000000000400ee4 <+4>:     be 00 24 40 00          mov    esi,0x402400
   0x0000000000400ee9 <+9>:     e8 4a 04 00 00          call   0x401338 <strings_not_equal>
   0x0000000000400eee <+14>:    85 c0                   test   eax,eax
   0x0000000000400ef0 <+16>:    74 05                   je     0x400ef7 <phase_1+23>
   0x0000000000400ef2 <+18>:    e8 43 05 00 00          call   0x40143a <explode_bomb>
   0x0000000000400ef7 <+23>:    48 83 c4 08             add    rsp,0x8
   0x0000000000400efb <+27>:    c3                      ret
End of assembler dump.
```

phase_1 패치 방향을 생각해봤다

1. je → jmp

2. call   0x40143a \<explode_bomb> 명령어를 모두 nop( 0x90 ) 으로 바꾸기, call 무력화

3. call 에서 호출하는 주소를 처음에 확인한 0x4013f9  skip 주소로 변경

- **2번 패치**

```text
0x400ef2 <+18>:    e8 43 05 00 00          call   0x40143a <explode_bomb>
```

명령어의 크기가 5바이트이기 때문에 nop으로 덮으려면 전부 다 덮어줘야한다

```text
set {char [5]}0x400ef2 = {0x90, 0x90, 0x90, 0x90, 0x90}
```

그러므로 이렇게 5바이트를 덮어주면 패치에 성공하게된다

- **3번패치**

0x400ef2 : call \<explode_bomb>

0x4013f9 : skip 심볼 주소

거리차이 : 0x502

찾아보니 명령어마다 길이가 제각각이기 때문에, 주소계산을 무조건 다음 명령어의 주소( Next ip )를 기준으로 계산한다는 것을 알았다

그래서 거리계산을 0x400ef2에 call \<explode_bomb> 명령어의 크기인 5바이트를 더한 **0x400ef7**을 기준으로 계산하게 된다

```text
set {unsigned int}0x400ef3 = 0x502
```

이렇게 패치하면 된다

근데 skip은 뭔가 편법을 쓰는 느낌이라 앞으로 안쓸려고 노력하였다

---

## phase_2

```text
(gdb) disassemble phase_2
Dump of assembler code for function phase_2:
   0x0000000000400efc <+0>:     push   rbp
   0x0000000000400efd <+1>:     push   rbx
   0x0000000000400efe <+2>:     sub    rsp,0x28
   0x0000000000400f02 <+6>:     mov    rsi,rsp
   0x0000000000400f05 <+9>:     call   0x40145c <read_six_numbers>
   0x0000000000400f0a <+14>:    cmp    DWORD PTR [rsp],0x1
   0x0000000000400f0e <+18>:    je     0x400f30 <phase_2+52>
   0x0000000000400f10 <+20>:    call   0x40143a <explode_bomb>
   0x0000000000400f15 <+25>:    jmp    0x400f30 <phase_2+52>
   0x0000000000400f17 <+27>:    mov    eax,DWORD PTR [rbx-0x4]
   0x0000000000400f1a <+30>:    add    eax,eax
   0x0000000000400f1c <+32>:    cmp    DWORD PTR [rbx],eax
   0x0000000000400f1e <+34>:    je     0x400f25 <phase_2+41>
   0x0000000000400f20 <+36>:    call   0x40143a <explode_bomb>
   0x0000000000400f25 <+41>:    add    rbx,0x4
   0x0000000000400f29 <+45>:    cmp    rbx,rbp
   0x0000000000400f2c <+48>:    jne    0x400f17 <phase_2+27>
   0x0000000000400f2e <+50>:    jmp    0x400f3c <phase_2+64>
   0x0000000000400f30 <+52>:    lea    rbx,[rsp+0x4]
   0x0000000000400f35 <+57>:    lea    rbp,[rsp+0x18]
   0x0000000000400f3a <+62>:    jmp    0x400f17 <phase_2+27>
   0x0000000000400f3c <+64>:    add    rsp,0x28
   0x0000000000400f40 <+68>:    pop    rbx
   0x0000000000400f41 <+69>:    pop    rbp
   0x0000000000400f42 <+70>:    ret
End of assembler dump.
```

phase_2의 어셈블리 코드이다

phase_2는 첫번째 숫자가 1인지 확인한 후, 루프문을 돌면서 **" 다음숫자 = ( 이전 숫자 ) \* 2 "**인지 검사를 한다

그리고 \<read_six_numbers> 심볼이 있어서 확인해봤다

```text
(gdb) disassemble read_six_numbers
Dump of assembler code for function read_six_numbers:
   0x000000000040145c <+0>:     sub    rsp,0x18
   0x0000000000401460 <+4>:     mov    rdx,rsi
   0x0000000000401463 <+7>:     lea    rcx,[rsi+0x4]
   0x0000000000401467 <+11>:    lea    rax,[rsi+0x14]
   0x000000000040146b <+15>:    mov    QWORD PTR [rsp+0x8],rax
   0x0000000000401470 <+20>:    lea    rax,[rsi+0x10]
   0x0000000000401474 <+24>:    mov    QWORD PTR [rsp],rax
   0x0000000000401478 <+28>:    lea    r9,[rsi+0xc]
   0x000000000040147c <+32>:    lea    r8,[rsi+0x8]
   0x0000000000401480 <+36>:    mov    esi,0x4025c3
   0x0000000000401485 <+41>:    mov    eax,0x0
   0x000000000040148a <+46>:    call   0x400bf0 <__isoc99_sscanf@plt>
   0x000000000040148f <+51>:    cmp    eax,0x5
   0x0000000000401492 <+54>:    jg     0x401499 <read_six_numbers+61>
   0x0000000000401494 <+56>:    call   0x40143a <explode_bomb>
   0x0000000000401499 <+61>:    add    rsp,0x18
   0x000000000040149d <+65>:    ret
End of assembler dump.

#
# 궁금해서 레지스터들이 의미하는 값과 인자의 위치를 구해봄
#
# rdi : 입력데이터 주소
# rsi : 파일 포멧 스트링
# rdx : 첫번째 주소(rsp+0x18)
# rcx : 두번째 (rsp+0x1c)
# r8 : 세번째 (rsp+0x20)
# r9 : 네번째 (rsp+0x24)
# 다섯번째 : rsp = rsp+0x28
# 여섯번째 : rsp+0x8 = rsp+0x2c
#
# 호출 전 eax = 0: 가변 인자 호출에서 벡터 레지스터로 전달하는 인자 수
#
```

여기서는 6개의 숫자를 입력받는 역할을 한다

여기서 인자로 사용할 수 있는 레지스터는 **" rdi, rsi, rdx, rcx, r8, r9 "** 순서대로 총 6개이다

나머지 인자 값들은 스택에 들어간다고 한다

그래서 궁금해서 코드를 읽으며 레지스터들이 의미하는 값을 구해보았다

esi에 들어가는 값의 주소를 확인해보면 **" %d %d %d %d %d %d "** 문자열로, 포멧 스트링 들어가있다

sscanf에서는 이 값을 활용하여 몇개의 숫자를 읽어야 하는지 알 수 있다고 한다

sscanf의 반환값은 성공적으로 변환하여 대입한 항목의 개수이다. 호출 전 eax에 넣은 0은 반환값이 아니라 가변 인자 호출 규약에서 벡터 레지스터 인자 수를 나타낸다.

아무튼 패치는 phase_1과 같은 방식으로 2가지가 존재하지만 nop을 채우는 방식으로 진행했다

```text
# phase_2 patch
set {char[5]} 0x400f10 = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char[5]} 0x400f20 = {0x90, 0x90, 0x90, 0x90, 0x90}

# read_six_numbers patch
set {char[5]} 0x401494 = {0x90, 0x90, 0x90, 0x90, 0x90}
```

---

## phase_3

```text
(gdb) disassemble phase_3
Dump of assembler code for function phase_3:
   0x0000000000400f43 <+0>:     sub    rsp,0x18
   0x0000000000400f47 <+4>:     lea    rcx,[rsp+0xc]
   0x0000000000400f4c <+9>:     lea    rdx,[rsp+0x8]
   0x0000000000400f51 <+14>:    mov    esi,0x4025cf
   0x0000000000400f56 <+19>:    mov    eax,0x0
   0x0000000000400f5b <+24>:    call   0x400bf0 <__isoc99_sscanf@plt>
   0x0000000000400f60 <+29>:    cmp    eax,0x1
   0x0000000000400f63 <+32>:    jg     0x400f6a <phase_3+39>
   0x0000000000400f65 <+34>:    call   0x40143a <explode_bomb>
   0x0000000000400f6a <+39>:    cmp    DWORD PTR [rsp+0x8],0x7
   0x0000000000400f6f <+44>:    ja     0x400fad <phase_3+106>
   0x0000000000400f71 <+46>:    mov    eax,DWORD PTR [rsp+0x8]
   0x0000000000400f75 <+50>:    jmp    QWORD PTR [rax*8+0x402470]
   0x0000000000400f7c <+57>:    mov    eax,0xcf
   0x0000000000400f81 <+62>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400f83 <+64>:    mov    eax,0x2c3
   0x0000000000400f88 <+69>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400f8a <+71>:    mov    eax,0x100
   0x0000000000400f8f <+76>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400f91 <+78>:    mov    eax,0x185
   0x0000000000400f96 <+83>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400f98 <+85>:    mov    eax,0xce
   0x0000000000400f9d <+90>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400f9f <+92>:    mov    eax,0x2aa
   0x0000000000400fa4 <+97>:    jmp    0x400fbe <phase_3+123>
   0x0000000000400fa6 <+99>:    mov    eax,0x147
   0x0000000000400fab <+104>:   jmp    0x400fbe <phase_3+123>
   0x0000000000400fad <+106>:   call   0x40143a <explode_bomb>
   0x0000000000400fb2 <+111>:   mov    eax,0x0
   0x0000000000400fb7 <+116>:   jmp    0x400fbe <phase_3+123>
   0x0000000000400fb9 <+118>:   mov    eax,0x137
   0x0000000000400fbe <+123>:   cmp    eax,DWORD PTR [rsp+0xc]
   0x0000000000400fc2 <+127>:   je     0x400fc9 <phase_3+134>
   0x0000000000400fc4 <+129>:   call   0x40143a <explode_bomb>
   0x0000000000400fc9 <+134>:   add    rsp,0x18
   0x0000000000400fcd <+138>:   ret
End of assembler dump.
```

phase_3의 어셈블리 코드이다

sscanf로 두개의 숫자를 입력받고, 입력받은 숫자가 2개 미만이면 폭탄이 터진다

그리고 첫번째 숫자가 7보다 크면 또 폭탄이 터지게 된다

여기까지 통과 했다면 " jmp QWORD PTR [rax\*8+0x402470] "가 실행된다

rax의 값은 첫번째 숫자이고, 8을 곱한뒤 0x402470를 더한 주소값에 담겨져 있는 주소로 이동한다

```text
0x402470:       0x0000000000400f7c      0x0000000000400fb9
0x402480:       0x0000000000400f83      0x0000000000400f8a
0x402490:       0x0000000000400f91      0x0000000000400f98
0x4024a0:       0x0000000000400f9f      0x0000000000400fa6
```

확인 결과 이렇게 주소가 존재한다

이후에 eax에 특정한 값을 넣어주고, 그 값이 두번째로 입력받은 숫자와 같은지 비교한 후에 폭탄을 터트린다

일종의 switch 문을 구현한 것 같다

그래서 패치는 이전과 같은 방법으로 진행하였다

bomb 부분만 찾아서 nop을 넣었다

```text
# phase_3 patch
set {char[5]} 0x400f65 = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char[5]} 0x400fad = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char[5]} 0x400fc4 = {0x90, 0x90, 0x90, 0x90, 0x90}
```

---

## phase_4

```text
(gdb) disassemble phase_4
Dump of assembler code for function phase_4:
   0x000000000040100c <+0>:     sub    rsp,0x18
   0x0000000000401010 <+4>:     lea    rcx,[rsp+0xc]
   0x0000000000401015 <+9>:     lea    rdx,[rsp+0x8]
   0x000000000040101a <+14>:    mov    esi,0x4025cf
   0x000000000040101f <+19>:    mov    eax,0x0
   0x0000000000401024 <+24>:    call   0x400bf0 <__isoc99_sscanf@plt>
   0x0000000000401029 <+29>:    cmp    eax,0x2
   0x000000000040102c <+32>:    jne    0x401035 <phase_4+41>
   0x000000000040102e <+34>:    cmp    DWORD PTR [rsp+0x8],0xe
   0x0000000000401033 <+39>:    jbe    0x40103a <phase_4+46>
   0x0000000000401035 <+41>:    call   0x40143a <explode_bomb>
   0x000000000040103a <+46>:    mov    edx,0xe
   0x000000000040103f <+51>:    mov    esi,0x0
   0x0000000000401044 <+56>:    mov    edi,DWORD PTR [rsp+0x8]
   0x0000000000401048 <+60>:    call   0x400fce <func4>
   0x000000000040104d <+65>:    test   eax,eax
   0x000000000040104f <+67>:    jne    0x401058 <phase_4+76>
   0x0000000000401051 <+69>:    cmp    DWORD PTR [rsp+0xc],0x0
   0x0000000000401056 <+74>:    je     0x40105d <phase_4+81>
   0x0000000000401058 <+76>:    call   0x40143a <explode_bomb>
   0x000000000040105d <+81>:    add    rsp,0x18
   0x0000000000401061 <+85>:    ret
End of assembler dump.
```

phase_4의 코드이다

phase_4는 단순이 입력이 두개인지 확인하고, \<func4>를 실행해본 뒤 반환값이 0인지 검사한뒤 폭탄을 작동한다

기능 핵심은 func4쪽인 것 같다

```text
(gdb) disassemble func4
Dump of assembler code for function func4:
   0x0000000000400fce <+0>:     sub    rsp,0x8
   0x0000000000400fd2 <+4>:     mov    eax,edx
   0x0000000000400fd4 <+6>:     sub    eax,esi
   0x0000000000400fd6 <+8>:     mov    ecx,eax
   0x0000000000400fd8 <+10>:    shr    ecx,0x1f
   0x0000000000400fdb <+13>:    add    eax,ecx
   0x0000000000400fdd <+15>:    sar    eax,1
   0x0000000000400fdf <+17>:    lea    ecx,[rax+rsi*1]
   0x0000000000400fe2 <+20>:    cmp    ecx,edi
   0x0000000000400fe4 <+22>:    jle    0x400ff2 <func4+36>
   0x0000000000400fe6 <+24>:    lea    edx,[rcx-0x1]
   0x0000000000400fe9 <+27>:    call   0x400fce <func4>
   0x0000000000400fee <+32>:    add    eax,eax
   0x0000000000400ff0 <+34>:    jmp    0x401007 <func4+57>
   0x0000000000400ff2 <+36>:    mov    eax,0x0
   0x0000000000400ff7 <+41>:    cmp    ecx,edi
   0x0000000000400ff9 <+43>:    jge    0x401007 <func4+57>
   0x0000000000400ffb <+45>:    lea    esi,[rcx+0x1]
   0x0000000000400ffe <+48>:    call   0x400fce <func4>
   0x0000000000401003 <+53>:    lea    eax,[rax+rax*1+0x1]
   0x0000000000401007 <+57>:    add    rsp,0x8
   0x000000000040100b <+61>:    ret
End of assembler dump.
```

\<+0> ~ \<+17>은 중간값 구하기 로직이다

high : eax, mid : ecx, low : esi

\<+10>에서 부호비트만 남기고, 그 값을 high 값에 더해준다

이유는 \<+15>에서 음수의 나누기과정에서 생기는 보정때문이라고 한다

sar은 부호를 고려한 나누기를 진행한다

이때 -5를 나눌 경우 -2.5이기 때문에 -2가 나와야 하지만, 내림의 과정을 수행하기 때문에 -3이 나온다

ex)

(-5) 1111 1011 >>> (-3) 1111 1101

(+5) 0000 0101 >>> (+2) 0000 0010

이 문제를 해결하기 위해 보정해주는 작업을 한 것이다

그리고 +17에서 high와 low의 중간값을 구해준 뒤, 사용자의 입력값과 비교를 한다

만약에 " mid \<= 입력값 "인 경우, low를 (mid + 1) 값으로 변경해주고 재귀함수를 돌려준다

나중에 " eax = eax \* 2 + 0x1 " 연산 과정을 거치게 된다

"mid >= 입력값 ", ( high - 1 )을 해주고 재귀함수를 돌린다

나중에 " eax = 2 \* eax " 연산 과정을 거친다

이 재귀문은 사용자의 입력값을 찾은 순간까지 동작하기 때문에, 그때의 eax를 0으로 설정하고 리턴하여 연산하는 과정만 계산하면 값을 구할 수 있다

- **패치**

패치는 동일하게 진행하였다

```text
# phase_4 patch
set {char[5]} 0x401035 = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char[5]} 0x401058 = {0x90, 0x90, 0x90, 0x90, 0x90}
```

---

## phase_5

```text
(gdb) disassemble phase_5
Dump of assembler code for function phase_5:
   0x0000000000401062 <+0>:     push   rbx
   0x0000000000401063 <+1>:     sub    rsp,0x20
   0x0000000000401067 <+5>:     mov    rbx,rdi
   0x000000000040106a <+8>:     mov    rax,QWORD PTR fs:0x28
   0x0000000000401073 <+17>:    mov    QWORD PTR [rsp+0x18],rax
   0x0000000000401078 <+22>:    xor    eax,eax
   0x000000000040107a <+24>:    call   0x40131b <string_length>
   0x000000000040107f <+29>:    cmp    eax,0x6
   0x0000000000401082 <+32>:    je     0x4010d2 <phase_5+112>
   0x0000000000401084 <+34>:    call   0x40143a <explode_bomb>
   0x0000000000401089 <+39>:    jmp    0x4010d2 <phase_5+112>
   0x000000000040108b <+41>:    movzx  ecx,BYTE PTR [rbx+rax*1]
   0x000000000040108f <+45>:    mov    BYTE PTR [rsp],cl
   0x0000000000401092 <+48>:    mov    rdx,QWORD PTR [rsp]
   0x0000000000401096 <+52>:    and    edx,0xf
   0x0000000000401099 <+55>:    movzx  edx,BYTE PTR [rdx+0x4024b0]
   0x00000000004010a0 <+62>:    mov    BYTE PTR [rsp+rax*1+0x10],dl
   0x00000000004010a4 <+66>:    add    rax,0x1
   0x00000000004010a8 <+70>:    cmp    rax,0x6
   0x00000000004010ac <+74>:    jne    0x40108b <phase_5+41>
   0x00000000004010ae <+76>:    mov    BYTE PTR [rsp+0x16],0x0
   0x00000000004010b3 <+81>:    mov    esi,0x40245e
   0x00000000004010b8 <+86>:    lea    rdi,[rsp+0x10]
   0x00000000004010bd <+91>:    call   0x401338 <strings_not_equal>
   0x00000000004010c2 <+96>:    test   eax,eax
   0x00000000004010c4 <+98>:    je     0x4010d9 <phase_5+119>
   0x00000000004010c6 <+100>:   call   0x40143a <explode_bomb>
   0x00000000004010cb <+105>:   nop    DWORD PTR [rax+rax*1+0x0]
   0x00000000004010d0 <+110>:   jmp    0x4010d9 <phase_5+119>
   0x00000000004010d2 <+112>:   mov    eax,0x0
   0x00000000004010d7 <+117>:   jmp    0x40108b <phase_5+41>
   0x00000000004010d9 <+119>:   mov    rax,QWORD PTR [rsp+0x18]
   0x00000000004010de <+124>:   xor    rax,QWORD PTR fs:0x28
   0x00000000004010e7 <+133>:   je     0x4010ee <phase_5+140>
   0x00000000004010e9 <+135>:   call   0x400b30 <__stack_chk_fail@plt>
   0x00000000004010ee <+140>:   add    rsp,0x20
   0x00000000004010f2 <+144>:   pop    rbx
   0x00000000004010f3 <+145>:   ret
End of assembler dump.
```

처음에 rbx의 값을 push 해준다

x86-64 아키텍처의 Callee-saved 규칙(피호출자 보존) 때문이다

" rbx, rbp, r12, r13, r14, r15 "에 해당하는 레지스터들이 중요한 데이터를 담고 있을 수도 있으니까 사용하고 복구해야하는 약속이다

그리고 보안 검사를 위해 카나리 값을 저장하고 사용한다

카나리 값은 " rsp+0x18 "위치에 저장되어있음

**<u>카나리에 대한 내용은 나중에 추가로 정리예정</u>**

입력값에서 한바이트 추출하고 rdx 에 넣고 0xf랑 and 연산을 해준다

이 연산은 0~0xf (0~15) 사이의 숫자로 만드는 역할이다

0x4024b0 주소에 "maduiersnfotvbylSo you think you can stop the bomb with ctrl-c, do you?" 라는 스트링이 담겨있다

그리고 " rdx+0x4024b0 "의 주소값에 있는 값을 edx에 저장한다

여기서 LSB 즉 1byte( 한글자 )를 추출해서 스택 " rsp+0x10 "부터 저장한다

6번 반복

" rsp+0x16 "에 0을 저장함, 아마 널문자를 넣는 것 같다

" 0x40245e "주소의 스트링 값( "flyers" )이랑 추출한값을 비교한다

그리고 마지막에 카나리값 비교한다

카나리는 함수 ret 전에 항상 검사해준다

- **패치**

근데 패치는 또 이전과 똑같이 하면 될 것 같다

```text
# phase_5 patch
set {char[5]} 0x401084 = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char[5]} 0x4010c6 = {0x90, 0x90, 0x90, 0x90, 0x90}
```

---

## phase_6

```text
(gdb) disassemble phase_6
Dump of assembler code for function phase_6:
   0x00000000004010f4 <+0>:     push   r14
   0x00000000004010f6 <+2>:     push   r13
   0x00000000004010f8 <+4>:     push   r12
   0x00000000004010fa <+6>:     push   rbp
   0x00000000004010fb <+7>:     push   rbx
   0x00000000004010fc <+8>:     sub    rsp,0x50
   0x0000000000401100 <+12>:    mov    r13,rsp
   0x0000000000401103 <+15>:    mov    rsi,rsp
   0x0000000000401106 <+18>:    call   0x40145c <read_six_numbers>
   0x000000000040110b <+23>:    mov    r14,rsp
   0x000000000040110e <+26>:    mov    r12d,0x0
   0x0000000000401114 <+32>:    mov    rbp,r13
   0x0000000000401117 <+35>:    mov    eax,DWORD PTR [r13+0x0]
   0x000000000040111b <+39>:    sub    eax,0x1
   0x000000000040111e <+42>:    cmp    eax,0x5
   0x0000000000401121 <+45>:    jbe    0x401128 <phase_6+52>
   0x0000000000401123 <+47>:    call   0x40143a <explode_bomb>
   0x0000000000401128 <+52>:    add    r12d,0x1
   0x000000000040112c <+56>:    cmp    r12d,0x6
   0x0000000000401130 <+60>:    je     0x401153 <phase_6+95>
   0x0000000000401132 <+62>:    mov    ebx,r12d
   0x0000000000401135 <+65>:    movsxd rax,ebx
   0x0000000000401138 <+68>:    mov    eax,DWORD PTR [rsp+rax*4]
   0x000000000040113b <+71>:    cmp    DWORD PTR [rbp+0x0],eax
   0x000000000040113e <+74>:    jne    0x401145 <phase_6+81>
   0x0000000000401140 <+76>:    call   0x40143a <explode_bomb>
   0x0000000000401145 <+81>:    add    ebx,0x1
   0x0000000000401148 <+84>:    cmp    ebx,0x5
   0x000000000040114b <+87>:    jle    0x401135 <phase_6+65>
   0x000000000040114d <+89>:    add    r13,0x4
   0x0000000000401151 <+93>:    jmp    0x401114 <phase_6+32>
   0x0000000000401153 <+95>:    lea    rsi,[rsp+0x18]
   0x0000000000401158 <+100>:   mov    rax,r14
   0x000000000040115b <+103>:   mov    ecx,0x7
   0x0000000000401160 <+108>:   mov    edx,ecx
   0x0000000000401162 <+110>:   sub    edx,DWORD PTR [rax]
   0x0000000000401164 <+112>:   mov    DWORD PTR [rax],edx
   0x0000000000401166 <+114>:   add    rax,0x4
   0x000000000040116a <+118>:   cmp    rax,rsi
   0x000000000040116d <+121>:   jne    0x401160 <phase_6+108>
   0x000000000040116f <+123>:   mov    esi,0x0
   0x0000000000401174 <+128>:   jmp    0x401197 <phase_6+163>
   0x0000000000401176 <+130>:   mov    rdx,QWORD PTR [rdx+0x8]
   0x000000000040117a <+134>:   add    eax,0x1
   0x000000000040117d <+137>:   cmp    eax,ecx
   0x000000000040117f <+139>:   jne    0x401176 <phase_6+130>
   0x0000000000401181 <+141>:   jmp    0x401188 <phase_6+148>
   0x0000000000401183 <+143>:   mov    edx,0x6032d0
   0x0000000000401188 <+148>:   mov    QWORD PTR [rsp+rsi*2+0x20],rdx
   0x000000000040118d <+153>:   add    rsi,0x4
   0x0000000000401191 <+157>:   cmp    rsi,0x18
   0x0000000000401195 <+161>:   je     0x4011ab <phase_6+183>
   0x0000000000401197 <+163>:   mov    ecx,DWORD PTR [rsp+rsi*1]
   0x000000000040119a <+166>:   cmp    ecx,0x1
   0x000000000040119d <+169>:   jle    0x401183 <phase_6+143>
   0x000000000040119f <+171>:   mov    eax,0x1
   0x00000000004011a4 <+176>:   mov    edx,0x6032d0
   0x00000000004011a9 <+181>:   jmp    0x401176 <phase_6+130>
   0x00000000004011ab <+183>:   mov    rbx,QWORD PTR [rsp+0x20]
   0x00000000004011b0 <+188>:   lea    rax,[rsp+0x28]
   0x00000000004011b5 <+193>:   lea    rsi,[rsp+0x50]
   0x00000000004011ba <+198>:   mov    rcx,rbx
   0x00000000004011bd <+201>:   mov    rdx,QWORD PTR [rax]
   0x00000000004011c0 <+204>:   mov    QWORD PTR [rcx+0x8],rdx
   0x00000000004011c4 <+208>:   add    rax,0x8
   0x00000000004011c8 <+212>:   cmp    rax,rsi
   0x00000000004011cb <+215>:   je     0x4011d2 <phase_6+222>
   0x00000000004011cd <+217>:   mov    rcx,rdx
   0x00000000004011d0 <+220>:   jmp    0x4011bd <phase_6+201>
   0x00000000004011d2 <+222>:   mov    QWORD PTR [rdx+0x8],0x0
   0x00000000004011da <+230>:   mov    ebp,0x5
   0x00000000004011df <+235>:   mov    rax,QWORD PTR [rbx+0x8]
   0x00000000004011e3 <+239>:   mov    eax,DWORD PTR [rax]
   0x00000000004011e5 <+241>:   cmp    DWORD PTR [rbx],eax
   0x00000000004011e7 <+243>:   jge    0x4011ee <phase_6+250>
   0x00000000004011e9 <+245>:   call   0x40143a <explode_bomb>
   0x00000000004011ee <+250>:   mov    rbx,QWORD PTR [rbx+0x8]
   0x00000000004011f2 <+254>:   sub    ebp,0x1
   0x00000000004011f5 <+257>:   jne    0x4011df <phase_6+235>
   0x00000000004011f7 <+259>:   add    rsp,0x50
   0x00000000004011fb <+263>:   pop    rbx
   0x00000000004011fc <+264>:   pop    rbp
   0x00000000004011fd <+265>:   pop    r12
   0x00000000004011ff <+267>:   pop    r13
   0x0000000000401201 <+269>:   pop    r14
   0x0000000000401203 <+271>:   ret
End of assembler dump.
```

- +0 ~ +93 루프

6개의 숫자를 받고 1~6 사이의 숫자인지 확인한다

중복값이 없는지도 체크한다

int 형태이기 때문에 4바이트의 간격이 있다

- +95 ~ +121 루프

입력한 각 숫자를 7에서 빼주는 역할을 한다

예를 들어, 2를 입력하면 5를 넣어준다

역순으로 바꿔주는 것 같다

- +123 ~ +181 루프

연결 리스트를 만들어 주는 역할이였다

입력한 숫자의 반전된 값( 7 - x ) 만큼 연결 리스트의 포인터를 타고 이동하여 해당 노드의 주소값을 " rsp+0x20 "부터 순서대로 저장한다

연결 리스트의 첫번째 주소는 " 0x6032d0 "이다

아직 연결은 안하고 스택에 저장만 해놨다

- +183 ~ +222

각 노드들을 연결시켜준다

64bit 환경에서 노드 구조이다

| Size | Content |
| --- | --- |
| 4byte | Data Value |
| 4byte | Node ID |
| 8byte | Next Pointer |

이 구조에 맞게 next pointer에 다음 노드 주소를 넣어서 연결시켰다

- +230 ~ +257

내림차순 검사를 해준다

정렬이 되어있어야 폭탄이 터지지 않는다

- **패치**

read_six_numbers는 이미 패치를 해서 나머지만 패치하면 될 것 같다

그래서, 이전과 같은 방법으로 패치를 해봤다

```text
Program received signal SIGSEGV, Segmentation fault.
0x00000000004011c0 in phase_6 ()
```

근데, 위에 같은 오류가 생겼다

연결 리스트라서 단순히 폭탄만 안터지게 하면 해결되는게 아니였다

메모리 참조 코드는 계속 돌기 때문에, 유효하지 않은 메모리가 있으면 동작을 멈추고 프로그램이 멈춰 버린다

그래서 이번엔 \<read_six_numbers> 다음에 바로 phase_6의 마지막 부분으로 점프하도록 패치하였다

```text
set {char [5]} 0x40110b = {0xe9, 0xe7, 0x00, 0x00, 0x00}
```

---

## secret_phase

```text
(gdb) disassemble secret_phase
Dump of assembler code for function secret_phase:
   0x0000000000401242 <+0>:     push   rbx
   0x0000000000401243 <+1>:     call   0x40149e <read_line>
   0x0000000000401248 <+6>:     mov    edx,0xa
   0x000000000040124d <+11>:    mov    esi,0x0
   0x0000000000401252 <+16>:    mov    rdi,rax
   0x0000000000401255 <+19>:    call   0x400bd0 <strtol@plt>
   0x000000000040125a <+24>:    mov    rbx,rax
   0x000000000040125d <+27>:    lea    eax,[rax-0x1]
   0x0000000000401260 <+30>:    cmp    eax,0x3e8
   0x0000000000401265 <+35>:    jbe    0x40126c <secret_phase+42>
   0x0000000000401267 <+37>:    call   0x40143a <explode_bomb>
   0x000000000040126c <+42>:    mov    esi,ebx
   0x000000000040126e <+44>:    mov    edi,0x6030f0
   0x0000000000401273 <+49>:    call   0x401204 <fun7>
   0x0000000000401278 <+54>:    cmp    eax,0x2
   0x000000000040127b <+57>:    je     0x401282 <secret_phase+64>
   0x000000000040127d <+59>:    call   0x40143a <explode_bomb>
   0x0000000000401282 <+64>:    mov    edi,0x402438
   0x0000000000401287 <+69>:    call   0x400b10 <puts@plt>
   0x000000000040128c <+74>:    call   0x4015c4 <phase_defused>
   0x0000000000401291 <+79>:    pop    rbx
   0x0000000000401292 <+80>:    ret
End of assembler dump.
```

secret_phase에는 크게 다른 기능이 없는 것 같다

그래서 \<fun7>을 확인해봤다

```text
(gdb) disassemble fun7
Dump of assembler code for function fun7:
   0x0000000000401204 <+0>:     sub    rsp,0x8
   0x0000000000401208 <+4>:     test   rdi,rdi
   0x000000000040120b <+7>:     je     0x401238 <fun7+52>
   0x000000000040120d <+9>:     mov    edx,DWORD PTR [rdi]
   0x000000000040120f <+11>:    cmp    edx,esi
   0x0000000000401211 <+13>:    jle    0x401220 <fun7+28>
   0x0000000000401213 <+15>:    mov    rdi,QWORD PTR [rdi+0x8]
   0x0000000000401217 <+19>:    call   0x401204 <fun7>
   0x000000000040121c <+24>:    add    eax,eax
   0x000000000040121e <+26>:    jmp    0x40123d <fun7+57>
   0x0000000000401220 <+28>:    mov    eax,0x0
   0x0000000000401225 <+33>:    cmp    edx,esi
   0x0000000000401227 <+35>:    je     0x40123d <fun7+57>
   0x0000000000401229 <+37>:    mov    rdi,QWORD PTR [rdi+0x10]
   0x000000000040122d <+41>:    call   0x401204 <fun7>
   0x0000000000401232 <+46>:    lea    eax,[rax+rax*1+0x1]
   0x0000000000401236 <+50>:    jmp    0x40123d <fun7+57>
   0x0000000000401238 <+52>:    mov    eax,0xffffffff
   0x000000000040123d <+57>:    add    rsp,0x8
   0x0000000000401241 <+61>:    ret
End of assembler dump.
```

fun7 함수는 노드를 탐색하며 사용자의 입력값이랑 같은지 확인한다

secret_phase의 fun7 아래에서 이 함수의 반환 값이 2가 되어야 하는 것을 확인 할 수 있다

그래서 2가 나오는 입력값을 찾아보면 " 22 "인 것을 알 수 있다

```text
(gdb) disassemble phase_defused
Dump of assembler code for function phase_defused:
   0x00000000004015c4 <+0>:     sub    rsp,0x78
   0x00000000004015c8 <+4>:     mov    rax,QWORD PTR fs:0x28
   0x00000000004015d1 <+13>:    mov    QWORD PTR [rsp+0x68],rax
   0x00000000004015d6 <+18>:    xor    eax,eax
   0x00000000004015d8 <+20>:    cmp    DWORD PTR [rip+0x202181],0x6        # 0x603760 <num_input_strings>
   0x00000000004015df <+27>:    jne    0x40163f <phase_defused+123>
   0x00000000004015e1 <+29>:    lea    r8,[rsp+0x10]
   0x00000000004015e6 <+34>:    lea    rcx,[rsp+0xc]
   0x00000000004015eb <+39>:    lea    rdx,[rsp+0x8]
   0x00000000004015f0 <+44>:    mov    esi,0x402619
   0x00000000004015f5 <+49>:    mov    edi,0x603870
   0x00000000004015fa <+54>:    call   0x400bf0 <__isoc99_sscanf@plt>
   0x00000000004015ff <+59>:    cmp    eax,0x3
   0x0000000000401602 <+62>:    jne    0x401635 <phase_defused+113>
   0x0000000000401604 <+64>:    mov    esi,0x402622
   0x0000000000401609 <+69>:    lea    rdi,[rsp+0x10]
   0x000000000040160e <+74>:    call   0x401338 <strings_not_equal>
   0x0000000000401613 <+79>:    test   eax,eax
   0x0000000000401615 <+81>:    jne    0x401635 <phase_defused+113>
   0x0000000000401617 <+83>:    mov    edi,0x4024f8
   0x000000000040161c <+88>:    call   0x400b10 <puts@plt>
   0x0000000000401621 <+93>:    mov    edi,0x402520
   0x0000000000401626 <+98>:    call   0x400b10 <puts@plt>
   0x000000000040162b <+103>:   mov    eax,0x0
   0x0000000000401630 <+108>:   call   0x401242 <secret_phase>
   0x0000000000401635 <+113>:   mov    edi,0x402558
   0x000000000040163a <+118>:   call   0x400b10 <puts@plt>
   0x000000000040163f <+123>:   mov    rax,QWORD PTR [rsp+0x68
   0x0000000000401644 <+128>:   xor    rax,QWORD PTR fs:0x28
   0x000000000040164d <+137>:   je     0x401654 <phase_defused+144>
   0x000000000040164f <+139>:   call   0x400b30 <__stack_chk_fail@plt>
   0x0000000000401654 <+144>:   add    rsp,0x78
   0x0000000000401658 <+148>:   ret
End of assembler dump.
```

그리고 이 이스터에그는 6단계를 모두 성공하고, phase_4의 " %d %d %s " 포멧 입력중 문자열이 "DrEvil"면 열리게 된다

\< +20 >에서 입력이 6번이였는지 카운트 값을 확인하는데, 이 값은 \<read_line> 심볼에서 증가시켜주는 것을 확인하였다

- **패치**

phase_defused에서 \<+113> 명령어로 점프하는 분기점을 막아놓으면 secret_phase에 접근할 수 있게된다

secret_phase에서는 이전에 진행한 패치처럼 폭탄이 터지는 곳만 막으면 될 것 같다

그래서 이 부분을 모두 nop으로 채우는 방식으로 패치를 진행했다

```text
# phase_defused
set {char [2]} 0x401602= {0x90, 0x90}
set {char [2]} 0x401615 = {0x90, 0x90}

# secret_phase
set {char [5]} 0x401267 = {0x90, 0x90, 0x90, 0x90, 0x90}
set {char [5]} 0x40127d = {0x90, 0x90, 0x90, 0x90, 0x90}
```

![패치 결과](/images/notes/bomblab/screen-2.png "패치 결과")

모든 phase를 패치한 결과이다

1만 입력해도 성공한다

---

## ※ 추가

bomb 함수를 call 하는 부분이 아니라 함수 자체를 패치해버리면 어떨까 해서 테스트 해보았다

```text
(gdb) disassemble explode_bomb
Dump of assembler code for function explode_bomb:
   0x000000000040143a <+0>:     sub    rsp,0x8
   0x000000000040143e <+4>:     mov    edi,0x4025a3
   0x0000000000401443 <+9>:     call   0x400b10 <puts@plt>
   0x0000000000401448 <+14>:    mov    edi,0x4025ac
   0x000000000040144d <+19>:    call   0x400b10 <puts@plt>
   0x0000000000401452 <+24>:    mov    edi,0x8
   0x0000000000401457 <+29>:    call   0x400c20 <exit@plt>
End of assembler dump.
```

위의 어셈블리 코드를 보면 " ret "을 하지않고 바로 종료하는 것을 볼 수 있다

그래서 이 함수가 call 되자마자 ret을 하도록 처음에 ret의 opcode인 c3을 넣어보았다

```text
set {char}0x40143a = 0xc3

(gdb) disassemble explode_bomb
Dump of assembler code for function explode_bomb:
   0x000000000040143a <+0>:     ret
   #
   # 정상적으로 ret이 들어가고 기존의 sub 명령이 손상되어서 rsp에서 esp로 변경됨
   #
   0x000000000040143b <+1>:     sub    esp,0x8
   0x000000000040143e <+4>:     mov    edi,0x4025a3
   0x0000000000401443 <+9>:     call   0x400b10 <puts@plt>
   0x0000000000401448 <+14>:    mov    edi,0x4025ac
   0x000000000040144d <+19>:    call   0x400b10 <puts@plt>
   0x0000000000401452 <+24>:    mov    edi,0x8
   0x0000000000401457 <+29>:    call   0x400c20 <exit@plt>
End of assembler dump.
```

확인 결과 phase_5 까지는 정상적으로 작동하였다

phase_6 부터는 이 패치만으로는 메모리 참조에 문제가 생기는 패치이기 때문이다
