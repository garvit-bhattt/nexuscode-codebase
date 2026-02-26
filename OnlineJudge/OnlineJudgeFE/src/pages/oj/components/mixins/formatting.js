export default {
  methods: {
    registerFormatters(monaco) {
      if (window.MonacoFormattersRegistered) return;
      window.MonacoFormattersRegistered = true;

      // Brace-based languages: C, C++, C#, Java, JavaScript, Go
      const braceLanguages = ["c", "cpp", "java", "javascript", "go", "csharp"];

      braceLanguages.forEach((lang) => {
        monaco.languages.registerDocumentFormattingEditProvider(lang, {
          provideDocumentFormattingEdits: (model, options, token) => {
            const text = model.getValue();
            const formatted = this.formatBraceStyle(text, options.tabSize || 4);
            return [
              {
                range: model.getFullModelRange(),
                text: formatted,
              },
            ];
          },
        });
      });

      // Python (Indentation-based)
      monaco.languages.registerDocumentFormattingEditProvider("python", {
        provideDocumentFormattingEdits: (model, options, token) => {
          const text = model.getValue();
          const formatted = this.formatPythonStyle(text, options.tabSize || 4);
          return [
            {
              range: model.getFullModelRange(),
              text: formatted,
            },
          ];
        },
      });
    },

    formatBraceStyle(text, tabSize) {
      const lines = text.split("\n");
      let indentLevel = 0;
      const indentString = " ".repeat(tabSize);
      const formattedLines = [];

      for (let line of lines) {
        line = line.trim();
        if (!line) {
          formattedLines.push("");
          continue;
        }

        // Adjust indent level for closing braces
        if (
          line.startsWith("}") ||
          line.startsWith("]") ||
          line.startsWith(")")
        ) {
          indentLevel = Math.max(0, indentLevel - 1);
        }

        formattedLines.push(indentString.repeat(indentLevel) + line);

        // Adjust indent level for opening braces
        if (line.endsWith("{") || line.endsWith("[") || line.endsWith("(")) {
          indentLevel++;
        }
      }
      return formattedLines.join("\n");
    },

    formatPythonStyle(text, tabSize) {
      const lines = text.split("\n");
      const indentString = " ".repeat(tabSize);
      let indentLevel = 0;
      const formattedLines = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) {
          formattedLines.push("");
          continue;
        }

        formattedLines.push(indentString.repeat(indentLevel) + line);

        if (line.endsWith(":")) {
          indentLevel++;
        }
      }
      return formattedLines.join("\n");
    },
  },
};
