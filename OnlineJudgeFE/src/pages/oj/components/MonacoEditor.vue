<template>
  <div class="monaco-editor-container" ref="container"></div>
</template>
<script>
import * as monaco from 'monaco-editor/esm/vs/editor/editor.main'
import formattingMixin from './mixins/formatting'
import suggestionsMixin from './mixins/suggestions'

export default {
  name: 'MonacoEditor',
  mixins: [formattingMixin, suggestionsMixin],
  props: {
    value: {
      type: String,
      default: ''
    },
    language: {
      type: String,
      default: 'javascript'
    },
    theme: {
      type: String,
      default: 'vs' // 'vs', 'vs-dark', 'hc-black'
    },
    options: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      editor: null
    }
  },
  watch: {
    value(newValue) {
      if (this.editor && newValue !== this.editor.getValue()) {
        this.editor.setValue(newValue)
      }
    },
    language(newLang) {
      if (this.editor) {
        const map = {
          'C': 'c',
          'C++': 'cpp',
          'Java': 'java',
          'Python2': 'python',
          'Python3': 'python',
          'Golang': 'go',
          'JavaScript': 'javascript',
          'C#': 'csharp',
          'SQL': 'sql',
          'MySQL': 'sql',
          'mysql': 'sql',
          'sql': 'sql'
        }
        const monacoLang = map[newLang] || newLang.toLowerCase()
        console.log('[Monaco] Switching language to:', monacoLang)
        monaco.editor.setModelLanguage(this.editor.getModel(), monacoLang)
      }
    },
    theme(newTheme) {
      if (this.editor) {
        monaco.editor.setTheme(newTheme)
      }
    },
    options: {
      deep: true,
      handler(options) {
        if (this.editor) {
          this.editor.updateOptions(options)
        }
      }
    }
  },
  mounted() {
    this.initEditor()
    // Deep-Fix: Delay layout to ensure flex-basis has resolved
    setTimeout(() => {
      if (this.editor) this.editor.layout()
    }, 200)
  },
  beforeDestroy() {
    if (this.editor) {
      this.editor.dispose()
    }
  },
  methods: {
    formatCode() {
      if (this.editor) {
        this.editor.focus()
        this.editor.trigger('source', 'editor.action.formatDocument')
      }
    },
    layout() {
      if (this.editor) {
        this.editor.layout()
      }
    },
    initEditor() {
      if (!this.$refs.container) return

      // Register Custom Formatters (from mixin)
      this.registerFormatters(monaco)
      // Register Custom Suggestions
      this.registerSuggestions(monaco)

      // Define Nexus Dark Theme (VS Code Premium)
      monaco.editor.defineTheme('nexus-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: '#569cd6', fontStyle: 'bold' }, // VS Code Blue
          { token: 'comment', foreground: '#6a9955', fontStyle: 'italic' }, // VS Code Green
          { token: 'string', foreground: '#ce9178' }, // VS Code Orange/Salmon
          { token: 'number', foreground: '#b5cea8' }, // VS Code Light Green
          { token: 'type', foreground: '#4ec9b0' }, // VS Code Teal
          { token: 'class', foreground: '#4ec9b0' },
          { token: 'function', foreground: '#dcdcaa' }, // VS Code Yellow
          { token: 'variable', foreground: '#9cdcfe' }, // VS Code Light Blue
          { token: 'operator', foreground: '#d4d4d4' },
          { token: 'delimiter', foreground: '#d4d4d4' },
          { token: 'identifier', foreground: '#9cdcfe' }
        ],
        colors: {
          'editor.background': '#121212', // Deep Onyx
          'editor.foreground': '#d4d4d4',
          'editorLineNumber.foreground': '#454545',
          'editorLineNumber.activeForeground': '#c6c6c6',
          'editor.selectionBackground': '#264f78',
          'editor.inactiveSelectionBackground': '#3a3d41',
          'editor.lineHighlightBackground': '#1a1a1a',
          'editorBracketMatch.background': '#00d4ff33',
          'editorBracketMatch.border': '#00d4ff',
          'editorCursor.foreground': '#aeafad',
          'editorIndentGuide.background': '#2b2b2b',
          'editorIndentGuide.activeBackground': '#3b3b3b',
          // Minimap & Gutter
          'minimap.background': '#121212',
          'editorGutter.background': '#121212',
          'editorWidget.background': '#1e1e1e',
          'editorSuggestWidget.background': '#1e1e1e',
          'editorSuggestWidget.border': '#333333',
          'editorSuggestWidget.selectedBackground': '#2a2d2e'
        }
      })

      const map = {
        'C': 'c',
        'C++': 'cpp',
        'Java': 'java',
        'Python2': 'python',
        'Python3': 'python',
        'Golang': 'go',
        'JavaScript': 'javascript',
        'C#': 'csharp',
        'SQL': 'sql',
        'MySQL': 'sql',
        'mysql': 'sql',
        'sql': 'sql'
      }
      const monacoLang = map[this.language] || this.language.toLowerCase()

      const currentTheme = this.theme === 'vs-dark' ? 'nexus-dark' : this.theme
      this.editor = monaco.editor.create(this.$refs.container, {
        value: this.value,
        language: monacoLang,
        theme: currentTheme,
        automaticLayout: true,
        minimap: {
          enabled: false
        },
        readOnly: false,
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
        fontLigatures: true,
        fontSize: 14,
        lineHeight: 22,
        scrollBeyondLastLine: false,
        renderWhitespace: 'none',
        // Premium UX Options
        'bracketPairColorization.enabled': true,
        'guides.bracketPairs': 'active',
        smoothScrolling: true,
        cursorBlinking: 'expand',
        cursorSmoothCaretAnimation: 'on',
        padding: { top: 16, bottom: 16 },
        fixedOverflowWidgets: false,
        // Sticky Scroll (Context Headers)
        'stickyScroll.enabled': true,
        // Smart Indentation & Formatting Features
        trimAutoWhitespace: true,
        // Advanced IntelliSense
        suggestOnTriggerCharacters: true,
        acceptSuggestionOnEnter: 'on',
        quickSuggestions: {
          other: true,
          comments: true,
          strings: true
        },
        suggest: {
          snippetsPreventQuickSuggestions: false,
          showIcons: true
        },
        snippetSuggestions: 'top',
        wordBasedSuggestions: true,
        parameterHints: {
          enabled: true
        },
        wordWrap: 'on',
        ...this.options
      })

      // Event listener for content changes
      this.editor.onDidChangeModelContent(() => {
        const value = this.editor.getValue()
        this.$emit('input', value)
        this.$emit('change', value)
      })

      // NEW: Paste Event for Anti-Cheat
      this.editor.onDidPaste((e) => {
        // Find the pasted text in the editor
        const pastedText = this.editor.getModel().getValueInRange(e.range)
        this.$emit('paste', {
          text: pastedText,
          range: e.range
        })
      })
    }
  }
}
</script>

<style scoped>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #121212;
  /* Force base background */
}
</style>
