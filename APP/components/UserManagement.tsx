
import React, { useState } from 'react';
import { User } from '../types';
import { storageService } from '../services/storageService';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>(storageService.getUsers());
  const [showForm, setShowForm] = useState(false);
  const [newUser, setNewUser] = useState({ firstName: '', lastName: '', email: '' });

  const handleAddUser = () => {
    if (newUser.firstName && newUser.email) {
      const user: User = { id: Date.now().toString(), ...newUser };
      storageService.saveUser(user);
      setUsers(storageService.getUsers());
      setNewUser({ firstName: '', lastName: '', email: '' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    storageService.deleteUser(id);
    setUsers(storageService.getUsers());
  };

  return (
    <div className="flex-1 p-8 bg-slate-950 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">Security Team</h2>
            <p className="text-sm text-slate-500">Team members who receive security alerts and email notifications.</p>
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold transition-colors"
          >
            + Add Member
          </button>
        </div>

        {showForm && (
          <div className="mb-8 p-6 bg-slate-900 rounded-xl border border-blue-500/30">
            <h3 className="text-sm font-bold mb-4">New Team Member</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <input 
                placeholder="First Name"
                className="bg-slate-800 border-slate-700 rounded-lg text-sm p-2"
                value={newUser.firstName}
                onChange={e => setNewUser({...newUser, firstName: e.target.value})}
              />
              <input 
                placeholder="Last Name"
                className="bg-slate-800 border-slate-700 rounded-lg text-sm p-2"
                value={newUser.lastName}
                onChange={e => setNewUser({...newUser, lastName: e.target.value})}
              />
              <input 
                placeholder="Email Address"
                className="bg-slate-800 border-slate-700 rounded-lg text-sm p-2"
                value={newUser.email}
                onChange={e => setNewUser({...newUser, email: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="text-sm text-slate-400 px-3 py-1">Cancel</button>
              <button onClick={handleAddUser} className="bg-blue-600 text-white text-sm px-4 py-1 rounded-lg">Invite</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {users.length === 0 && (
            <div className="p-12 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500">
                <svg className="w-12 h-12 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                <p>No team members added yet.</p>
            </div>
          )}
          {users.map(u => (
            <div key={u.id} className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-300">
                  {u.firstName[0]}{u.lastName[0]}
                </div>
                <div>
                  <h4 className="font-semibold">{u.firstName} {u.lastName}</h4>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(u.id)}
                className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
