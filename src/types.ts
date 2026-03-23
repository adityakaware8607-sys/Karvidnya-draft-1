export interface JointData {
  base: number;
  shoulder: number;
  elbow: number;
  wristPitch: number;
  wristRoll: number;
  gripper: number;
}

export interface SystemState {
  joints: JointData;
  isSimMode: boolean;
  isManualOverride: boolean;
  activeNodes: number;
  isEmergencyStop: boolean;
}
