<template>
  <div class="monaco-editor-container" ref="container"></div>
</template>
<script>
import * as monaco from 'monaco-editor'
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
          'C#': 'csharp'
        }
        const monacoLang = map[newLang] || newLang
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
          { token: 'comment', foreground: '334e5a', fontStyle: 'italic' }, // Deep Teal-Cyan
          { token: 'string', foreground: '00f5ff' }, // Neon Cyan
          { token: 'number', foreground: '39ff14' }, // Neon Green
          { token: 'type', foreground: '00f5d4' }, // Neon Teal
          { token: 'delimiter', foreground: '5eead4' },
          { token: 'identifier', foreground: 'e2e8f0' },
          { token: 'operator', foreground: 'ff007f' }
        ],
        colors: {
          'editor.background': '#080D17', // Deep Space Black/Blue
          'editor.foreground': '#e2e8f0',
          'editorLineNumber.foreground': '#1e293b',
          'editorLineNumber.activeForeground': '#00f5ff',
          'editor.selectionBackground': '#1e293b',
          'editor.inactiveSelectionBackground': '#1e293b',
          'editor.lineHighlightBackground': '#080D17', // No highlight to keep it clean
          'editorBracketMatch.background': '#00f5ff44',
          'editorBracketMatch.border': '#00f5ff',
          // Minimap & Gutter
          'minimap.background': '#080D17',
          'minimapSlider.background': '#080D17',
          'minimapSlider.hoverBackground': '#1e293b44',
          'minimapSlider.activeBackground': '#1e293b66',
          'editorGutter.background': '#080D17',
          'editor.background': '#080D17',
          'editorWidget.background': '#080D17'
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
        'C#': 'csharp'
      }
      const monacoLang = map[this.language] || this.language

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
    }
  }
}
</script>

<style scoped>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #080D17;
  /* Force base background */
}
</style>
