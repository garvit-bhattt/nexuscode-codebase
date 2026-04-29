import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';

const CodeEditor = ({ language, code, onChange }) => {
  const editorRef = useRef(null);
  const monacoInstance = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      monacoInstance.current = monaco.editor.create(editorRef.current, {
        value: code,
        language: language || 'cpp',
        theme: 'vs-dark',
        fontSize: 14,
        fontFamily: 'JetBrains Mono',
        automaticLayout: true,
        minimap: { enabled: false },
        padding: { top: 20 },
        scrollBeyondLastLine: false,
        lineNumbers: 'on',
        renderLineHighlight: 'all',
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: true,
        smoothScrolling: true,
        bracketPairColorization: { enabled: true },
        fontLigatures: true,
        backgroundColor: '#050505'
      });

      monacoInstance.current.onDidChangeModelContent(() => {
        onChange(monacoInstance.current.getValue());
      });
    }

    return () => {
      if (monacoInstance.current) {
        monacoInstance.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (monacoInstance.current) {
      const model = monacoInstance.current.getModel();
      if (model && language) {
        monaco.editor.setModelLanguage(model, language);
      }
    }
  }, [language]);

  return (
    <div className="w-full h-full overflow-hidden rounded-2xl border border-white/5 shadow-2xl relative">
      <div ref={editorRef} className="w-full h-full" />
    </div>
  );
};

export default CodeEditor;
