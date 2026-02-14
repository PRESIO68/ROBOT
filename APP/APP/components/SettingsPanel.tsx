
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { storageService } from '../services/storageService';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdate }) => {
  const [form, setForm] = useState(settings);

  const handleSave = () => {
    storageService.saveSettings(form);
    onUpdate(form);
    alert('Settings saved successfully');
  };

  return (
    <div className="flex-1 p-8 bg-slate-950 overflow-y-auto">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-8">Deployment Settings</h2>
        
        <div className="space-y-6">
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Installation Site</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Site Address</label>
                <input 
                  type="text"
                  className="w-full bg-slate-800 border-slate-700 rounded-lg text-sm px-4 py-2"
                  value={form.installationAddress}
                  onChange={e => setForm({...form, installationAddress: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Base Latitude</label>
                  <input 
                    type="number"
                    className="w-full bg-slate-800 border-slate-700 rounded-lg text-sm px-4 py-2"
                    value={form.installationCoordinates[0]}
                    onChange={e => setForm({...form, installationCoordinates: [parseFloat(e.target.value), form.installationCoordinates[1]]})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Base Longitude</label>
                  <input 
                    type="number"
                    className="w-full bg-slate-800 border-slate-700 rounded-lg text-sm px-4 py-2"
                    value={form.installationCoordinates[1]}
                    onChange={e => setForm({...form, installationCoordinates: [form.installationCoordinates[0], parseFloat(e.target.value)]})}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">AI Vision System</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Automatic Intruder Detection</p>
                <p className="text-xs text-slate-500">Analyze robot POV frames using Gemini AI to identify security threats.</p>
              </div>
              <button 
                onClick={() => setForm({...form, isDetectionEnabled: !form.isDetectionEnabled})}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.isDetectionEnabled ? 'bg-blue-600' : 'bg-slate-700'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.isDetectionEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button 
                onClick={() => setForm(settings)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-semibold transition-colors"
            >
                Reset
            </button>
            <button 
                onClick={handleSave}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold transition-colors"
            >
                Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
