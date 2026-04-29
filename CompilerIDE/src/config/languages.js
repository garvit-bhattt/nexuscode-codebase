export const LANGUAGES = [
  {
    id: 'cpp',
    name: 'C++',
    monaco: 'cpp',
    description: 'GCC 13 (C++20)',
    defaultCode: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, Nexus!" << std::endl;\n    return 0;\n}',
    config: {
      compile: {
        src_name: "main.cpp",
        exe_name: "main",
        max_cpu_time: 10000,
        max_real_time: 20000,
        max_memory: 1024 * 1024 * 1024,
        compile_command: "/usr/bin/g++ -DONLINE_JUDGE -O2 -w -fmax-errors=3 -std=c++20 {src_path} -lm -o {exe_path}",
      },
      run: {
        command: "{exe_path}",
        seccomp_rule: "c_cpp",
        env: ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8"]
      }
    }
  },
  {
    id: 'python3',
    name: 'Python 3',
    monaco: 'python',
    description: 'Python 3.12',
    defaultCode: 'print("Hello, Nexus!")',
    config: {
      compile: {
        src_name: "solution.py",
        exe_name: "solution.py",
        max_cpu_time: 3000,
        max_real_time: 10000,
        max_memory: 128 * 1024 * 1024,
        compile_command: "/usr/bin/python3 -m py_compile {src_path}",
      },
      run: {
        command: "/usr/bin/python3 -BS {exe_path}",
        seccomp_rule: null,
        env: ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8", "PYTHONIOENCODING=utf-8"]
      }
    }
  },
  {
    id: 'java',
    name: 'Java',
    monaco: 'java',
    description: 'Temurin 21',
    defaultCode: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Nexus!");\n    }\n}',
    config: {
      compile: {
        src_name: "Main.java",
        exe_name: "Main",
        max_cpu_time: 10000,
        max_real_time: 20000,
        max_memory: -1,
        compile_command: "/usr/bin/javac {src_path} -d {exe_dir}"
      },
      run: {
        command: "/usr/bin/java -cp {exe_dir} -XX:MaxRAM={max_memory}k Main",
        seccomp_rule: null,
        env: ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8"],
        memory_limit_check_only: 1
      }
    }
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    monaco: 'javascript',
    description: 'Node.js 20',
    defaultCode: 'console.log("Hello, Nexus!");',
    config: {
      compile: {
        src_name: "main.js",
        exe_name: "main.js",
        max_cpu_time: 10000,
        max_real_time: 20000,
        max_memory: 1024 * 1024 * 1024,
        compile_command: "/usr/bin/node --check {src_path}",
        env: ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8"]
      },
      run: {
        command: "/usr/bin/node {exe_path}",
        seccomp_rule: "node",
        env: ["LANG=en_US.UTF-8", "LANGUAGE=en_US:en", "LC_ALL=en_US.UTF-8"],
        memory_limit_check_only: 1
      }
    }
  }
];
