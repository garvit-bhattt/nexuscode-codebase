<template>
  <div class="monaco-editor-container" ref="container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'

// Import languages for syntax highlighting
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution'
import 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution'
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution'
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution'
import 'monaco-editor/esm/vs/basic-languages/go/go.contribution'
import 'monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution'
import 'monaco-editor/esm/vs/basic-languages/sql/sql.contribution'
import 'monaco-editor/esm/vs/basic-languages/mysql/mysql.contribution'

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
  'Golang': 'go', 'JavaScript': 'javascript', 'C#': 'csharp',
  'SQL': 'sql', 'MySQL': 'mysql'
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
      'minimap.background': '#121212',
      'editorGutter.background': '#121212',
      'editorWidget.background': '#1e1e1e'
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
  background: #121212;
  border-radius: 8px;
}
</style>
