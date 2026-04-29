import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

// Configure Monaco Environment for Vite
self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') return new jsonWorker();
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

const CodeEditor = ({ language, value, onChange }) => {
  const editorRef = useRef(null);
  const monacoInstance = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      monacoInstance.current = monaco.editor.create(editorRef.current, {
        value: value,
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

  useEffect(() => {
    if (monacoInstance.current) {
      const currentValue = monacoInstance.current.getValue();
      if (value !== undefined && value !== currentValue) {
        monacoInstance.current.setValue(value);
      }
    }
  }, [value]);

  return (
    <div className="w-full h-full overflow-hidden rounded-2xl border border-white/5 shadow-2xl relative">
      <div ref={editorRef} className="w-full h-full" />
    </div>
  );
};

export default CodeEditor;
