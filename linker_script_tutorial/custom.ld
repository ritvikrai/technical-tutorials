/*
 * Custom Linker Script Tutorial
 * This script demonstrates how to control program memory layout
 */

/* Entry point - where execution begins */
ENTRY(main)

/* Define memory regions */
MEMORY
{
    /* RAM region starting at 0x100000, 1MB size */
    RAM (rwx) : ORIGIN = 0x100000, LENGTH = 1M
}

/* Section definitions */
SECTIONS
{
    /* Start placing sections at the beginning of RAM */
    . = ORIGIN(RAM);
    
    /* Text section - executable code */
    .text :
    {
        /* Create a symbol for section start */
        _text_start = .;
        
        /* Put all .text sections from input files */
        *(.text)
        
        /* Create a symbol for section end */
        _text_end = .;
    } > RAM
    
    /* Custom section for demonstration */
    .custom_section :
    {
        _custom_start = .;
        *(.custom_section)
        _custom_end = .;
    } > RAM
    
    /* Read-only data section */
    .rodata :
    {
        _rodata_start = .;
        *(.rodata)
        _rodata_end = .;
    } > RAM
    
    /* Initialized data section */
    .data :
    {
        _data_start = .;
        *(.data)
        _data_end = .;
    } > RAM
    
    /* Uninitialized data section (BSS) */
    .bss :
    {
        _bss_start = .;
        *(.bss)
        *(COMMON)  /* Common symbols also go here */
        _bss_end = .;
    } > RAM
    
    /* Define symbols for program size calculation */
    _program_start = ORIGIN(RAM);
    _program_end = .;
    _program_size = _program_end - _program_start;
    
    /* Stack pointer initialization */
    /* Place stack at the end of RAM, growing downward */
    _stack_top = ORIGIN(RAM) + LENGTH(RAM) - 0x100;
    
    /* Discard sections we don't need */
    /DISCARD/ :
    {
        *(.comment)
        *(.eh_frame)
    }
}
