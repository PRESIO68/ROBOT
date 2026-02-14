
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import MapDisplay from './components/MapDisplay';
import MissionControl from './components/MissionControl';
import SettingsPanel from './components/SettingsPanel';
import UserManagement from './components/UserManagement';
import LiveStream from './components/LiveStream';
import PathEditor from './components/PathEditor';
import { RobotState, RobotStatus, Path, AppSettings, Waypoint, POI } from './types';
import { storageService } from './services/storageService';
import { backendService } from './services/backendService';

type ViewMode = 'split' | 'map' | 'camera';

const App: React.FC = () => {
	console.log("WS =", import.meta.env.VITE_WS_URL);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'paths' | 'settings' | 'users'>('dashboard');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [paths, setPaths] = useState<Path[]>(storageService.getPaths());
  const [editingPath, setEditingPath] = useState<Path | null>(null);
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  
  const [robotState, setRobotState] = useState<RobotState>({
    status: RobotStatus.CHARGING,
    battery: 98,
    currentPos: settings.installationCoordinates,
    currentWaypointIndex: -1,
    currentActionIndex: -1
  });

  const [isRecording, setIsRecording] = useState(false);
  const [alerts, setAlerts] = useState<{id: string, msg: string, time: string}[]>([]);

  const addAlert = useCallback((msg: string) => {
    setAlerts(prev => [{ id: Date.now().toString(), msg, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 8));
  }, []);


// Load paths from backend when configured (fallback to localStorage demo mode).
useEffect(() => {
  let cancelled = false;
  (async () => {
    if (!backendService.isConfigured()) return;
    try {
      const remote = await backendService.listPaths();
      if (!cancelled) setPaths(remote);
    } catch (e) {
      addAlert('⚠️ Backend unreachable. Using local demo data.');
    }
  })();
  return () => {
    cancelled = true;
  };
}, [addAlert]);

  // Advanced Mission Processor (demo mode only)
  useEffect(() => {
    if (backendService.isConfigured()) return;
    let timer: any;
    
    if (robotState.status === RobotStatus.MOVING || robotState.status === RobotStatus.EXECUTING_ACTION) {
      const path = paths.find(p => p.id === robotState.currentPathId);
      if (!path) return;

      const currentWaypoint = path.waypoints[robotState.currentWaypointIndex];

      // If we just arrived at a new waypoint
      if (robotState.status === RobotStatus.MOVING && robotState.currentWaypointIndex >= 0) {
          const hasActions = currentWaypoint.actions.length > 0;
          if (hasActions) {
              setRobotState(prev => ({ ...prev, status: RobotStatus.EXECUTING_ACTION, currentActionIndex: 0 }));
              addAlert(`Reached WP ${robotState.currentWaypointIndex + 1}. Executing actions...`);
              return;
          } else {
              // Proceed to next waypoint or return
              timer = setTimeout(() => moveToNext(path), 2000);
          }
      }

      // If we are executing actions
      if (robotState.status === RobotStatus.EXECUTING_ACTION) {
          const action = currentWaypoint.actions[robotState.currentActionIndex];
          if (action) {
              const duration = action.type === 'WAIT' ? (action.duration || 2) * 1000 : 1500;
              
              if (action.type === 'PHOTO') addAlert("📸 Photo captured at waypoint.");
              if (action.type === 'START_RECORDING') { setIsRecording(true); addAlert("🔴 Recording started."); }
              if (action.type === 'STOP_RECORDING') { setIsRecording(false); addAlert("⏹️ Recording stopped."); }
              
              timer = setTimeout(() => {
                  setRobotState(prev => {
                      const nextActionIdx = prev.currentActionIndex + 1;
                      if (nextActionIdx < currentWaypoint.actions.length) {
                          return { ...prev, currentActionIndex: nextActionIdx };
                      } else {
                          // Actions finished
                          return { ...prev, status: RobotStatus.MOVING, currentActionIndex: -1 };
                      }
                  });
              }, duration);
          } else {
              // Safety fallback: Move to next WP
              moveToNext(path);
          }
      }
    }

    return () => clearTimeout(timer);
  }, [robotState.status, robotState.currentWaypointIndex, robotState.currentActionIndex, paths, addAlert]);

  const moveToNext = (path: Path) => {
      setRobotState(prev => {
          const nextIdx = prev.currentWaypointIndex + 1;
          if (nextIdx >= path.waypoints.length) {
              addAlert("Mission completed. Returning to base.");
              return { ...prev, status: RobotStatus.RETURNING_TO_BASE, currentPos: settings.installationCoordinates };
          }
          const nextWP = path.waypoints[nextIdx];
          return { 
              ...prev, 
              status: RobotStatus.MOVING, 
              currentWaypointIndex: nextIdx, 
              currentPos: [nextWP.lat, nextWP.lng],
              activePOIId: nextWP.poiId,
              battery: prev.battery - 1
          };
      });
  };

  useEffect(() => {
    if (backendService.isConfigured()) return;
    if (robotState.status === RobotStatus.RETURNING_TO_BASE) {
        const timer = setTimeout(() => {
            setRobotState(prev => ({
                ...prev,
                status: RobotStatus.CHARGING,
                currentPos: settings.installationCoordinates,
                currentWaypointIndex: -1,
                currentPathId: undefined,
                activePOIId: undefined
            }));
            addAlert("Docked and charging.");
        }, 3000);
        return () => clearTimeout(timer);
    }
  }, [robotState.status, settings.installationCoordinates, addAlert]);

  const handleStartMission = async (pathId: string) => {
    const path = paths.find(p => p.id === pathId);
    if (!path || path.waypoints.length === 0) return;


if (backendService.isConfigured()) {
  try {
    await backendService.startMission(pathId);
    addAlert(`Mission "${path.name}" sent to robot.`);
  } catch {
    addAlert('❌ Failed to start mission (backend).');
  }
  return;
}
    
    const firstWP = path.waypoints[0];
    setRobotState({
      status: RobotStatus.MOVING,
      battery: robotState.battery,
      currentPos: [firstWP.lat, firstWP.lng],
      currentPathId: pathId,
      currentWaypointIndex: 0,
      currentActionIndex: -1,
      activePOIId: firstWP.poiId
    });
    addAlert(`Mission "${path.name}" initiated.`);
  };

  const handlePause = async () => {
  if (backendService.isConfigured()) {
    try { await backendService.pause(); addAlert('Pause command sent.'); } catch { addAlert('❌ Pause failed.'); }
    return;
  }
  setRobotState(prev => ({ ...prev, status: RobotStatus.PAUSED }));
};

const handleResume = async () => {
  if (backendService.isConfigured()) {
    try { await backendService.resume(); addAlert('Resume command sent.'); } catch { addAlert('❌ Resume failed.'); }
    return;
  }
  setRobotState(prev => ({ ...prev, status: RobotStatus.MOVING }));
};

const handleRTL = async () => {
  if (backendService.isConfigured()) {
    try { await backendService.rtl(); addAlert('Return-to-base command sent.'); } catch { addAlert('❌ RTL failed.'); }
    return;
  }
  setRobotState(prev => ({ ...prev, status: RobotStatus.RETURNING_TO_BASE }));
};


  

// Realtime robot state from backend (websocket) + initial fetch.
useEffect(() => {
  if (!backendService.isConfigured()) return;

  let cancelled = false;
  (async () => {
    try {
      const s = await backendService.getRobotState();
      if (!cancelled) setRobotState(s);
    } catch {
      addAlert('⚠️ Cannot fetch robot state.');
    }
  })();

  const unsub = backendService.subscribeEvents((evt) => {
    if (evt.type === 'robot_state') setRobotState(evt.data);
    if (evt.type === 'log') addAlert(evt.message);
  });

  return () => {
    cancelled = true;
    unsub();
  };
}, [addAlert]);

  const activePath = paths.find(p => p.id === robotState.currentPathId);
  const activePOI = activePath?.pois.find(p => p.id === robotState.activePOIId);

  return (
    <div className="flex h-screen w-screen bg-slate-950 overflow-hidden text-slate-200">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} robotStatus={robotState.status} />
      
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md z-[1001]">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold tracking-tight text-white uppercase">Sentinel Control</h1>
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              robotState.status === RobotStatus.CHARGING ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
              robotState.status === RobotStatus.MOVING ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 animate-pulse' :
              robotState.status === RobotStatus.EXECUTING_ACTION ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
              'bg-slate-500/20 text-slate-400 border border-slate-500/30'
            }`}>
              {robotState.status.replace('_', ' ')}
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <div className="bg-slate-800/50 p-1 rounded-lg border border-slate-700 flex items-center gap-1">
              {['map', 'split', 'camera'].map((m) => (
                <button 
                  key={m}
                  onClick={() => setViewMode(m as ViewMode)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-all ${viewMode === m ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          )}
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Battery</span>
              <div className="w-16 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className={`h-full transition-all duration-500 ${robotState.battery > 20 ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}
                  style={{ width: `${Math.max(0, robotState.battery)}%` }}
                />
              </div>
              <span className="text-xs font-mono">{Math.max(0, Math.round(robotState.battery))}%</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'dashboard' && (
            <>
              {viewMode !== 'camera' && (
                <div className="flex-1 relative">
                  <MapDisplay 
                      center={settings.installationCoordinates} 
                      robotPos={robotState.currentPos} 
                      path={activePath}
                      activePOI={activePOI}
                  />
                  
                  <div className="absolute bottom-6 left-6 right-6 z-[1000] flex gap-4 pointer-events-none">
                      <div className="flex-1 bg-slate-900/80 backdrop-blur-lg border border-slate-700 p-4 rounded-xl shadow-2xl pointer-events-auto">
                          <MissionControl 
                              robotState={robotState}
                              onPause={handlePause}
                              onResume={handleResume}
                              onRTL={handleRTL}
                              onStartMission={handleStartMission}
                              paths={paths}
                          />
                      </div>
                      {viewMode === 'map' && (
                        <div className="w-80 bg-slate-900/80 backdrop-blur-lg border border-slate-700 p-4 rounded-xl shadow-2xl pointer-events-auto overflow-hidden flex flex-col">
                            <h3 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Mission Logs</h3>
                            <div className="flex-1 space-y-2 overflow-y-auto pr-2 max-h-32">
                                {alerts.length === 0 && <p className="text-xs text-slate-500 italic">Idle.</p>}
                                {alerts.map(a => (
                                    <div key={a.id} className="text-[10px] p-2 bg-slate-800/50 rounded border border-slate-700 animate-in slide-in-from-right duration-300">
                                        <span className="text-slate-500 font-mono mr-2">{a.time}</span>
                                        <span>{a.msg}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
              
              {viewMode !== 'map' && (
                <div className={`border-l border-slate-800 bg-slate-900/30 flex flex-col transition-all duration-500 ease-in-out ${viewMode === 'camera' ? 'flex-1' : 'w-96'}`}>
                  <LiveStream 
                      isDetectionEnabled={settings.isDetectionEnabled} 
                      isRecording={isRecording} 
                      onToggleRecording={() => setIsRecording(!isRecording)} 
                      onAlert={(msg) => addAlert(`ALERT: ${msg}`)}
                      isFullScreen={viewMode === 'camera'}
                      activePOI={activePOI}
                  />
                  
                  {viewMode === 'camera' && (
                    <div className="p-6 bg-slate-900/90 border-t border-slate-800 backdrop-blur-md">
                      <MissionControl 
                          robotState={robotState}
                          onPause={handlePause}
                          onResume={handleResume}
                          onRTL={handleRTL}
                          onStartMission={handleStartMission}
                          paths={paths}
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'paths' && (
            editingPath ? (
                <PathEditor 
                    path={editingPath} 
                    onSave={(updated) => {
                        const newPaths = paths.map(p => p.id === updated.id ? updated : p);
                        setPaths(newPaths);
                        if (backendService.isConfigured()) {
                        backendService.upsertPath(updated).then(() => backendService.listPaths().then(setPaths));
                      } else {
                        storageService.savePath(updated); // demo mode
                        localStorage.setItem('go2_paths', JSON.stringify(newPaths)); // demo fix
                      }
                        setEditingPath(null);
                    }}
                    onCancel={() => setEditingPath(null)}
                    center={settings.installationCoordinates}
                />
            ) : (
                <div className="flex-1 p-8 bg-slate-950 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold">Patrol Routes</h2>
                    <button 
                        onClick={() => {
                            const newName = prompt("Path Name:");
                            if (newName) {
                                const newPath: Path = { id: Date.now().toString(), name: newName, waypoints: [], pois: [], createdAt: new Date().toISOString() };
                                if (backendService.isConfigured()) {
                                  backendService.upsertPath(newPath).then(() => backendService.listPaths().then(setPaths));
                                } else {
                                  storageService.savePath(newPath);
                                  setPaths(storageService.getPaths());
                                }
                            }
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-blue-900/20"
                    >
                        + Create New Mission
                    </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paths.map(p => (
                        <div key={p.id} className="p-6 bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                            <h3 className="text-lg font-semibold">{p.name}</h3>
                            <p className="text-xs text-slate-500">{p.waypoints.length} waypoints • {p.pois.length} POIs</p>
                            </div>
                            <button 
                                onClick={() => {
                                  if (backendService.isConfigured()) {
                                    backendService.deletePath(p.id).then(() => backendService.listPaths().then(setPaths));
                                  } else {
                                    storageService.deletePath(p.id);
                                    setPaths(storageService.getPaths());
                                  }
                                }}
                                className="text-slate-500 hover:text-red-400 p-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setEditingPath(p)}
                                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium border border-slate-700"
                            >
                                Edit Mission Map
                            </button>
                            <button 
                                onClick={() => handleStartMission(p.id)}
                                className="flex-1 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-medium transition-all"
                            >
                                Launch Mission
                            </button>
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
                </div>
            )
          )}

          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'settings' && <SettingsPanel settings={settings} onUpdate={setSettings} />}
        </div>
      </main>
    </div>
  );
};

export default App;
