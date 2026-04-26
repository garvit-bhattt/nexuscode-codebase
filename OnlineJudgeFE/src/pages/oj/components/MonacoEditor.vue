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

      // Define Nexus Dark Theme
      monaco.editor.defineTheme('nexus-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: 'ff007f', fontStyle: 'bold' }, // Vibrant Pink
          { token: 'comment', foreground: '6272a4', fontStyle: 'italic' }, // Dracula Blue-Grey
          { token: 'string', foreground: 'f1fa8c' }, // Dracula Yellow
          { token: 'number', foreground: 'bd93f9' }, // Dracula Purple
          { token: 'type', foreground: '50fa7b' }, // Dracula Green
          { token: 'delimiter', foreground: 'e2e8f0' },
          { token: 'identifier', foreground: 'e2e8f0' },
          { token: 'operator', foreground: 'ff79c6' }
        ],
        colors: {
          'editor.background': '#0a0a0a', // Onyx Stealth Black
          'editor.foreground': '#e2e8f0',
          'editorLineNumber.foreground': '#334155',
          'editorLineNumber.activeForeground': '#ff007f',
          'editor.selectionBackground': '#334155',
          'editor.inactiveSelectionBackground': '#1e293b',
          'editor.lineHighlightBackground': '#0f172a',
          'editorBracketMatch.background': '#ff007f33',
          'editorBracketMatch.border': '#ff007f',
          // Minimap & Gutter
          'minimap.background': '#0a0a0a',
          'minimapSlider.background': '#0a0a0a',
          'minimapSlider.hoverBackground': '#1e293b44',
          'minimapSlider.activeBackground': '#1e293b66',
          'editorGutter.background': '#0a0a0a',
          'editorWidget.background': '#0a0a0a'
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
  background-color: #0a0a0a;
  /* Force base background */
}
</style>
