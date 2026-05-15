<template>
  <div class="viva-code-editor">
    <div class="editor-toolbar">
      <Select v-model="selectedLanguage" size="small" style="width: 120px">
        <Option v-for="lang in languages" :key="lang.value" :value="lang.value">
          {{ lang.label }}
        </Option>
      </Select>
    </div>
    <div class="editor-container" ref="editorContainer">
      <textarea ref="editor" :value="value" @input="$emit('input', $event.target.value)"
                class="code-textarea" :placeholder="placeholder"></textarea>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VivaCodeEditor',
  props: {
    value: { type: String, default: '' },
    language: { type: String, default: 'python' },
    placeholder: { type: String, default: 'Write your code here...' }
  },
  data () {
    return {
      selectedLanguage: this.language,
      languages: [
        { value: 'python', label: 'Python' },
        { value: 'java', label: 'Java' },
        { value: 'cpp', label: 'C++' },
        { value: 'c', label: 'C' },
        { value: 'javascript', label: 'JavaScript' },
        { value: 'go', label: 'Go' },
        { value: 'rust', label: 'Rust' }
      ]
    }
  },
  watch: {
    selectedLanguage (lang) {
      this.$emit('language-change', lang)
    }
  }
}
</script>

<style scoped>
.viva-code-editor {
  border: 1px solid #dcdee2;
  border-radius: 4px;
  overflow: hidden;
}
.editor-toolbar {
  padding: 8px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdee2;
}
.editor-container {
  min-height: 200px;
}
.code-textarea {
  width: 100%;
  min-height: 200px;
  padding: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  border: none;
  outline: none;
  resize: vertical;
  tab-size: 4;
}
.code-textarea:focus {
  box-shadow: inset 0 0 0 1px #2d8cf0;
}
</style>
