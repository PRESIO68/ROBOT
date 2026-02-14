
export type ActionType = 'WAIT' | 'PHOTO' | 'START_RECORDING' | 'STOP_RECORDING';

export interface WaypointAction {
  id: string;
  type: ActionType;
  duration?: number; // for WAIT
}

export interface POI {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Waypoint {
  id: string;
  lat: number;
  lng: number;
  order: number;
  poiId?: string; // Linked POI
  actions: WaypointAction[];
}

export interface Path {
  id: string;
  name: string;
  waypoints: Waypoint[];
  pois: POI[];
  createdAt: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface AppSettings {
  installationAddress: string;
  installationCoordinates: [number, number];
  isDetectionEnabled: boolean;
}

export enum RobotStatus {
  IDLE = 'IDLE',
  CHARGING = 'CHARGING',
  MOVING = 'MOVING',
  EXECUTING_ACTION = 'EXECUTING_ACTION',
  PAUSED = 'PAUSED',
  RETURNING_TO_BASE = 'RETURNING_TO_BASE',
  ALARM = 'ALARM'
}

export interface RobotState {
  status: RobotStatus;
  battery: number;
  currentPos: [number, number];
  currentPathId?: string;
  currentWaypointIndex: number;
  currentActionIndex: number;
  activePOIId?: string;
}
