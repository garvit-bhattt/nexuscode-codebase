/* eslint-disable no-template-curly-in-string */
export default {
  methods: {
    registerSuggestions(monaco) {
      if (window.MonacoSuggestionsRegistered) return
      window.MonacoSuggestionsRegistered = true

      // Helper to create completion items with proper range
      const createKItems = (keywords, kind, range) => {
        return keywords.map((kw) => ({
          label: kw,
          kind: kind,
          insertText: kw,
          range: range
        }))
      }

      // 1. Python Suggestions
      const pythonKeywords = [
        'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
        'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
        'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
        'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield'
      ]
      const pythonBuiltins = [
        'abs', 'all', 'any', 'ascii', 'bin', 'bool', 'breakpoint', 'bytearray',
        'bytes', 'callable', 'chr', 'classmethod', 'compile', 'complex', 'delattr',
        'dict', 'dir', 'divmod', 'enumerate', 'eval', 'exec', 'filter', 'float',
        'format', 'frozenset', 'getattr', 'globals', 'hasattr', 'hash', 'help',
        'hex', 'id', 'input', 'int', 'isinstance', 'issubclass', 'iter', 'len',
        'list', 'locals', 'map', 'max', 'memoryview', 'min', 'next', 'object',
        'oct', 'open', 'ord', 'pow', 'print', 'property', 'range', 'repr',
        'reversed', 'round', 'set', 'setattr', 'slice', 'sorted', 'staticmethod',
        'str', 'sum', 'super', 'tuple', 'type', 'vars', 'zip'
      ]

      monaco.languages.registerCompletionItemProvider('python', {
        provideCompletionItems: (model, position) => {
          const word = model.getWordUntilPosition(position)
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          }
          const suggestions = [
            ...createKItems(pythonKeywords, monaco.languages.CompletionItemKind.Keyword, range),
            ...createKItems(pythonBuiltins, monaco.languages.CompletionItemKind.Function, range),
            {
              label: 'for',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'for ${1:i} in range(${2:n}):\n\t${0:pass}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'For loop',
              range: range
            },
            {
              label: 'if',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'if ${1:condition}:\n\t${0:pass}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'If statement',
              range: range
            },
            {
              label: 'def',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'def ${1:function_name}(${2:args}):\n\t${0:pass}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Function definition',
              range: range
            },
            {
              label: 'while',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'while ${1:condition}:\n\t${0:pass}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'While loop',
              range: range
            }
          ]
          return { suggestions: suggestions }
        }
      })

      // 2. C++ Suggestions
      const cppKeywords = [
        'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
        'return', 'int', 'long', 'float', 'double', 'char', 'bool', 'void', 'const',
        'static', 'struct', 'class', 'public', 'private', 'protected', 'virtual',
        'override', 'new', 'delete', 'namespace', 'using', 'std', 'vector', 'map',
        'set', 'string', 'cout', 'cin', 'endl', 'include', 'iostream', 'algorithm',
        'cmath', 'cstdio', 'bits/stdc++.h'
      ]

      const cppProvider = {
        provideCompletionItems: (model, position) => {
          const word = model.getWordUntilPosition(position)
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          }
          const suggestions = [
            ...createKItems(cppKeywords, monaco.languages.CompletionItemKind.Keyword, range),
            {
              label: 'main',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'int main() {\n\t${0}\n\treturn 0;\n}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Main function',
              range: range
            },
            {
              label: 'include',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: '#include <${1:iostream}>',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Include header',
              range: range
            },
            {
              label: 'for',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n\t${0}\n}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'For loop',
              range: range
            },
            {
              label: 'cout',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'std::cout << ${1:value} << std::endl;',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Print to console',
              range: range
            }
          ]
          return { suggestions: suggestions }
        }
      }
      monaco.languages.registerCompletionItemProvider('cpp', cppProvider)
      monaco.languages.registerCompletionItemProvider('c', cppProvider)

      // 3. Java Suggestions
      const javaKeywords = [
        'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
        'class', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends',
        'final', 'finally', 'float', 'for', 'if', 'implements', 'import', 'instanceof',
        'int', 'interface', 'long', 'native', 'new', 'package', 'private', 'protected',
        'public', 'return', 'short', 'static', 'strictfp', 'super', 'switch',
        'synchronized', 'this', 'throw', 'throws', 'transient', 'try', 'void',
        'volatile', 'while', 'String', 'System', 'out', 'println'
      ]

      monaco.languages.registerCompletionItemProvider('java', {
        provideCompletionItems: (model, position) => {
          const word = model.getWordUntilPosition(position)
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          }
          return {
            suggestions: [
              ...createKItems(javaKeywords, monaco.languages.CompletionItemKind.Keyword, range),
              {
                label: 'main',
                kind: monaco.languages.CompletionItemKind.Snippet,
                insertText: 'public static void main(String[] args) {\n\t${0}\n}',
                insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                documentation: 'Main method',
                range: range
              },
              {
                label: 'println',
                kind: monaco.languages.CompletionItemKind.Snippet,
                insertText: 'System.out.println(${1:value});',
                insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                documentation: 'Print line',
                range: range
              }
            ]
          }
        }
      })

      // 4. JavaScript & TypeScript Suggestions
      const jsKeywords = [
        'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
        'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'function',
        'if', 'import', 'in', 'instanceof', 'new', 'return', 'super', 'switch',
        'this', 'throw', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield',
        'async', 'await'
      ]
      const jsBuiltins = [
        'console', 'window', 'document', 'Math', 'JSON', 'Promise', 'Object', 'Array',
        'Error', 'String', 'Number', 'Boolean', 'setTimeout', 'setInterval',
        'clearTimeout', 'clearInterval', 'fetch', 'localStorage', 'sessionStorage'
      ]

      const jsProvider = {
        provideCompletionItems: (model, position) => {
          const word = model.getWordUntilPosition(position)
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          }
          const suggestions = [
            ...createKItems(jsKeywords, monaco.languages.CompletionItemKind.Keyword, range),
            ...createKItems(jsBuiltins, monaco.languages.CompletionItemKind.Class, range),
            {
              label: 'clg',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'console.log(${1:value})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Console Log',
              range: range
            },
            {
              label: 'fe',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: '${1:array}.forEach(${2:item} => {\n\t${0}\n})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'ForEach loop',
              range: range
            },
            {
              label: 'prom',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'new Promise((resolve, reject) => {\n\t${0}\n})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'New Promise',
              range: range
            }
          ]
          return { suggestions: suggestions }
        }
      }

      monaco.languages.registerCompletionItemProvider('javascript', jsProvider)
      monaco.languages.registerCompletionItemProvider('typescript', jsProvider)
    }
  }
}
