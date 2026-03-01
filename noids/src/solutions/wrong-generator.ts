/**
 * WrongCodeGenerator mutates correct code into various types of "wrong" code.
 */
export class WrongCodeGenerator {
  /**
   * Generates a "Wrong Answer" version of the code.
   * Simple mutation: replace some numbers or logic.
   */
  static generateWA(code: string, language: string): string {
    // 1. Try to swap common logic operators (Safe for almost all languages)
    let mutated = code;
    if (Math.random() > 0.5) {
      mutated = mutated.replace(/==/g, '!=');
    } else {
      mutated = mutated.replace(/< /g, '<= ');
    }

    // 2. Language specific return tweaks (only if they look safe)
    if (language === 'python3' || language === 'python') {
        mutated = mutated.replace(/return\s+(true|false|True|False)/gi, (m) => {
            const low = m.toLowerCase();
            if (low.includes('true')) return m.replace(/true/i, 'False');
            return m.replace(/false/i, 'True');
        });
    } else if (language === 'cpp' || language === 'c' || language === 'java') {
        mutated = mutated.replace(/return\s+(true|false);/g, (m) => {
            return m.includes('true') ? 'return false;' : 'return true;';
        });
    }

    if (mutated === code) {
        // Fallback: append something that might break logic but not syntax
        return code + (language === 'python3' ? "\n# Noid WA manual break\nif False: pass" : "\n// Noid WA manual break");
    }
    
    return mutated;
  }

  /**
   * Generates a "Compile Error" version of the code.
   */
  static generateCE(code: string, language: string): string {
    if (language === 'cpp' || language === 'c' || language === 'java') {
      return code.replace(/;/g, ''); // Remove semicolons
    }
    if (language === 'python3' || language === 'python') {
      return "  " + code; // Indentation error
    }
    return "/// INVALID CODE FOR CE ///\n" + code;
  }

  /**
   * Generates a "Runtime Error" version.
   */
  static generateRE(code: string, language: string): string {
    if (language === 'python3' || language === 'python') {
      return "raise Exception('Noid Runtime Error Mutation')\n" + code;
    }
    if (language === 'cpp' || language === 'c') {
      return "#include <stdexcept>\nint __error = *(int*)0;\n" + code; // Null pointer dereference
    }
    if (language === 'java') {
      const replacedReturn = code.replace(/return\s+[^;]+;/, 'throw new RuntimeException("Noid RE Mutation");');
      if (replacedReturn !== code) {
        return replacedReturn;
      }
      return code + "\nclass __NoidRuntimeBoom { static { int x = 1 / 0; } }";
    }
    return "throw new Error('RE Mutation');\n" + code;
  }

  /**
   * Choose a random failure type
   */
  static generateFailure(code: string, language: string): string {
    const rand = Math.random();
    if (rand < 0.6) return this.generateWA(code, language);
    if (rand < 0.8) return this.generateRE(code, language);
    return this.generateCE(code, language);
  }
}
