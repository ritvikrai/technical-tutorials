#!/bin/bash

# Build script for linker script tutorial (macOS compatible)
# This script demonstrates the compilation process with custom sections

echo "=== Linker Script Tutorial Build Process (macOS) ==="
echo

# Clean up previous builds
echo "1. Cleaning previous builds..."
rm -f *.o *.elf *.list *.map simple_program

# Compile C code to object file
echo "2. Compiling C code to object file..."
clang -c simple_program.c -o simple_program.o

# Check what sections we have
echo "3. Analyzing object file sections..."
echo "Object file sections:"
objdump -h simple_program.o

echo
echo "Symbol table:"
nm simple_program.o

# Link with standard libraries (macOS compatible)
echo "4. Linking executable..."
clang simple_program.o -o simple_program

# Show final executable sections
echo "5. Final executable sections:"
objdump -h simple_program

# Display program size
echo "6. Program size:"
size simple_program

# Test executable
echo "7. Testing executable..."
./simple_program

echo
echo "=== Build Complete ==="
echo "Files created:"
echo "- simple_program.o: Object file"
echo "- simple_program: Final executable"
echo
echo "Note: macOS uses Mach-O format, not ELF. The concepts are similar:"
echo "- Sections still exist (__TEXT, __DATA, __BSS)"
echo "- Custom sections can be created"
echo "- Memory layout can be controlled (though differently than ELF)"
