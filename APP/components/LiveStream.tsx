
import React, { useState, useEffect, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { POI } from '../types';

interface LiveStreamProps {
  isDetectionEnabled: boolean;
  isRecording: boolean;
  onToggleRecording: () => void;
  onAlert: (msg: string) => void;
  isFullScreen?: boolean;
  activePOI?: POI;
}

const LiveStream: React.FC<LiveStreamProps> = ({ isDetectionEnabled, isRecording, onToggleRecording, onAlert, isFullScreen, activePOI }) => {
  const [streamUrl, setStreamUrl] = useState(`https://picsum.photos/seed/${Math.random()}/800/600`);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ptz, setPtz] = useState({ pan: 0, tilt: 0, zoom: 1 });
  const videoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setStreamUrl(`https://picsum.photos/seed/${Math.random()}/800/600`);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Reset manual PTZ when a POI is locked (let the "auto-gimbal" take over)
  useEffect(() => {
    if (activePOI) {
      setPtz({ pan: 15, tilt: -5, zoom: 1.2 }); // Simulated lock-on values
    }
  }, [activePOI]);

  useEffect(() => {
    if (!isDetectionEnabled) return;
    const runAnalysis = async () => {
      setIsAnalyzing(true);
      const result = await geminiService.analyzeSurroundings();
      if (result.detected) {
        onAlert(result.description);
        const users = storageService.getUsers();
        geminiService.sendAlertEmailSimulation(users, result.description);
      }
      setIsAnalyzing(false);
    };
    const interval = setInterval(runAnalysis, 15000);
    return () => clearInterval(interval);
  }, [isDetectionEnabled, onAlert]);

  const adjustPtz = (key: 'pan' | 'tilt' | 'zoom', delta: number) => {
    setPtz(prev => {
      let val = prev[key] + delta;
      if (key === 'zoom') val = Math.max(1, Math.min(3, val));
      else if (key === 'pan') val = Math.max(-45, Math.min(45, val));
      else if (key === 'tilt') val = Math.max(-30, Math.min(30, val));
      return { ...prev, [key]: val };
    });
  };

  const resetPtz = () => setPtz({ pan: 0, tilt: 0, zoom: 1 });

  return (
    <div className="flex flex-col h-full bg-black relative group">
      <div className="p-4 flex items-center justify-between border-b border-slate-800 bg-slate-900 z-10">
        <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Robot POV</h3>
            {isRecording && <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>}
        </div>
        <div className="flex gap-2">
            <button 
                onClick={onToggleRecording}
                className={`p-2 rounded-lg transition-colors ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                title="Recording Control"
            >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
            </button>
            <div className={`p-2 rounded-lg ${isDetectionEnabled ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-slate-800 text-slate-500'}`} title="AI Detection">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
        </div>
      </div>
      
      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-slate-950">
        {/* PTZ Simulated Image */}
        <img 
            ref={videoRef}
            src={streamUrl} 
            alt="Robot POV" 
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
            style={{
              transform: `scale(${ptz.zoom}) translateX(${ptz.pan * -0.5}%) translateY(${ptz.tilt * 0.5}%) rotateX(${ptz.tilt * 0.1}deg) rotateY(${ptz.pan * 0.1}deg)`
            }}
        />
        
        {/* HUD Overlay */}
        <div className="absolute inset-0 pointer-events-none border-[1px] border-emerald-500/10 m-4 flex flex-col justify-between p-4 bg-gradient-to-b from-black/40 via-transparent to-black/40">
            <div className="flex justify-between items-start">
                <div className="flex flex-col gap-2">
                    <div className="bg-black/40 backdrop-blur px-2 py-1 rounded text-[10px] font-mono text-emerald-400 border border-emerald-400/20">
                        {isRecording ? '● REC 00:04:12' : '○ STANDBY'}
                    </div>
                    {activePOI && (
                        <div className="bg-amber-500/80 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-white shadow-lg animate-pulse">
                            LOCK ON: {activePOI.name.toUpperCase()}
                        </div>
                    )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="bg-black/40 backdrop-blur px-2 py-1 rounded text-[10px] font-mono text-emerald-400 border border-emerald-400/20">
                      60 FPS | 42.1 MB/s
                  </div>
                  <div className="bg-black/40 backdrop-blur px-2 py-1 rounded text-[9px] font-mono text-amber-400 border border-amber-400/20">
                      P: {ptz.pan.toFixed(1)}° | T: {ptz.tilt.toFixed(1)}° | Z: x{ptz.zoom.toFixed(1)}
                  </div>
                </div>
            </div>
            
            {isAnalyzing && (
                <div className="self-center bg-blue-600/80 text-white text-[10px] font-bold px-4 py-2 rounded-full animate-bounce shadow-xl border border-blue-400/30">
                    AI THREAT SCANNING...
                </div>
            )}
            
            <div className="flex justify-between items-end">
                <div className="text-[10px] font-mono text-emerald-400 flex flex-col">
                    <span className="flex items-center gap-1"><span className="w-12">ALT</span><span>: 0.0m</span></span>
                    <span className="flex items-center gap-1"><span className="w-12">SPD</span><span>: 1.2m/s</span></span>
                    <span className="flex items-center gap-1"><span className="w-12">GIMBAL</span><span>: {activePOI ? 'LOCKED' : (ptz.pan !== 0 || ptz.tilt !== 0 || ptz.zoom !== 1 ? 'MANUAL' : 'FREE')}</span></span>
                </div>
                <div className="text-[10px] font-mono text-emerald-400 text-right">
                    LAT: 30.2741<br/>LNG: 120.1551<br/>HDG: 284° NW
                </div>
            </div>
        </div>

        {/* Manual PTZ Controls - Visible on Hover or Fullscreen */}
        <div className="absolute right-6 bottom-24 z-20 flex flex-col items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
            {/* Pan/Tilt Pad */}
            <div className="bg-slate-900/80 backdrop-blur p-3 rounded-2xl border border-slate-700 shadow-2xl pointer-events-auto">
              <div className="grid grid-cols-3 gap-1">
                <div />
                <button onClick={() => adjustPtz('tilt', -5)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                </button>
                <div />
                
                <button onClick={() => adjustPtz('pan', -5)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={resetPtz} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-[10px] font-bold text-white uppercase">
                  Reset
                </button>
                <button onClick={() => adjustPtz('pan', 5)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                </button>

                <div />
                <button onClick={() => adjustPtz('tilt', 5)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </button>
                <div />
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="bg-slate-900/80 backdrop-blur p-2 rounded-xl border border-slate-700 flex flex-col gap-2 pointer-events-auto">
              <button onClick={() => adjustPtz('zoom', 0.1)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white font-bold">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              </button>
              <div className="text-[10px] text-center font-bold text-slate-500">ZOOM</div>
              <button onClick={() => adjustPtz('zoom', -0.1)} className="p-2 bg-slate-800 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white font-bold">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
              </button>
            </div>
        </div>
      </div>

      {!isFullScreen && (
        <div className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="flex items-center gap-3">
                <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-1/3"></div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">SSD: 1.2TB / 4.0TB</span>
            </div>
        </div>
      )}
    </div>
  );
};

export default LiveStream;
