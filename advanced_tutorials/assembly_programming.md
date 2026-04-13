# Assembly Programming: From Basics to Advanced

## Overview
Comprehensive guide to assembly programming for modern systems, embedded development, and performance optimization.

## Chapter 1: Assembly Fundamentals

### What is Assembly Language?
- **Low-level programming**: Direct hardware control
- **Architecture-specific**: Different syntaxes for different CPUs
- **Performance critical**: Maximum speed and minimal overhead
- **System programming**: OS kernels, drivers, bootloaders

### Major Assembly Syntaxes
```assembly
; Intel Syntax (NASM, MASM)
mov eax, 5        ; Move immediate value to register
mov ebx, eax      ; Copy register to register
add eax, ebx      ; Add registers

; AT&T Syntax (GAS)
movl $5, %eax     ; Move immediate value to register
movl %eax, %ebx   ; Copy register to register
addl %ebx, %eax   ; Add registers
```

### Basic CPU Registers (x86-64)
```
General Purpose Registers:
  RAX, RBX, RCX, RDX - 64-bit general purpose
  RSI, RDI, RBP, RSP - Special purpose registers

Pointer Registers:
  RSP - Stack Pointer
  RBP - Base Pointer (frame pointer)
  RIP - Instruction Pointer

Segment Registers:
  CS, DS, ES, FS, GS, SS - Memory segments

Flags Register:
  RFLAGS - Status flags (carry, zero, sign, etc.)
```

### Memory Addressing Modes
```assembly
; Direct addressing
mov eax, [0x1000]        ; Load from absolute address

; Register indirect
mov eax, [rbx]           ; Load from address in RBX

; Base + offset
mov eax, [rbx + 4]        ; Load from RBX + 4

; Base + index * scale + offset
mov eax, [rbx + rcx*4 + 8] ; Array access
```

---

## Chapter 2: x86-64 Assembly Programming

### Hello World Program (Linux x86-64)
```assembly
section .data
    message db 'Hello, World!', 0x0A
    msg_len equ $ - message

section .text
    global _start

_start:
    ; Write system call (sys_write)
    mov rax, 1              ; sys_write
    mov rdi, 1              ; stdout
    mov rsi, message         ; message address
    mov rdx, msg_len         ; message length
    syscall                  ; Make system call

    ; Exit system call (sys_exit)
    mov rax, 60             ; sys_exit
    mov rdi, 0              ; exit code 0
    syscall
```

### Function Calling Convention
```assembly
section .text
    global main

; Function: add_numbers
; Parameters: RDI = first number, RSI = second number
; Returns: RAX = sum
add_numbers:
    mov rax, rdi            ; Move first parameter to RAX
    add rax, rsi            ; Add second parameter
    ret                     ; Return (result in RAX)

main:
    ; Call add_numbers(10, 20)
    mov rdi, 10             ; First parameter
    mov rsi, 20             ; Second parameter
    call add_numbers        ; Call function
    
    ; RAX now contains 30
    
    ; Exit program
    mov rax, 60
    mov rdi, 0
    syscall
```

### Stack Operations
```assembly
section .text
    global _start

_start:
    ; Stack frame setup
    push rbp                ; Save old base pointer
    mov rbp, rsp            ; Set new base pointer
    
    ; Allocate local space (16 bytes)
    sub rsp, 16
    
    ; Store values on stack
    mov qword [rsp], 42     ; Store 42 at stack pointer
    mov qword [rsp+8], 84   ; Store 84 at stack pointer + 8
    
    ; Load values from stack
    mov rax, [rsp]          ; Load 42
    mov rbx, [rsp+8]        ; Load 84
    
    ; Clean up stack
    mov rsp, rbp            ; Restore stack pointer
    pop rbp                 ; Restore old base pointer
    
    ; Exit
    mov rax, 60
    mov rdi, 0
    syscall
```

---

## Chapter 3: ARM Assembly Programming

### ARM Registers
```
General Purpose Registers:
  R0-R15 - General purpose
  SP (R13) - Stack Pointer
  LR (R14) - Link Register (return address)
  PC (R15) - Program Counter

CPSR - Current Program Status Register
  N - Negative flag
  Z - Zero flag
  C - Carry flag
  V - Overflow flag
```

