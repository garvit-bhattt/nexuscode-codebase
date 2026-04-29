import React, { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const Terminal = ({ onReady }) => {
  const terminalRef = useRef(null);
  const xterm = useRef(null);
  const fitAddon = useRef(null);

  useEffect(() => {
    xterm.current = new XTerm({
      theme: {
        background: '#050505',
        foreground: '#f5f4ed',
        cursor: '#cc5a44',
        selection: 'rgba(204, 90, 68, 0.3)',
      },
      fontFamily: 'JetBrains Mono',
      fontSize: 13,
      lineHeight: 1.4,
      cursorBlink: true,
      allowTransparency: true,
      convertEol: true,
      scrollback: 50000,
    });

    fitAddon.current = new FitAddon();
    xterm.current.loadAddon(fitAddon.current);
    
    xterm.current.open(terminalRef.current);
    fitAddon.current.fit();

    xterm.current.writeln('\x1b[38;5;208m[NexusCode Compiler Engine v1.0.0]\x1b[0m');
    xterm.current.writeln('Ready for execution...');
    xterm.current.writeln('');

    if (onReady) {
      onReady(xterm.current);
    }

    const handleResize = () => fitAddon.current.fit();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      xterm.current.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full p-4 glass rounded-2xl overflow-hidden shadow-inner">
      <div ref={terminalRef} className="w-full h-full" />
    </div>
  );
};

export default Terminal;
