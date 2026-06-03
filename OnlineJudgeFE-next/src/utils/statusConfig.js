import { CheckCircle2, XCircle, AlertCircle, Clock, Cpu, Bug, ServerCrash, Info, Sparkles } from 'lucide-react';

/**
 * Maps a backend judge result code to display configuration.
 * 
 * Backend JudgeStatus codes (from submission/models.py):
 *   -2: COMPILE_ERROR
 *   -1: WRONG_ANSWER
 *    0: ACCEPTED
 *    1: CPU_TIME_LIMIT_EXCEEDED
 *    2: REAL_TIME_LIMIT_EXCEEDED
 *    3: MEMORY_LIMIT_EXCEEDED
 *    4: RUNTIME_ERROR
 *    5: SYSTEM_ERROR
 *    6: PENDING
 *    7: JUDGING
 *    8: PARTIALLY_ACCEPTED
 */
export const getStatusConfig = (result) => {
  switch (result) {
    case 0:
      return {
        label: 'Accepted',
        colorClass: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20',
        textColor: 'text-[#10B981]',
        icon: CheckCircle2
      };
    case -1:
      return {
        label: 'Wrong Answer',
        colorClass: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        textColor: 'text-rose-500',
        icon: XCircle
      };
    case -2:
      return {
        label: 'Compile Error',
        colorClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        textColor: 'text-amber-500',
        icon: AlertCircle
      };
    case 1:
    case 2:
      return {
        label: 'Time Limit Exceeded',
        colorClass: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
        textColor: 'text-orange-500',
        icon: Clock
      };
    case 3:
      return {
        label: 'Memory Limit Exceeded',
        colorClass: 'bg-orange-400/10 text-orange-400 border-orange-400/20',
        textColor: 'text-orange-400',
        icon: Cpu
      };
    case 4:
      return {
        label: 'Runtime Error',
        colorClass: 'bg-red-500/10 text-red-500 border-red-500/20',
        textColor: 'text-red-500',
        icon: Bug
      };
    case 5:
      return {
        label: 'System Error',
        colorClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
        textColor: 'text-zinc-400',
        icon: ServerCrash
      };
    case 6:
      return {
        label: 'Pending',
        colorClass: 'bg-zinc-800/10 text-zinc-500 border-zinc-800/20',
        textColor: 'text-zinc-500',
        icon: Info
      };
    case 7:
      return {
        label: 'Judging',
        colorClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        textColor: 'text-blue-500',
        icon: Sparkles
      };
    case 8:
      return {
        label: 'Partially Accepted',
        colorClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        textColor: 'text-emerald-500',
        icon: CheckCircle2
      };
    default:
      return {
        label: 'Failed',
        colorClass: 'bg-red-500/10 text-red-400 border-red-500/20',
        textColor: 'text-red-400',
        icon: XCircle
      };
  }
};

/**
 * Maps a numeric result code to a human-readable status label.
 * Used by the workspace store for the gradingResult string.
 */
export const mapResultStatus = (result) => {
  switch (result) {
    case 0: return 'Accepted';
    case -1: return 'Wrong Answer';
    case -2: return 'Compile Error';
    case 1:
    case 2: return 'Time Limit Exceeded';
    case 3: return 'Memory Limit Exceeded';
    case 4: return 'Runtime Error';
    case 5: return 'System Error';
    case 6: return 'Pending';
    case 7: return 'Judging';
    case 8: return 'Partially Accepted';
    default: return 'Failed';
  }
};
