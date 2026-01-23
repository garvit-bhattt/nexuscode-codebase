from problem.models import ProblemIOMode


_default_env = ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8"]
# Backward compatibility: code below expects `default_env`
default_env = _default_env

# NOTE: All 6 languages are now operational (C, C++, Java, Python3, JavaScript, Golang)
# - Python3: Fixed to run .py source directly with -BS flags instead of .pyc bytecode
# - Java: Removed security manager flags (-Djava.security.manager) due to missing /etc/java_policy
# - Golang: Compiler (go 1.19.8) added to JudgeServer/Dockerfile
#
# Language configs are stored in DB (conf_sysoptions.languages) and loaded at runtime.
# To reset DB to these defaults: SysOptions.reset_languages()

_c_lang_config = {
    "template": """//PREPEND BEGIN
#include <stdio.h>
//PREPEND END

//TEMPLATE BEGIN
int add(int a, int b) {
  // code
}
//TEMPLATE END

//APPEND BEGIN
int main() {
  printf("%d\n", add(1, 2));
  return 0;
}
//APPEND END""",
    "compile": {
        "src_name": "main.c",
        "exe_name": "main",
        "max_cpu_time": 3000,
        "max_real_time": 10000,
        "max_memory": 256 * 1024 * 1024,
        "compile_command": "/usr/bin/gcc -DONLINE_JUDGE -O2 -w -fmax-errors=3 -std=c17 {src_path} -lm -o {exe_path}",
    },
    "run": {
        "command": "{exe_path}",
        "seccomp_rule": {ProblemIOMode.standard: "c_cpp", ProblemIOMode.file: "c_cpp_file_io"},
        "env": default_env
    }
}

_c_lang_spj_compile = {
    "src_name": "spj-{spj_version}.c",
    "exe_name": "spj-{spj_version}",
    "max_cpu_time": 3000,
    "max_real_time": 10000,
    "max_memory": 1024 * 1024 * 1024,
    "compile_command": "/usr/bin/gcc -DONLINE_JUDGE -O2 -w -fmax-errors=3 -std=c17 {src_path} -lm -o {exe_path}"
}

_c_lang_spj_config = {
    "exe_name": "spj-{spj_version}",
    "command": "{exe_path} {in_file_path} {user_out_file_path}",
    "seccomp_rule": "c_cpp"
}

_cpp_lang_config = {
    "template": """//PREPEND BEGIN
#include <iostream>
//PREPEND END

//TEMPLATE BEGIN
int add(int a, int b) {
  // code
}
//TEMPLATE END

//APPEND BEGIN
int main() {
  std::cout << add(1, 2) << std::endl;
  return 0;
}
//APPEND END""",
    "compile": {
        "src_name": "main.cpp",
        "exe_name": "main",
        "max_cpu_time": 10000,
        "max_real_time": 20000,
        "max_memory": 1024 * 1024 * 1024,
        "compile_command": "/usr/bin/g++ -DONLINE_JUDGE -O2 -w -fmax-errors=3 -std=c++20 {src_path} -lm -o {exe_path}",
    },
    "run": {
        "command": "{exe_path}",
        "seccomp_rule": {ProblemIOMode.standard: "c_cpp", ProblemIOMode.file: "c_cpp_file_io"},
        "env": default_env
    }
}

_cpp_lang_spj_compile = {
    "src_name": "spj-{spj_version}.cpp",
    "exe_name": "spj-{spj_version}",
    "max_cpu_time": 10000,
    "max_real_time": 20000,
    "max_memory": 1024 * 1024 * 1024,
    "compile_command": "/usr/bin/g++ -DONLINE_JUDGE -O2 -w -fmax-errors=3 -std=c++20 {src_path} -lm -o {exe_path}"
}

_cpp_lang_spj_config = {
    "exe_name": "spj-{spj_version}",
    "command": "{exe_path} {in_file_path} {user_out_file_path}",
    "seccomp_rule": "c_cpp"
}

