
import React from 'react';
import { RobotState, RobotStatus, Path } from '../types';

interface MissionControlProps {
  robotState: RobotState;
  onPause: () => void;
  onResume: () => void;
  onRTL: () => void;
  onStartMission: (pathId: string) => void;
  paths: Path[];
}

const MissionControl: React.FC<MissionControlProps> = ({ robotState, onPause, onResume, onRTL, onStartMission, paths }) => {
  const isMoving = robotState.status === RobotStatus.MOVING;
  const isPaused = robotState.status === RobotStatus.PAUSED;
  // Fix: Property 'RETURNING' does not exist on type 'typeof RobotStatus'. Use RETURNING_TO_BASE.
  const isRTL = robotState.status === RobotStatus.RETURNING_TO_BASE;

  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Selected Mission</span>
        {paths.length > 0 ? (
          <select 
            disabled={isMoving || isPaused || isRTL}
            className="bg-slate-800 border-none text-sm rounded-lg focus:ring-2 focus:ring-blue-500/50 py-1.5 pr-8 transition-opacity disabled:opacity-50"
            onChange={(e) => onStartMission(e.target.value)}
            value={robotState.currentPathId || ""}
          >
            <option value="" disabled>Select a patrol route...</option>
            {paths.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        ) : (
          <span className="text-sm text-slate-400">No paths created</span>
        )}
      </div>

      <div className="h-10 w-px bg-slate-700"></div>

      <div className="flex gap-2">
        {!isMoving && !isPaused && !isRTL ? (
          <button 
            disabled={!robotState.currentPathId}
            onClick={() => robotState.currentPathId && onStartMission(robotState.currentPathId)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg text-sm font-bold shadow-lg shadow-blue-900/20 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M4.516 7.548c.436-.446 1.043-.481 1.576 0L10 11.295l3.908-3.747c.533-.481 1.141-.446 1.574 0 .436.445.408 1.197 0 1.615-.406.418-4.695 4.502-4.695 4.502a1.095 1.095 0 01-1.576 0L4.516 9.163c-.409-.418-.436-1.17 0-1.615z" transform="rotate(-90 10 10)"/></svg>
            Start Patrol
          </button>
        ) : (
          <>
            {isMoving && (
              <button onClick={onPause} className="px-6 py-2 bg-amber-600 hover:bg-amber-500 rounded-lg text-sm font-bold flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                Pause
              </button>
            )}
            {isPaused && (
              <button onClick={onResume} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-bold flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                Resume
              </button>
            )}
            <button onClick={onRTL} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-bold flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
              Return to Base
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default MissionControl;
