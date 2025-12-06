<template>
  <div class="monaco-editor-container" ref="container"></div>
</template>

<script>
import * as monaco from 'monaco-editor'
import formattingMixin from './mixins/formatting'

export default {
  name: 'MonacoEditor',
  mixins: [formattingMixin],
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

      this.editor = monaco.editor.create(this.$refs.container, {
        value: this.value,
        language: monacoLang,
        theme: this.theme,
        automaticLayout: true, // Resize automatically
        minimap: {
          enabled: true
        },
        readOnly: false,
        fontFamily: "'JetBrains Mono', 'Consolas', 'Monaco', monospace",
        fontLigatures: true, // Enable Ligatures
        fontSize: 14,
        scrollBeyondLastLine: false,
        renderWhitespace: 'none',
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
}
</style>