_java_lang_config = {
    "template": """//PREPEND BEGIN
class Main {
//PREPEND END

//TEMPLATE BEGIN
  static int add(int a, int b) {
    // code
  }
//TEMPLATE END

//APPEND BEGIN
  public static void main(String [] args) {
    System.out.println(add(1, 2));
  }
}
//APPEND END""",
    "compile": {
        "src_name": "Main.java",
        "exe_name": "Main",
        "max_cpu_time": 5000,
        "max_real_time": 10000,
        "max_memory": -1,
        "compile_command": "/usr/bin/javac {src_path} -d {exe_dir}"
    },
    "run": {
        "command": "/usr/bin/java -cp {exe_dir} -XX:MaxRAM={max_memory}k Main",
        "seccomp_rule": None,
        "env": default_env,
        "memory_limit_check_only": 1
    }
}

# Note: Judge-server image currently includes: gcc, g++, python3, java, javac, node
# Go (golang) compiler is NOT included in the current judge-server build
# To enable Go support, add golang package to JudgeServer/Dockerfile

_py3_lang_config = {
    "template": """//PREPEND BEGIN
//PREPEND END

//TEMPLATE BEGIN
def add(a, b):
  # code

//TEMPLATE END

//APPEND BEGIN
print(add(1, 2))
//APPEND END""",
    "compile": {
        "src_name": "solution.py",
        "exe_name": "solution.py",
        "max_cpu_time": 3000,
        "max_real_time": 10000,
        "max_memory": 128 * 1024 * 1024,
        "compile_command": "/usr/bin/python3 -m py_compile {src_path}",
    },
    "run": {
        "command": "/usr/bin/python3 -BS {exe_path}",
        "seccomp_rule": "general",
        "env": default_env + ["PYTHONIOENCODING=utf-8"]
    }
}

_go_lang_config = {
    "template": """//PREPEND BEGIN
package main

import "fmt"
//PREPEND END

//TEMPLATE BEGIN
func add(a int, b int) int {
	// code
}
//TEMPLATE END

//APPEND BEGIN
func main() {
	fmt.Println(add(1, 2))
}
//APPEND END""",
    "compile": {
        "src_name": "main.go",
        "exe_name": "main",
        "max_cpu_time": 3000,
        "max_real_time": 5000,
        "max_memory": 1024 * 1024 * 1024,
        "compile_command": "/usr/bin/go build -o {exe_path} {src_path}",
        "env": ["GOCACHE=/tmp", "GOPATH=/tmp", "GOMAXPROCS=1"] + default_env
    },
    "run": {
        "command": "{exe_path}",
        "seccomp_rule": "golang",
        "env": ["GOMAXPROCS=1"] + default_env,
        "memory_limit_check_only": 1
    }
}

_node_lang_config = {
    "template": """//PREPEND BEGIN
//PREPEND END

//TEMPLATE BEGIN
function add(a, b) {
  // code
}
//TEMPLATE END

//APPEND BEGIN
console.log(add(1, 2))
//APPEND END""",
    "compile": {
        "src_name": "main.js",
        "exe_name": "main.js",
        "max_cpu_time": 3000,
        "max_real_time": 5000,
        "max_memory": 1024 * 1024 * 1024,
        "compile_command": "/usr/bin/node --check {src_path}",
        "env": default_env
    },
    "run": {
        "command": "/usr/bin/node {exe_path}",
        "seccomp_rule": "node",
        "env": default_env,
        "memory_limit_check_only": 1
    }
}

_generic_lang_config = {
    "template": """//PREPEND BEGIN
//PREPEND END

//TEMPLATE BEGIN
// code
//TEMPLATE END

//APPEND BEGIN
//APPEND END""",
    "compile": {
        "src_name": "solution",
        "exe_name": "solution",
        "max_cpu_time": 3000,
        "max_real_time": 5000,
        "max_memory": 1024 * 1024 * 1024,
        "compile_command": "/usr/bin/true",
    },
    "run": {
        "command": "/usr/bin/true",
        "seccomp_rule": None,
        "env": default_env,
        "memory_limit_check_only": 1
    }
}

