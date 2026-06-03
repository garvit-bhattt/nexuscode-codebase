import React from 'react';
import Editor from '@monaco-editor/react';

// Maps user language names to Monaco-supported language IDs
const MAP_LANGUAGE_TO_MONACO = {
  'python': 'python',
  'python3': 'python',
  'cpp': 'cpp',
  'c++': 'cpp',
  'C++': 'cpp',
  'java': 'java',
  'Java': 'java',
  'javascript': 'javascript',
  'JavaScript': 'javascript',
  'js': 'javascript',
  'sql': 'sql',
  'SQL': 'sql',
  'go': 'go',
  'Go': 'go'
};

export default function CodeEditor({
  value,
  onChange,
  language = 'python3',
  theme = 'vs-dark',
  disabled = false,
  className = '',
  height = '100%',
  options = {},
  ...props
}) {
  const monacoLanguage = MAP_LANGUAGE_TO_MONACO[language] || language;

  const handleEditorChange = (val) => {
    if (onChange) {
      onChange(val || '');
    }
  };

  const defaultOptions = {
    fontSize: 14,
    fontFamily: "'Fira Code', 'JetBrains Mono', 'Courier New', Courier, monospace",
    automaticLayout: true,
    wordWrap: 'on',
    minimap: { enabled: false },
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    lineNumbers: 'on',
    renderLineHighlight: 'all',
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    smoothScrolling: true,
    bracketPairColorization: { enabled: true },
    fontLigatures: true,
    readOnly: disabled,
    scrollbar: {
      vertical: 'visible',
      horizontal: 'visible',
      useShadows: false,
      verticalScrollbarSize: 10,
      horizontalScrollbarSize: 10,
    },
    ...options
  };

  return (
    <div className={`w-full h-full rounded-2xl border border-[#1F1F23]/60 bg-[#0E0E10] shadow-2xl relative overflow-hidden ${className}`}>
      <Editor
        height={height}
        language={monacoLanguage}
        theme={theme}
        value={value}
        onChange={handleEditorChange}
        options={defaultOptions}
        loading={
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0E0E10] text-[#A1A1AA] gap-3">
            <div className="w-6 h-6 border-2 border-[#F97316] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-500">
              Initializing IDE...
            </span>
          </div>
        }
        {...props}
      />
    </div>
  );
}