### Hello World (ARM64 Linux)
```assembly
.data
message:
    .ascii "Hello, ARM World!\n"
len = . - message

.text
.global _start

_start:
    // Write system call
    mov x8, 64              // sys_write
    mov x0, 1               // stdout
    mov x1, message         // message address
    mov x2, len             // message length
    svc 0                   // System call

    // Exit system call
    mov x8, 93              // sys_exit
    mov x0, 0               // exit code
    svc 0                   // System call
```

### ARM Conditional Execution
```assembly
// Compare and branch
cmp x0, #0                 // Compare x0 with 0
b.eq equal_case            // Branch if equal
b.ne not_equal             // Branch if not equal

equal_case:
    mov x1, #1              // Set x1 to 1
    b finish               // Jump to finish

not_equal:
    mov x1, #0              // Set x1 to 0

finish:
    ret                     // Return
```

---

## Chapter 4: Embedded Systems Assembly

### AVR Assembly (Arduino/ATmega)
```assembly
; AVR Assembly for ATmega328P
; Blink LED on Pin 13 (PORTB5)

.include "m328pdef.inc"

.def led = r16              ; Use r16 for LED state

.cseg
.org 0x0000
    rjmp reset              ; Reset vector

reset:
    ; Configure Pin 5 as output
    ldi r17, 0b00100000     ; Set bit 5
    out DDRB, r17           ; Port B Data Direction Register

main_loop:
    ; Turn LED on
    ser r17                 ; Set all bits (0xFF)
    out PORTB, r17          ; Output to Port B
    
    ; Delay
    ldi r18, 255            ; Outer loop counter
delay1:
    ldi r19, 255            ; Middle loop counter
delay2:
    ldi r20, 255            ; Inner loop counter
delay3:
    dec r20                 ; Decrement inner counter
    brne delay3             ; Branch if not zero
    dec r19                 ; Decrement middle counter
    brne delay2             ; Branch if not zero
    dec r18                 ; Decrement outer counter
    brne delay1             ; Branch if not zero
    
    ; Turn LED off
    clr r17                 ; Clear all bits (0x00)
    out PORTB, r17          ; Output to Port B
    
    ; Delay (same as above)
    ldi r18, 255
delay4:
    ldi r19, 255
delay5:
    ldi r20, 255
delay6:
    dec r20
    brne delay6
    dec r19
    brne delay5
    dec r18
    brne delay4
    
    rjmp main_loop          ; Repeat forever
```

### STM32 ARM Cortex-M Assembly
```assembly
; STM32F103 Assembly - GPIO Toggle
; Toggle GPIO Pin PA5 (LED on many boards)

; Peripheral addresses
.equ RCC_BASE,      0x40021000
.equ RCC_APB2ENR,   0x40021018
.equ GPIOA_BASE,    0x40010800
.equ GPIOA_CRL,     0x40010800
.equ GPIOA_ODR,     0x4001080C

.area vectors, abs
.org 0x00000000
    b reset_handler

.area text, abs
.org 0x00000100

reset_handler:
    ; Enable GPIOA clock
    ldr r0, =RCC_APB2ENR
    ldr r1, [r0]
    orr r1, r1, #4          ; Set bit 2 (IOPAEN)
    str r1, [r0]
    
    ; Configure PA5 as output
    ldr r0, =GPIOA_CRL
    ldr r1, [r0]
    bic r1, r1, #0x00F00000 ; Clear bits 20-23
    orr r1, r1, #0x00200000 ; Set to output mode, max speed 2MHz
    str r1, [r0]
    
main_loop:
    ; Toggle PA5
    ldr r0, =GPIOA_ODR
    ldr r1, [r0]
    eor r1, r1, #0x00000020 ; Toggle bit 5
    str r1, [r0]
    
    ; Simple delay
    mov r2, #1000000
delay_loop:
    subs r2, r2, #1
    bne delay_loop
    
    b main_loop
```

---

## Chapter 5: System Programming

