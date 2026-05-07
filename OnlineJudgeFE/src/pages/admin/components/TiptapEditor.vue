<template>
  <div class="rich-editor-wrapper">
    <div class="editor-toolbar">
      <button type="button" @click="execCommand('bold')" title="Bold"><b>B</b></button>
      <button type="button" @click="execCommand('italic')" title="Italic"><i>I</i></button>
      <button type="button" @click="execCommand('underline')" title="Underline"><u>U</u></button>
      <span class="separator">|</span>
      <button type="button" @click="execCommand('insertOrderedList')" title="Ordered List">1.</button>
      <button type="button" @click="execCommand('insertUnorderedList')" title="Bullet List">•</button>
      <span class="separator">|</span>
      <button type="button" @click="insertLink" title="Link">🔗</button>
      <button type="button" @click="insertImage" title="Image">🖼</button>
      <span class="separator">|</span>
      <select @change="formatBlock($event)" title="Heading">
        <option value="">Normal</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
      </select>
    </div>
    <div 
      ref="editor" 
      class="editor-content" 
      contenteditable="true"
      @input="onInput"
      @paste="onPaste"
    ></div>
  </div>
</template>

<script>
export default {
  name: 'TiptapEditor',
  props: {
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: 'Write something...'
    }
  },
  data() {
    return {
      content: this.value || ''
    }
  },
  watch: {
    value(newVal) {
      if (newVal !== this.content) {
        this.content = newVal
        if (this.$refs.editor && this.$refs.editor.innerHTML !== newVal) {
          this.$refs.editor.innerHTML = newVal
        }
      }
    }
  },
  mounted() {
    if (this.value) {
      this.$refs.editor.innerHTML = this.value
    }
  },
  methods: {
    onInput(e) {
      this.content = e.target.innerHTML
      this.$emit('input', this.content)
      this.$emit('change', this.content)
    },
    onPaste(e) {
      e.preventDefault()
      const text = e.clipboardData.getData('text/html') || e.clipboardData.getData('text/plain')
      document.execCommand('insertHTML', false, text)
    },
    execCommand(command) {
      document.execCommand(command, false, null)
      this.$refs.editor.focus()
    },
    formatBlock(e) {
      const value = e.target.value
      if (value) {
        document.execCommand('formatBlock', false, value)
      } else {
        document.execCommand('formatBlock', false, 'p')
      }
      e.target.value = ''
      this.$refs.editor.focus()
    },
    insertLink() {
      const url = prompt('Enter URL:')
      if (url) {
        document.execCommand('createLink', false, url)
      }
      this.$refs.editor.focus()
    },
    insertImage() {
      const url = prompt('Enter image URL:')
      if (url) {
        document.execCommand('insertImage', false, url)
      }
      this.$refs.editor.focus()
    }
  }
}
</script>

<style scoped>
.rich-editor-wrapper {
  border: var(--nexus-border-width) solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 8px 10px;
  background: #f5f7fa;
  border-bottom: var(--nexus-border-width) solid #dcdfe6;
  gap: 4px;
}

.editor-toolbar button {
  width: 30px;
  height: 30px;
  border: var(--nexus-border-width) solid #dcdfe6;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor-toolbar button:hover {
  background: #e4e7ed;
  border-color: #c0c4cc;
}

.editor-toolbar select {
  height: 30px;
  border: var(--nexus-border-width) solid #dcdfe6;
  border-radius: 4px;
  padding: 0 8px;
  background: #fff;
  cursor: pointer;
}

.separator {
  color: #dcdfe6;
  margin: 0 4px;
}

.editor-content {
  min-height: 200px;
  max-height: 400px;
  padding: 12px 15px;
  overflow-y: auto;
  outline: none;
  font-size: 14px;
  line-height: 1.6;
  direction: ltr !important;
  text-align: left !important;
}

.editor-content:empty:before {
  content: attr(data-placeholder);
  color: #c0c4cc;
}

.editor-content:focus {
  background: #fafafa;
}

.editor-content p {
  margin: 0 0 10px 0;
}

.editor-content h1, 
.editor-content h2, 
.editor-content h3 {
  margin: 15px 0 10px 0;
}

.editor-content ul,
.editor-content ol {
  margin: 10px 0;
  padding-left: 20px;
}

.editor-content img {
  max-width: 100%;
  height: auto;
}

.editor-content a {
  color: #409eff;
}

.editor-content pre,
.editor-content code {
  background: #f5f7fa;
  padding: 2px 5px;
  border-radius: 3px;
  font-family: monospace;
}

.editor-content blockquote {
  border-left: var(--nexus-border-width) solid #409eff;
  padding-left: 10px;
  margin: 10px 0;
  color: #666;
}
</style>
