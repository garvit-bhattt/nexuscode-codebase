/**
 * WrongCodeGenerator mutates correct code into various types of "wrong" code.
 */
export class WrongCodeGenerator {
  /**
   * Generates a "Wrong Answer" version of the code.
   * Simple mutation: replace some numbers or logic.
   */
  static generateWA(code: string, language: string): string {
    // Replace "return x" with "return x + 1" or similar
    if (language === 'python3' || language === 'python') {
      return code.replace(/return\s+(.+)/g, (match, p1) => {
        if (p1.trim() === 'None') return match;
        return `return (${p1}) + 1 # Bot WA mutation`;
      });
    }
    if (language === 'cpp' || language === 'c' || language === 'java') {
      return code.replace(/return\s+([^;]+);/g, (match, p1) => {
        return `return (${p1}) + 1; // Bot WA mutation`;
      });
    }
    return code + "\n// This is a mutated version to ensure WA";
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
      return "raise Exception('Bot Runtime Error Mutation')\n" + code;
    }
    if (language === 'cpp' || language === 'c') {
      return "#include <stdexcept>\nint __error = *(int*)0;\n" + code; // Null pointer dereference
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