### Bootloader Development (x86)
```assembly
; Simple bootloader that prints message and loads kernel
[BITS 16]
[ORG 0x7C00]

start:
    ; Clear screen
    mov ax, 0x0003
    int 0x10
    
    ; Print message
    mov si, boot_message
    call print_string
    
    ; Load kernel from disk
    mov ax, 0x1000          ; Kernel load address
    mov es, ax
    xor bx, bx              ; Offset 0
    
    mov ah, 0x02            ; Read disk sectors
    mov al, 0x10            ; Read 16 sectors
    mov ch, 0               ; Cylinder 0
    mov dh, 0               ; Head 0
    mov cl, 2               ; Sector 2 (after bootloader)
    int 0x13
    
    jc disk_error           ; Jump if error
    
    ; Jump to kernel
    jmp 0x1000:0x0000

print_string:
    lodsb                   ; Load byte from SI to AL
    cmp al, 0               ; Check for null terminator
    je print_done           ; Exit if null
    mov ah, 0x0E            ; Print character
    int 0x10
    jmp print_string        ; Repeat
    
print_done:
    ret

disk_error:
    mov si, error_message
    call print_string
    jmp $

boot_message db 'Loading kernel...', 0x0D, 0x0A, 0
error_message db 'Disk error!', 0x0D, 0x0A, 0

; Bootloader signature
times 510-($-$$) db 0
dw 0xAA55
```

### System Call Interface
```assembly
; Custom system call interface
section .data
    sys_call_table dq sys_read, sys_write, sys_open, sys_close

section .text
    global sys_call_handler

sys_call_handler:
    ; RAX contains system call number
    ; RDI, RSI, RDX contain parameters
    
    cmp rax, 4              ; Check bounds
    jae invalid_call
    
    ; Get function pointer from table
    mov rbx, [sys_call_table + rax*8]
    test rbx, rbx           ; Check if function exists
    jz invalid_call
    
    jmp rbx                 ; Jump to system call

invalid_call:
    mov rax, -1             ; Return error
    ret

; Example system calls
sys_read:
    ; Implementation for read system call
    ret

sys_write:
    ; Implementation for write system call
    ret
```

---

## Chapter 6: Performance Optimization

### SIMD Programming (SSE/AVX)
```assembly
; Vector addition using AVX
section .data
    array_a dd 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0
    array_b dd 8.0, 7.0, 6.0, 5.0, 4.0, 3.0, 2.0, 1.0
    result  dd 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0

section .text
    global vector_add

vector_add:
    ; Load arrays into AVX registers
    vmovaps ymm0, [array_a]  ; Load 8 floats from array_a
    vmovaps ymm1, [array_b]  ; Load 8 floats from array_b
    
    ; Vector addition
    vaddps ymm2, ymm0, ymm1  ; Add vectors
    
    ; Store result
    vmovaps [result], ymm2   ; Store 8 floats to result
    
    ret
```

### Cache Optimization
```assembly
; Matrix multiplication with cache optimization
section .text
    global matrix_multiply

matrix_multiply:
    ; Parameters: RDI=A, RSI=B, RDX=C, RCX=size
    ; Optimized for cache locality
    
    mov r8, rcx              ; size
    xor r9, r9               ; i = 0

outer_loop:
    xor r10, r10             ; j = 0
inner_loop:
    xor r11, r11             ; k = 0
    xorps xmm0, xmm0         ; accumulator = 0
    
multiply_loop:
    ; Load A[i][k] and B[k][j]
    movss xmm1, [rdi + r9*4 + r11*8]  ; A[i][k]
    movss xmm2, [rsi + r11*4 + r10*8] ; B[k][j]
    
    ; Multiply and accumulate
    mulss xmm1, xmm2
    addss xmm0, xmm1
    
    inc r11
    cmp r11, r8
    jl multiply_loop
    
    ; Store result C[i][j]
    movss [rdx + r9*4 + r10*8], xmm0
    
    inc r10
    cmp r10, r8
    jl inner_loop
    
    inc r9
    cmp r9, r8
    jl outer_loop
    
    ret
```

---

## Chapter 7: Debugging Assembly Code

### GDB Assembly Debugging
```bash
# Compile with debugging symbols
nasm -f elf64 -g -F dwarf program.asm
ld -o program program.o

# Debug with GDB
gdb ./program

# GDB commands for assembly debugging
(gdb) break main          # Set breakpoint
(gdb) run                # Start program
(gdb) info registers      # Show registers
(gdb) stepi              # Step one instruction
(gdb) x/10i $pc         # Show next 10 instructions
(gdb) x/4x $rsp         # Show stack content
```

