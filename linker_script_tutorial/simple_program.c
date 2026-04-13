#include <stdio.h>

// Global variables in different sections
int initialized_global = 42;        // Goes to .data section
int uninitialized_global;            // Goes to .bss section
const int const_global = 100;       // Goes to .rodata section

// Function that will be placed in .text section
void print_message(void) {
    printf("Hello from custom linker script!\n");
    printf("Initialized global: %d\n", initialized_global);
    printf("Uninitialized global: %d\n", uninitialized_global);
    printf("Const global: %d\n", const_global);
}

// Custom section for demonstration (macOS syntax)
__attribute__((section("__DATA,__custom")))
void custom_function(void) {
    printf("This function is in a custom section!\n");
}

// Entry point - we'll specify this in linker script
int main(void) {
    print_message();
    custom_function();
    return 0;
}
