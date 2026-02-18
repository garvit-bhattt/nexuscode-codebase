<template>
    <div class="monaco-diff-editor" ref="container"></div>
</template>

<script>
import * as monaco from 'monaco-editor'

export default {
    name: 'MonacoDiffEditor',
    props: {
        original: {
            type: String, // Left side (Actual Output)
            default: ''
        },
        modified: {
            type: String, // Right side (Expected Output)
            default: ''
        },
        language: {
            type: String,
            default: 'text/plain'
        },
        theme: {
            type: String,
            default: 'vs'
        }
    },
    data() {
        return {
            diffEditor: null,
            originalModel: null,
            modifiedModel: null
        }
    },
    watch: {
        original(v) {
            if (this.originalModel && v !== this.originalModel.getValue()) {
                this.originalModel.setValue(v)
            }
        },
        modified(v) {
            if (this.modifiedModel && v !== this.modifiedModel.getValue()) {
                this.modifiedModel.setValue(v)
            }
        },
        theme(v) {
            if (this.diffEditor) {
                monaco.editor.setTheme(v)
            }
        }
    },
    mounted() {
        this.initDiffEditor()
    },
    beforeDestroy() {
        if (this.diffEditor) {
            this.diffEditor.dispose()
        }
    },
    methods: {
        initDiffEditor() {
            if (!this.$refs.container) return

            this.diffEditor = monaco.editor.createDiffEditor(this.$refs.container, {
                originalEditable: true, // Allow user to paste their output if needed
                readOnly: false, // Right side editable for pasting expected output
                theme: this.theme,
                automaticLayout: true
            })

            this.originalModel = monaco.editor.createModel(this.original, this.language)
            this.modifiedModel = monaco.editor.createModel(this.modified, this.language)

            this.diffEditor.setModel({
                original: this.originalModel,
                modified: this.modifiedModel
            })

            // Update values on change
            this.modifiedModel.onDidChangeContent(() => {
                this.$emit('update:modified', this.modifiedModel.getValue())
            })
            this.originalModel.onDidChangeContent(() => {
                this.$emit('update:original', this.originalModel.getValue())
            })
        }
    }
}
</script>

<style scoped>
.monaco-diff-editor {
    width: 100%;
    height: 100%;
}
</style>
