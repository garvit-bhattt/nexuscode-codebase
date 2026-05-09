import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Shield,
  Cpu,
  Zap,
  Activity,
  ChevronDown,
  Terminal as TerminalIcon,
  Code2,
  Share2,
  Settings,
  BarChart3,
  MessageSquare,
  History,
  Send,
  User,
  Copy,
  Check
} from "lucide-react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CodeEditor from "./components/CodeEditor";
import Terminal from "./components/Terminal";
import { LANGUAGES } from "./config/languages";
import gsap from "gsap";

const MarkdownCodeBlock = ({ node, inline, className, children, ...props }) => {
  const match = /language-(\w+)/.exec(className || '');
  const [copied, setCopied] = useState(false);
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return !inline && match ? (
    <div className="relative group my-4">
      <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
        <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 opacity-0 group-hover:opacity-100 transition-opacity">
          {match[1]}
        </span>
        <button
          onClick={handleCopy}
          className="p-1.5 bg-black/40 border border-white/10 rounded-lg text-white/40 hover:text-terracotta transition-all backdrop-blur-md"
        >
          {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
        </button>
      </div>
      <SyntaxHighlighter
        {...props}
        style={atomDark}
        language={match[1]}
        PreTag="div"
        className="!bg-black/60 !p-6 !m-0 !text-xs !font-mono border-l-2 border-terracotta/30 rounded-xl"
        codeTagProps={{
          style: {
            fontFamily: '"JetBrains Mono", monospace',
            lineHeight: '1.5',
          },
        }}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  ) : (
    <code className={className} {...props}>
      {children}
    </code>
  );
};

const App = () => {
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(selectedLang.defaultCode);
  const [input, setInput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [results, setResults] = useState(null);
  const terminalRef = useRef(null);
  const [activeTab, setActiveTab] = useState("output");
  const [rightPanelWidth, setRightPanelWidth] = useState(425);
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState([]);
  const [aiMessages, setAiMessages] = useState([
    {
      role: "assistant",
      content:
        "### Nexus Forge AI v3.0\nSystem online. Ready for industrial-grade compilation. How can I help you with your code today?",
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [isAIThinking, setIsAIThinking] = useState(false);
  const isDragging = useRef(false);
  const aiChatEndRef = useRef(null);

  const scrollToBottom = () => {
    aiChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiMessages]);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const newWidth = window.innerWidth - e.clientX;
    if (newWidth >= 425 && newWidth <= window.innerWidth * 0.7) {
      setRightPanelWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  useEffect(() => {
    const saved = localStorage.getItem("nexus_compiler_history");
    if (saved) setHistoryList(JSON.parse(saved));

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const runCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setShowStats(false);
    setActiveTab("output");

    const newHistory = [
      {
        id: Date.now(),
        code: code,
        language: selectedLang.name,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...historyList.filter((h) => h.code !== code),
    ].slice(0, 5);
    setHistoryList(newHistory);
    localStorage.setItem("nexus_compiler_history", JSON.stringify(newHistory));

    terminalRef.current?.clear();
    terminalRef.current?.writeln(
      "\x1b[38;5;208m[NexusCode] Initializing Sandbox...\x1b[0m",
    );

    try {
      const response = await axios.post(
        import.meta.env.VITE_API_URL + "/run_code",
        {
          language_config: selectedLang.config,
          src: code,
          input_data: input,
          max_cpu_time: 2000, // Hard limit of 2 seconds
          max_memory: 256 * 1024 * 1024, // 256MB limit
        },
        {
          headers: {
            "X-Judge-Server-Token": import.meta.env.VITE_JUDGE_TOKEN,
          },
        },
      );

      const data = response.data;

      if (data.err) {
        terminalRef.current?.writeln(
          `\x1b[31m[ENGINE ERROR] ${data.data}\x1b[0m`,
        );
      } else {
        const res = data.data;
        setResults(res);
        setShowStats(true);

        const RESULT_MAP = {
          0: { label: "SUCCESS", color: "\x1b[32m" },
          1: { label: "TIME LIMIT EXCEEDED", color: "\x1b[31m" },
          2: { label: "TIME LIMIT EXCEEDED", color: "\x1b[31m" },
          3: { label: "MEMORY LIMIT EXCEEDED", color: "\x1b[31m" },
          4: { label: "RUNTIME ERROR", color: "\x1b[31m" },
          5: { label: "SYSTEM ERROR", color: "\x1b[38;5;196m" },
        };

        const status = RESULT_MAP[res.result] || {
          label: "FAILED",
          color: "\x1b[31m",
        };

        terminalRef.current?.writeln(
          `${status.color}[${status.label}] Execution finished.\x1b[0m`,
        );
        terminalRef.current?.writeln(
          `\x1b[38;5;208m[STATS] Time: ${res.cpu_time}ms | Memory: ${(res.memory / 1024 / 1024).toFixed(2)}MB\x1b[0m`,
        );
        terminalRef.current?.writeln("-----------------------------------");

        // Only show first 1000 characters if output is massive to prevent browser lag
        const displayOutput =
          res.output?.length > 10000
            ? res.output.substring(0, 10000) +
              "\n... (output truncated for performance)"
            : res.output;

        terminalRef.current?.writeln(displayOutput || "(No output)");
      }
    } catch (err) {
      terminalRef.current?.writeln(
        `\x1b[31m[NETWORK ERROR] ${err.message}\x1b[0m`,
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleSendMessage = async () => {
    if (!aiInput.trim() || isAIThinking) return;

    const userMessage = { role: "user", content: aiInput };
    setAiMessages((prev) => [...prev, userMessage]);
    setAiInput("");
    setIsAIThinking(true);

    try {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `You are Nexus AI, a state-of-the-art professional coding assistant developed by Faurus Labs and integrated into the Nexus Online IDE. 

            CRITICAL DIRECTIVES:
            1. ACCURACY: Provide technically precise, verified information. Do not guess.
            2. NO HALLUCINATION: If you are unsure or the information is not present, state it clearly. Never invent library functions or language features.
            3. CONTEXTUAL: You have full access to the user's current code and the entire conversation history. Always refer to previous parts of the chat if relevant.
            4. FORMATTING: Use Markdown extensively. Use **bold** for emphasis, \`code strings\` for identifiers, and triple-backtick blocks for code. You may use HTML <u>tags</u> for underlining important terms.
            5. INTELLIGENCE: Use your advanced reasoning to provide deep insights, complexity analysis, and optimization tips.
            6. CODE BLOCKS: ALWAYS specify the language in the triple backticks (e.g., \`\`\`cpp).
            
            USER CONTEXT:
            - Language: ${selectedLang.name}
            - Current Code in Editor:
            \`\`\`${selectedLang.monaco}
            ${code}
            \`\`\`
            
            Respond with authority and technical depth.`,
            },
            ...aiMessages.map((m) => ({ role: m.role, content: m.content })),
            userMessage,
          ],
          temperature: 0.7,
          max_tokens: 2048,
        },
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
        },
      );

      const assistantMessage = response.data.choices[0].message;
      setAiMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err.response?.data?.error?.message || err.message}. Please check if the Groq API key is valid.`,
        },
      ]);
    } finally {
      setIsAIThinking(false);
    }
  };

  const [latency, setLatency] = useState(null);
  const [engineStatus, setEngineStatus] = useState("Checking...");

  useEffect(() => {
    const pingEngine = async () => {
      const start = Date.now();
      try {
        await axios.get(import.meta.env.VITE_API_URL + "/ping", {
          headers: {
            "X-Judge-Server-Token": import.meta.env.VITE_JUDGE_TOKEN,
          },
        });
        setLatency(Date.now() - start);
        setEngineStatus("Operational");
      } catch (err) {
        setEngineStatus("Offline");
        setLatency(null);
      }
    };

    pingEngine();
    const interval = setInterval(pingEngine, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#050505] text-ivory selection:bg-terracotta/30 overflow-hidden">
      {/* Premium Header */}
      <header className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-black/40 backdrop-blur-xl z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-xl tracking-tight font-bold">
              Nexus<span className="text-terracotta">Compiler</span>
            </h1>
          </div>

          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => {
                  setSelectedLang(lang);
                  setCode(lang.defaultCode);
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all duration-300 ${
                  selectedLang.id === lang.id
                    ? "bg-terracotta text-ivory shadow-lg shadow-terracotta/20 scale-105 z-10"
                    : "text-white/40 hover:text-white hover:bg-white/5"
                }`}
              >
                {lang.name === "C++" && <Code2 size={12} />}
                {lang.name === "Python 3" && <TerminalIcon size={12} />}
                {lang.name === "Java" && <Cpu size={12} />}
                {lang.name === "JavaScript" && <Zap size={12} />}
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-mono text-white/40 hover:text-white transition-colors"
            >
              <History size={14} /> History{" "}
              <ChevronDown
                size={12}
                className={`transition-transform ${showHistory ? "rotate-180" : ""}`}
              />
            </button>
            {showHistory && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-black/90 border border-white/10 rounded-xl overflow-hidden z-50 backdrop-blur-xl">
                {historyList.length > 0 ? (
                  historyList.map((item, idx) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCode(item.code);
                        setShowHistory(false);
                      }}
                      className="w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors group"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-white group-hover:text-terracotta transition-colors">
                          Run #{historyList.length - idx}
                        </span>
                        <span className="text-[10px] text-white/30 font-mono">
                          {item.timestamp}
                        </span>
                      </div>
                      <div className="text-[10px] text-white/50 truncate font-mono bg-white/5 px-2 py-1 rounded">
                        {item.code}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-xs text-white/40 text-center font-mono">
                    No history yet
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="h-4 w-px bg-white/10" />
          <button
            onClick={runCode}
            disabled={isRunning}
            className={`flex items-center gap-3 px-8 py-2.5 rounded-full font-bold text-sm transition-all ${isRunning ? "bg-white/10 text-white/20" : "bg-ivory text-black hover:bg-terracotta hover:text-white glow-shadow active:scale-95"}`}
          >
            {isRunning ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {isRunning ? "EXECUTING..." : "RUN CODE"}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Left Pane: Editor */}
        <div className="flex-1 relative p-4 flex flex-col gap-4 min-w-[300px]">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20">
              <Zap size={12} className="text-terracotta" /> Active Source:{" "}
              {selectedLang.config.compile?.src_name || "main.cpp"}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              language={selectedLang.monaco}
              value={code}
              onChange={setCode}
            />
          </div>
        </div>

        {/* Resizer Bar */}
        <div
          onMouseDown={handleMouseDown}
          className="w-2 hover:w-2 bg-white/5 hover:bg-terracotta cursor-col-resize flex items-center justify-center transition-colors z-50 group shrink-0"
        >
          <div className="h-8 w-0.5 bg-white/20 group-hover:bg-black rounded-full" />
        </div>

        {/* Right Pane: Tabbed Interface */}
        <div
          style={{ width: `${rightPanelWidth}px`, minWidth: "425px" }}
          className="flex flex-col bg-black/20 shrink-0 overflow-hidden"
        >
          {/* Tabs Header */}
          <div className="flex items-center h-12 border-b border-white/5 bg-black/40 shrink-0">
            {["Output", "Input", "Stats", "AI"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`flex-1 flex justify-center items-center text-[11px] font-mono uppercase tracking-widest h-full relative transition-colors ${
                  activeTab === tab.toLowerCase()
                    ? "text-terracotta font-bold bg-white/5"
                    : "text-white/40 hover:text-white/80 hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center gap-2 h-full">
                  {tab === "Output" && <TerminalIcon size={12} />}
                  {tab === "Input" && <Code2 size={12} />}
                  {tab === "Stats" && <BarChart3 size={12} />}
                  {tab === "AI" && <MessageSquare size={12} />}
                  {tab}
                </div>
                {activeTab === tab.toLowerCase() && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-terracotta rounded-t-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 p-4 relative min-h-0 overflow-hidden flex flex-col">
            {/* Output Tab (hidden via CSS to preserve terminal state) */}
            <div
              className={`flex-1 flex-col gap-2 min-h-0 ${activeTab === "output" ? "flex" : "hidden"}`}
            >
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20 px-2 shrink-0">
                <Activity size={12} /> Execution Output
              </div>
              <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-white/5 bg-black/40 p-4">
                <Terminal onReady={(term) => (terminalRef.current = term)} />
              </div>
            </div>

            {/* Input Tab */}
            <div
              className={`flex-1 flex-col gap-2 min-h-0 ${activeTab === "input" ? "flex" : "hidden"}`}
            >
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/20 px-2 shrink-0">
                <TerminalIcon size={12} /> Standard Input
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-4 font-mono text-sm text-silver outline-none focus:border-terracotta/30 transition-colors resize-none"
                placeholder="Type input here..."
              />
            </div>

            {/* Stats Tab */}
            <div
              className={`flex-1 flex-col gap-4 overflow-y-auto ${activeTab === "stats" ? "flex" : "hidden"}`}
            >
              {showStats && results ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 glass rounded-2xl border-l-4 border-l-terracotta overflow-hidden relative shrink-0"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                      <BarChart3 size={80} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-terracotta text-[10px] font-mono uppercase tracking-widest font-bold mb-4">
                        <Activity size={14} /> Performance Benchmark
                      </div>
                      <div className="flex items-end justify-between mb-6">
                        <div>
                          <div className="text-3xl font-serif font-bold text-ivory mb-1">
                            {results.cpu_time}ms
                          </div>
                          <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                            Execution Time
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-serif text-ivory/60">
                            {(results.memory / 1024 / 1024).toFixed(2)}MB
                          </div>
                          <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                            Memory Usage
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Big O Calculator */}
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 bg-black/40 border border-white/5 rounded-2xl border-l-4 border-l-indigo-500 overflow-hidden relative shrink-0"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                      <Cpu size={80} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-mono uppercase tracking-widest font-bold mb-4">
                        <Cpu size={14} /> AI Complexity Analysis
                      </div>
                      <div className="flex items-end justify-between mb-2">
                        <div>
                          <div className="text-3xl font-serif font-bold text-ivory mb-1">
                            O(N)
                          </div>
                          <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                            Time Complexity
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-serif text-ivory/60">
                            O(1)
                          </div>
                          <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                            Space Complexity
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-white/40 mt-4 border-t border-white/10 pt-4">
                        * Note: This is an estimated complexity placeholder.
                        Await Groq API for AST-based analysis.
                      </div>
                    </div>
                  </motion.div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-white/20 font-mono text-xs gap-3">
                  <BarChart3 size={32} className="opacity-50" />
                  Run code to see execution statistics.
                </div>
              )}
            </div>

            {/* AI Tab */}
            <div
              className={`flex-1 flex-col gap-4 min-h-0 ${activeTab === "ai" ? "flex" : "hidden"}`}
            >
              <div className="flex-1 bg-black/40 rounded-2xl border border-white/5 p-4 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="flex items-center gap-3 mb-6 opacity-80 border-b border-white/5 pb-4">
                  <div className="w-8 h-8 rounded-full bg-terracotta/20 flex items-center justify-center">
                    <Cpu size={16} className="text-terracotta" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-ivory">
                      Nexus AI Assistant
                    </div>
                    <div className="text-[10px] text-white/30 font-mono uppercase tracking-widest">
                      Powered by Faurus Labs
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-4 min-h-0">
                  {aiMessages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{
                        opacity: 0,
                        x: msg.role === "user" ? 20 : -20,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center ${msg.role === "user" ? "bg-white/10" : "bg-terracotta/20"}`}
                      >
                        {msg.role === "user" ? (
                          <User size={12} className="text-white/60" />
                        ) : (
                          <Cpu size={12} className="text-terracotta" />
                        )}
                      </div>
                      <div
                        className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-white/5 text-ivory rounded-tr-none"
                            : "bg-black/20 text-white/80 rounded-tl-none border border-white/5"
                        }`}
                      >
                        <div className="prose prose-invert prose-xs max-w-none ai-content">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeRaw]}
                            components={{
                              code: MarkdownCodeBlock
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isAIThinking && (
                    <div className="flex gap-3">
                      <div className="w-6 h-6 rounded-lg bg-terracotta/20 flex items-center justify-center animate-pulse">
                        <Cpu size={12} className="text-terracotta" />
                      </div>
                      <div className="bg-black/20 text-white/40 px-3 py-2 rounded-2xl text-[10px] font-mono italic animate-pulse">
                        Thinking...
                      </div>
                    </div>
                  )}
                  <div ref={aiChatEndRef} />
                </div>
              </div>

              <div className="relative shrink-0 flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Ask the AI about your code..."
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl py-3 pl-4 pr-12 font-mono text-sm text-white focus:border-terracotta/50 outline-none transition-all"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isAIThinking || !aiInput.trim()}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${
                    isAIThinking || !aiInput.trim()
                      ? "text-white/20"
                      : "bg-terracotta/20 text-terracotta hover:bg-terracotta hover:text-ivory"
                  }`}
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Status */}
      <footer className="h-8 flex items-center justify-between px-8 border-t border-white/5 bg-black/40 text-[10px] font-mono text-white/20 uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <div
              className={`w-1.5 h-1.5 rounded-full ${engineStatus === "Operational" ? "bg-green-500 status-pulse" : "bg-red-500"}`}
            />
            Engine: {engineStatus}
          </span>
          {latency !== null && <span>Latency: {latency}ms</span>}
        </div>
        <div className="flex items-center gap-4">
          <span>Sandbox: Isolate Core v1</span>
          <span className="text-white/40">NexusCode.codes © 2026</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