### Common Debugging Techniques
```assembly
; Print register values for debugging
debug_print_eax:
    push rax
    push rdi
    push rsi
    push rdx
    push rcx
    
    ; Convert EAX to string and print
    ; ... implementation ...
    
    pop rcx
    pop rdx
    pop rsi
    pop rdi
    pop rax
    ret

; Assert macro for debugging
%macro assert 2
    cmp %1, %2
    je %%assert_pass
    mov rax, 60
    mov rdi, 1              ; Exit with error
    syscall
%%assert_pass:
%endmacro
```

---

## Chapter 8: Modern Assembly Tools

### NASM (Netwide Assembler)
```bash
# Basic compilation
nasm -f elf64 program.asm -o program.o
ld program.o -o program

# With debugging
nasm -f elf64 -g -F dwarf program.asm -o program.o

# Listing file (for analysis)
nasm -f elf64 -l program.lst program.asm
```

### Makefile for Assembly Projects
```makefile
# Makefile for assembly projects
AS = nasm
LD = ld
ASFLAGS = -f elf64 -g -F dwarf
LDFLAGS = 

SRCS = $(wildcard *.asm)
OBJS = $(SRCS:.asm=.o)
TARGET = program

.PHONY: all clean

all: $(TARGET)

$(TARGET): $(OBJS)
	$(LD) $(LDFLAGS) -o $@ $^

%.o: %.asm
	$(AS) $(ASFLAGS) -o $@ $<

clean:
	rm -f $(OBJS) $(TARGET)

debug: $(TARGET)
	gdb ./$(TARGET)
```

---

## Chapter 9: Real-World Applications

### Cryptographic Operations
```assembly
; AES encryption round (simplified)
aes_round:
    ; Parameters: RDI=state, RSI=round_key
    
    ; SubBytes transformation
    call aes_subbytes
    
    ; ShiftRows transformation
    call aes_shiftrows
    
    ; MixColumns transformation
    call aes_mixcolumns
    
    ; AddRoundKey
    call aes_addroundkey
    
    ret

aes_subbytes:
    ; Apply S-box to each byte
    ; Implementation depends on AES S-box
    ret
```

### Network Packet Processing
```assembly
; Ethernet frame processing
process_ethernet_frame:
    ; RDI = frame pointer, RSI = frame length
    
    ; Check destination MAC
    mov rax, [rdi]          ; First 8 bytes (MAC + part of next)
    cmp rax, local_mac_qword
    jne not_for_us
    
    ; Check EtherType
    movzx eax, word [rdi + 12]
    cmp ax, 0x0800          ; IPv4
    je process_ipv4
    cmp ax, 0x86DD          ; IPv6
    je process_ipv6
    
    jmp unknown_protocol

process_ipv4:
    call ipv4_handler
    ret

not_for_us:
    ; Frame not for us
    ret
```

---

## Best Practices

### Code Organization
1. **Modular design**: Separate functions into logical modules
2. **Clear naming**: Use descriptive labels and variable names
3. **Comments**: Document complex algorithms and interfaces
4. **Error handling**: Implement robust error checking
5. **Testing**: Create comprehensive test suites

### Performance Guidelines
1. **Profile first**: Identify bottlenecks before optimizing
2. **Cache awareness**: Consider cache lines and memory access patterns
3. **Instruction selection**: Choose optimal instructions for target CPU
4. **Branch prediction**: Minimize branch mispredictions
5. **Vectorization**: Use SIMD for data-parallel operations

### Security Considerations
1. **Buffer overflow prevention**: Validate array bounds
2. **Stack protection**: Use stack canaries where available
3. **Input validation**: Sanitize all external inputs
4. **Memory safety**: Clear sensitive data when done
5. **Side-channel resistance**: Consider timing attacks

---

## Conclusion

Assembly programming provides unparalleled control over hardware performance and behavior. While most applications don't require full assembly implementation, understanding assembly is crucial for:

- **Performance optimization**: Identifying and fixing bottlenecks
- **System programming**: OS kernels, drivers, bootloaders
- **Embedded systems**: Resource-constrained environments
- **Security research**: Reverse engineering and vulnerability analysis
- **Legacy maintenance**: Understanding and updating old code

The key to effective assembly programming is understanding the hardware architecture and using the right tool for the job. Modern compilers are excellent, but sometimes you need the precision that only assembly can provide.
