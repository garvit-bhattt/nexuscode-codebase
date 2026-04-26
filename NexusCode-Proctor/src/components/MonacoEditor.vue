<template>
  <div class="monaco-editor-container" ref="container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'

const props = defineProps({
  modelValue: { type: String, default: '' },
  language: { type: String, default: 'javascript' },
  theme: { type: String, default: 'nexus-dark' }
})

const emit = defineEmits(['update:modelValue'])

const container = ref(null)
let editor = null

const langMap = {
  'C': 'c', 'C++': 'cpp', 'Java': 'java',
  'Python2': 'python', 'Python3': 'python',
  'Golang': 'go', 'JavaScript': 'javascript', 'C#': 'csharp'
}

function getMonacoLang(lang) {
  return langMap[lang] || lang
}

watch(() => props.modelValue, (val) => {
  if (editor && val !== editor.getValue()) {
    editor.setValue(val)
  }
})

watch(() => props.language, (lang) => {
  if (editor) {
    monaco.editor.setModelLanguage(editor.getModel(), getMonacoLang(lang))
  }
})

onMounted(() => {
  if (!container.value) return

  monaco.editor.defineTheme('nexus-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'ff007f', fontStyle: 'bold' },
      { token: 'comment', foreground: '334e5a', fontStyle: 'italic' },
      { token: 'string', foreground: '00f5ff' },
      { token: 'number', foreground: '39ff14' },
      { token: 'type', foreground: '00f5d4' },
      { token: 'delimiter', foreground: '5eead4' },
      { token: 'identifier', foreground: 'e2e8f0' },
      { token: 'operator', foreground: 'ff007f' }
    ],
    colors: {
      'editor.background': '#0d0d0d',
      'editor.foreground': '#e2e8f0',
      'editorLineNumber.foreground': '#1e293b',
      'editorLineNumber.activeForeground': '#6366f1',
      'editor.selectionBackground': '#1e293b',
      'editor.lineHighlightBackground': '#0d0d0d',
      'editorBracketMatch.background': '#6366f144',
      'editorBracketMatch.border': '#6366f1',
      'minimap.background': '#0d0d0d',
      'editorGutter.background': '#0d0d0d',
      'editorWidget.background': '#111111'
    }
  })

  editor = monaco.editor.create(container.value, {
    value: props.modelValue,
    language: getMonacoLang(props.language),
    theme: 'nexus-dark',
    automaticLayout: true,
    minimap: { enabled: false },
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
    fontLigatures: true,
    fontSize: 14,
    lineHeight: 22,
    scrollBeyondLastLine: false,
    renderWhitespace: 'none',
    smoothScrolling: true,
    cursorBlinking: 'expand',
    cursorSmoothCaretAnimation: 'on',
    padding: { top: 16, bottom: 16 },
    trimAutoWhitespace: true,
    suggestOnTriggerCharacters: true,
    quickSuggestions: { other: true, comments: true, strings: true },
    snippetSuggestions: 'top',
    wordBasedSuggestions: 'currentDocument',
    parameterHints: { enabled: true },
    wordWrap: 'on',
    'bracketPairColorization.enabled': true,
    'guides.bracketPairs': 'active',
    'stickyScroll.enabled': true
  })

  editor.onDidChangeModelContent(() => {
    emit('update:modelValue', editor.getValue())
  })
})

onUnmounted(() => {
  if (editor) editor.dispose()
})

defineExpose({
  getEditor: () => editor,
  formatCode: () => {
    if (editor) {
      editor.focus()
      editor.trigger('source', 'editor.action.formatDocument')
    }
  }
})
</script>

<style scoped>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #0d0d0d;
  border-radius: 8px;
}
</style>
