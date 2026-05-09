import React, { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";

// Configure Monaco Environment to use CDN-hosted workers for reliable production builds
//committing and saving codebase
window.MonacoEnvironment = {
  getWorkerUrl: function (moduleId, label) {
    const version = "0.45.0";
    const base = `https://cdn.jsdelivr.net/npm/monaco-editor@${version}/min/vs`;
    if (label === "json")
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${base}/language/json/json.worker.js');`)}`;
    if (label === "css" || label === "scss" || label === "less")
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${base}/language/css/css.worker.js');`)}`;
    if (label === "html" || label === "handlebars" || label === "razor")
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${base}/language/html/html.worker.js');`)}`;
    if (label === "typescript" || label === "javascript")
      return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${base}/language/typescript/ts.worker.js');`)}`;
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${base}/editor/editor.worker.js');`)}`;
  },
};

const CodeEditor = ({ language, value, onChange }) => {
  const editorRef = useRef(null);
  const monacoInstance = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      monacoInstance.current = monaco.editor.create(editorRef.current, {
        value: value,
        language: language || "cpp",
        theme: "vs-dark",
        fontSize: 14,
        fontFamily: "JetBrains Mono",
        automaticLayout: true,
        minimap: { enabled: false },
        padding: { top: 20 },
        scrollBeyondLastLine: false,
        lineNumbers: "on",
        renderLineHighlight: "all",
        cursorBlinking: "smooth",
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