languages = [
    {"config": _c_lang_config, "judge0_id": 50, "name": "C", "description": "GCC 13", "content_type": "text/x-csrc",
      "spj": {"compile": _c_lang_spj_compile, "config": _c_lang_spj_config}},
    {"config": _cpp_lang_config, "judge0_id": 54, "name": "C++", "description": "GCC 13", "content_type": "text/x-c++src", 
      "spj": {"compile": _cpp_lang_spj_compile, "config": _cpp_lang_spj_config}},
    {"config": _java_lang_config, "judge0_id": 62, "name": "Java", "description": "Temurin 21", "content_type": "text/x-java"},
    {"config": _py3_lang_config, "judge0_id": 71, "name": "Python3", "description": "Python 3.12", "content_type": "text/x-python"},
    {"config": _go_lang_config, "judge0_id": 60, "name": "Golang", "description": "Golang 1.22", "content_type": "text/x-go"},
    {"config": _node_lang_config, "judge0_id": 63, "name": "JavaScript", "description": "Node.js 20", "content_type": "text/javascript"},
    {"config": _generic_lang_config, "judge0_id": 70, "name": "Python2", "description": "Python 2.7", "content_type": "text/x-python"},
    {"config": _generic_lang_config, "judge0_id": 72, "name": "Ruby", "description": "Ruby 3.3", "content_type": "text/x-ruby"},
    {"config": _generic_lang_config, "judge0_id": 73, "name": "Rust", "description": "Rust 1.75", "content_type": "text/x-rustsrc"},
    {"config": _generic_lang_config, "judge0_id": 68, "name": "PHP", "description": "PHP 8.3", "content_type": "text/x-php"},
    {"config": _generic_lang_config, "judge0_id": 51, "name": "C#", "description": "Mono 6.12", "content_type": "text/x-csharp"},
    {"config": _generic_lang_config, "judge0_id": 83, "name": "Swift", "description": "Swift 5.9", "content_type": "text/x-swift"},
    {"config": _generic_lang_config, "judge0_id": 78, "name": "Kotlin", "description": "Kotlin 1.9", "content_type": "text/x-kotlin"},
    {"config": _generic_lang_config, "judge0_id": 61, "name": "Haskell", "description": "GHC 9.4", "content_type": "text/x-haskell"},
    {"config": _generic_lang_config, "judge0_id": 81, "name": "Scala", "description": "Scala 3.3", "content_type": "text/x-scala"},
    {"config": _generic_lang_config, "judge0_id": 67, "name": "Perl", "description": "Perl 5.38", "content_type": "text/x-perl"},
    {"config": _generic_lang_config, "judge0_id": 66, "name": "Pascal", "description": "FPC 3.2", "content_type": "text/x-pascal"},
    {"config": _generic_lang_config, "judge0_id": 59, "name": "Fortran", "description": "GFortran 13", "content_type": "text/x-fortran"},
    {"config": _generic_lang_config, "judge0_id": 64, "name": "Lua", "description": "Lua 5.4", "content_type": "text/x-lua"},
    {"config": _generic_lang_config, "judge0_id": 65, "name": "OCaml", "description": "OCaml 5.1", "content_type": "text/x-ocaml"},
    {"config": _generic_lang_config, "judge0_id": 55, "name": "Lisp", "description": "SBCL 2.3", "content_type": "text/x-common-lisp"},
    {"config": _generic_lang_config, "judge0_id": 69, "name": "Prolog", "description": "SWI-Prolog 9.0", "content_type": "text/x-prolog"},
    {"config": _generic_lang_config, "judge0_id": 74, "name": "TypeScript", "description": "TypeScript 5.3", "content_type": "text/typescript"},
    {"config": _generic_lang_config, "judge0_id": 46, "name": "Bash", "description": "Bash 5.2", "content_type": "text/x-sh"},
    {"config": _generic_lang_config, "judge0_id": 45, "name": "Assembly", "description": "NASM 2.16", "content_type": "text/x-nasm"},
    {"config": _generic_lang_config, "judge0_id": 85, "name": "SQL", "description": "SQLite 3.44", "content_type": "text/x-sql"},
    {"config": _generic_lang_config, "judge0_id": 76, "name": "Julia", "description": "Julia 1.10", "content_type": "text/x-julia"},
    {"config": _generic_lang_config, "judge0_id": 90, "name": "Dart", "description": "Dart 3.2", "content_type": "text/x-dart"},
    {"config": _generic_lang_config, "judge0_id": 87, "name": "F#", "description": ".NET 8", "content_type": "text/x-fsharp"},
    {"config": _generic_lang_config, "judge0_id": 58, "name": "Erlang", "description": "OTP 26", "content_type": "text/x-erlang"},
    {"config": _generic_lang_config, "judge0_id": 57, "name": "Elixir", "description": "Elixir 1.15", "content_type": "text/x-elixir"},
    {"config": _generic_lang_config, "judge0_id": 86, "name": "Clojure", "description": "Clojure 1.11", "content_type": "text/x-clojure"},
    {"config": _generic_lang_config, "judge0_id": 88, "name": "Groovy", "description": "Groovy 4.0", "content_type": "text/x-groovy"},
    {"config": _generic_lang_config, "judge0_id": 56, "name": "D", "description": "DMD 2.106", "content_type": "text/x-dsrc"},
    {"config": _generic_lang_config, "judge0_id": 47, "name": "Basic", "description": "FreeBASIC 1.10", "content_type": "text/x-basic"},
    {"config": _generic_lang_config, "judge0_id": 77, "name": "COBOL", "description": "GnuCOBOL 3.2", "content_type": "text/x-cobol"},
    {"config": _generic_lang_config, "judge0_id": 80, "name": "R", "description": "R 4.3", "content_type": "text/x-rsrc"},
    {"config": _generic_lang_config, "judge0_id": 82, "name": "Scheme", "description": "Gauche 0.9.12", "content_type": "text/x-scheme"},
    {"config": _generic_lang_config, "judge0_id": 84, "name": "VB.Net", "description": "vbnc 0.0", "content_type": "text/x-vb"},
    {"config": _generic_lang_config, "judge0_id": 79, "name": "Objective-C", "description": "Clang 17", "content_type": "text/x-objectivec"},
    {"config": _generic_lang_config, "judge0_id": 91, "name": "Ada", "description": "GNAT 13", "content_type": "text/x-ada"},
    {"config": _generic_lang_config, "judge0_id": 92, "name": "Zig", "description": "Zig 0.11", "content_type": "text/x-zig"},
    {"config": _generic_lang_config, "judge0_id": 93, "name": "Smalltalk", "description": "GNU Smalltalk 3.2.5", "content_type": "text/x-stsrc"},
    {"config": _generic_lang_config, "judge0_id": 94, "name": "Tcl", "description": "Tcl 8.6", "content_type": "text/x-tcl"},
    {"config": _generic_lang_config, "judge0_id": 95, "name": "V", "description": "V 0.4.4", "content_type": "text/x-vsrc"},
    {"config": _generic_lang_config, "judge0_id": 96, "name": "PowerShell", "description": "PowerShell 7.4", "content_type": "application/x-powershell"},
    {"config": _generic_lang_config, "judge0_id": 97, "name": "Racket", "description": "Racket 8.11", "content_type": "text/x-racket"},
    {"config": _generic_lang_config, "judge0_id": 98, "name": "Nix", "description": "Nix 2.18", "content_type": "text/x-nix"},
    {"config": _generic_lang_config, "judge0_id": 99, "name": "Nim", "description": "Nim 2.0.2", "content_type": "text/x-nim"},
    {"config": _generic_lang_config, "judge0_id": 100, "name": "CoffeeScript", "description": "CoffeeScript 2.7", "content_type": "text/coffeescript"},
    {"config": _generic_lang_config, "judge0_id": 101, "name": "Brainfuck", "description": "Brainfuck 0.1", "content_type": "text/x-brainfuck"},
]

