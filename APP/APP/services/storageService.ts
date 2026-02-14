
import { Path, User, AppSettings } from '../types';

const KEYS = {
  PATHS: 'go2_paths',
  USERS: 'go2_users',
  SETTINGS: 'go2_settings'
};

const DEFAULT_SETTINGS: AppSettings = {
  installationAddress: 'Unitree HQ, Hangzhou',
  installationCoordinates: [30.2741, 120.1551],
  isDetectionEnabled: true
};

export const storageService = {
  getPaths: (): Path[] => JSON.parse(localStorage.getItem(KEYS.PATHS) || '[]'),
  savePath: (path: Path) => {
    const paths = storageService.getPaths();
    localStorage.setItem(KEYS.PATHS, JSON.stringify([...paths, path]));
  },
  deletePath: (id: string) => {
    const paths = storageService.getPaths().filter(p => p.id !== id);
    localStorage.setItem(KEYS.PATHS, JSON.stringify(paths));
  },

  getUsers: (): User[] => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  saveUser: (user: User) => {
    const users = storageService.getUsers();
    localStorage.setItem(KEYS.USERS, JSON.stringify([...users, user]));
  },
  deleteUser: (id: string) => {
    const users = storageService.getUsers().filter(u => u.id !== id);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  getSettings: (): AppSettings => {
    const stored = localStorage.getItem(KEYS.SETTINGS);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  },
  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  }
};
