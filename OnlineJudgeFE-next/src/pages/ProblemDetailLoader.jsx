import React, { useEffect, useState } from 'react';
import useWorkspaceStore from '../store/useWorkspaceStore';
import DSACodeWorkspace from './DSACodeWorkspace';
import SQLWorkspace from './SQLWorkspace';
import OSWorkspace from './OSWorkspace';
import CNWorkspace from './CNWorkspace';
import VivaWorkspace from './VivaWorkspace';
import ContestBrowserSQLWorkspace from './ContestBrowserSQLWorkspace';
import ContestBrowserDSAWorkspace from './ContestBrowserDSAWorkspace';
import Loader from '../components/ui/Loader';

export default function ProblemDetailLoader({ problemId }) {
  const loadProblem = useWorkspaceStore((state) => state.loadProblem);
  const activeProblem = useWorkspaceStore((state) => state.activeProblem);
  const loading = useWorkspaceStore((state) => state.loading);

  const [workspaceType, setWorkspaceType] = useState('dsa'); // dsa | sql | os | cn | viva
  const [isContestMode, setIsContestMode] = useState(false);

  useEffect(() => {
    if (problemId) {
      const urlParams = new URLSearchParams(window.location.search);
      const contestId = urlParams.get('contestId');
      setIsContestMode(!!contestId);
      loadProblem(problemId, contestId);
    }
  }, [problemId]);

  useEffect(() => {
    if (activeProblem) {
      const tags = activeProblem.tags || [];
      const title = (activeProblem.title || '').toLowerCase();
      const desc = (activeProblem.description || '').toLowerCase();

      // Check for SQL / Database
      const isSql = (activeProblem.problem_type || '').toLowerCase() === 'sql' ||
                    tags.some(t => t.toLowerCase().includes('sql') || t.toLowerCase().includes('database')) ||
                    title.includes('sql') || title.includes('query') || title.includes('database');

      // Check for Operating Systems
      const isOs = tags.some(t => t.toLowerCase().includes('os') || t.toLowerCase().includes('operating system') || t.toLowerCase().includes('memory')) ||
                   title.includes('page replacement') || title.includes('lru') || title.includes('scheduler') || title.includes('kernel');

      // Check for Computer Networks
      const isCn = tags.some(t => t.toLowerCase().includes('network') || t.toLowerCase().includes('cn') || t.toLowerCase().includes('protocol') || t.toLowerCase().includes('socket')) ||
                   title.includes('tcp') || title.includes('handshake') || title.includes('routing') || title.includes('wireshark');

      // Check for Viva
      const isViva = tags.some(t => t.toLowerCase().includes('viva') || t.toLowerCase().includes('oral')) ||
                     title.includes('viva') || title.includes('interview') || title.includes('oral');

      if (isSql) {
        setWorkspaceType('sql');
      } else if (isOs) {
        setWorkspaceType('os');
      } else if (isCn) {
        setWorkspaceType('cn');
      } else if (isViva) {
        setWorkspaceType('viva');
      } else {
        setWorkspaceType('dsa');
      }
    } else {
      // Offline fallback deduction based on problemId string format
      const idLower = (problemId || '').toLowerCase();
      if (idLower.includes('sql') || idLower.includes('query') || idLower.includes('database')) {
        setWorkspaceType('sql');
      } else if (idLower.includes('os') || idLower.includes('lru') || idLower.includes('replacement')) {
        setWorkspaceType('os');
      } else if (idLower.includes('cn') || idLower.includes('tcp') || idLower.includes('network') || idLower.includes('handshake')) {
        setWorkspaceType('cn');
      } else if (idLower.includes('viva') || idLower.includes('oral') || idLower.includes('interview')) {
        setWorkspaceType('viva');
      } else {
        setWorkspaceType('dsa');
      }
    }
  }, [activeProblem, problemId]);

  if (loading) {
    return (
      <div className="h-full w-full bg-[#030303] flex items-center justify-center">
        <Loader title="Initializing Workspace" subtitle={`Contacting compile instance for ${problemId}...`} />
      </div>
    );
  }

  // ── CONTEST MODE: use contest-specific workspaces ──
  if (isContestMode) {
    if (workspaceType === 'sql') {
      return <ContestBrowserSQLWorkspace problemId={problemId} />;
    }
    // All non-SQL contest problems use the DSA contest workspace
    return <ContestBrowserDSAWorkspace problemId={problemId} />;
  }

  // ── PRACTICE MODE: standard workspaces ──
  switch (workspaceType) {
    case 'sql':
      return <SQLWorkspace problemId={problemId} />;
    case 'os':
      return <OSWorkspace problemId={problemId} />;
    case 'cn':
      return <CNWorkspace problemId={problemId} />;
    case 'viva':
      return <VivaWorkspace problemId={problemId} />;
    case 'dsa':
    default:
      return <DSACodeWorkspace problemId={problemId} />;
  }
}
