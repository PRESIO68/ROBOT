
import React, { useState } from 'react';
import MapDisplay from './MapDisplay';
import { Path, Waypoint, POI, ActionType } from '../types';

interface PathEditorProps {
  path: Path;
  onSave: (path: Path) => void;
  onCancel: () => void;
  center: [number, number];
}

const PathEditor: React.FC<PathEditorProps> = ({ path, onSave, onCancel, center }) => {
  const [localPath, setLocalPath] = useState<Path>(path);
  const [mode, setMode] = useState<'WAYPOINT' | 'POI'>('WAYPOINT');
  const [selectedWPIndex, setSelectedWPIndex] = useState<number | null>(null);

  const handleMapClick = (lat: number, lng: number) => {
    if (mode === 'WAYPOINT') {
      const newWP: Waypoint = {
        id: Date.now().toString(),
        lat,
        lng,
        order: localPath.waypoints.length,
        actions: []
      };
      setLocalPath(prev => ({ ...prev, waypoints: [...prev.waypoints, newWP] }));
    } else {
      const name = prompt("POI Name:");
      if (!name) return;
      const newPOI: POI = { id: Date.now().toString(), name, lat, lng };
      setLocalPath(prev => ({ ...prev, pois: [...prev.pois, newPOI] }));
    }
  };

  const addAction = (wpIdx: number, type: ActionType) => {
    const updated = { ...localPath };
    updated.waypoints[wpIdx].actions.push({ id: Date.now().toString(), type, duration: type === 'WAIT' ? 5 : undefined });
    setLocalPath(updated);
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="flex-1 relative">
        <MapDisplay 
            center={center} 
            robotPos={center} 
            path={localPath} 
            onMapClick={handleMapClick}
            isEditing
        />
        <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
            <div className="bg-slate-900/90 backdrop-blur p-2 rounded-xl border border-slate-700 flex flex-col gap-1">
                <button 
                    onClick={() => setMode('WAYPOINT')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${mode === 'WAYPOINT' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                >
                    Add Waypoint
                </button>
                <button 
                    onClick={() => setMode('POI')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${mode === 'POI' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                >
                    Add POI
                </button>
            </div>
            <div className="bg-slate-900/90 backdrop-blur p-4 rounded-xl border border-slate-700">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Editor Instructions</p>
                <p className="text-xs text-slate-300">Click map to place {mode.toLowerCase()}s.<br/>Select waypoints in list to configure actions.</p>
            </div>
        </div>
      </div>

      <div className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/20">
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Mission Config</h3>
            <div className="flex gap-2">
                <button onClick={onCancel} className="text-xs text-slate-400 hover:text-white px-2">Cancel</button>
                <button onClick={() => onSave(localPath)} className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold">Save Mission</button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-3">Path Waypoints ({localPath.waypoints.length})</h4>
                <div className="space-y-2">
                    {localPath.waypoints.map((wp, idx) => (
                        <div 
                            key={wp.id} 
                            onClick={() => setSelectedWPIndex(idx)}
                            className={`p-3 rounded-lg border transition-all cursor-pointer ${selectedWPIndex === idx ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-800 border-slate-700'}`}
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-white">WP {idx + 1}</span>
                                <span className="text-[10px] text-slate-500 font-mono">{wp.lat.toFixed(4)}, {wp.lng.toFixed(4)}</span>
                            </div>
                            
                            {selectedWPIndex === idx && (
                                <div className="mt-3 space-y-3 pt-3 border-t border-slate-700/50">
                                    <div>
                                        <label className="text-[9px] uppercase text-slate-500 block mb-1">Look At POI</label>
                                        <select 
                                            value={wp.poiId || ""}
                                            onChange={(e) => {
                                                const updated = {...localPath};
                                                updated.waypoints[idx].poiId = e.target.value || undefined;
                                                setLocalPath(updated);
                                            }}
                                            className="w-full bg-slate-900 border-slate-700 text-[11px] rounded p-1"
                                        >
                                            <option value="">No Focus</option>
                                            {localPath.pois.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[9px] uppercase text-slate-500 block mb-1">Actions ({wp.actions.length})</label>
                                        <div className="flex flex-wrap gap-1">
                                            {['WAIT', 'PHOTO', 'START_RECORDING', 'STOP_RECORDING'].map(type => (
                                                <button 
                                                    key={type}
                                                    onClick={() => addAction(idx, type as ActionType)}
                                                    className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-[9px] rounded font-bold"
                                                >
                                                    + {type.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="mt-2 space-y-1">
                                            {wp.actions.map(a => (
                                                <div key={a.id} className="text-[9px] bg-slate-900 px-2 py-1 rounded border border-slate-800 flex justify-between">
                                                    <span>{a.type}</span>
                                                    {a.type === 'WAIT' && <span>{a.duration}s</span>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            const updated = {...localPath};
                                            updated.waypoints.splice(idx, 1);
                                            setLocalPath(updated);
                                            setSelectedWPIndex(null);
                                        }}
                                        className="w-full py-1 text-[10px] text-red-400 hover:bg-red-500/10 rounded border border-red-500/20"
                                    >
                                        Delete Waypoint
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PathEditor;
