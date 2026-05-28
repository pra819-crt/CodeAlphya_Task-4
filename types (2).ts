export interface SimulationConfig {
  confidenceThreshold: number;
  iouThreshold: number;
  maxAge: number;
  classFilter: "all" | "person" | "vehicles";
  showTrails: boolean;
  showFps: boolean;
  speed: number;
  saveOutput: boolean;
  gpuAccelerated: boolean;
  inputSource: "webcam" | "video_test";
}

export interface TrackingObject {
  id: number;
  class: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x, y, w, h] - percentages
  trail: [number, number][]; // [x, y] history of centers
  color: string;
}

export interface Scene {
  id: string;
  name: string;
  description: string;
  elements: {
    type: "road" | "crosswalk" | "building" | "background" | "doorway";
    style: string;
    coords?: string;
  }[];
  generateObjects: (frameCount: number, config: SimulationConfig) => TrackingObject[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface HardwarePreset {
  name: string;
  device: string;
  yoloModel: "yolov8n" | "yolov8s" | "yolov8m" | "yolov8l" | "yolov8x";
  avgFps: number;
  mAP: number;
  params: string;
  latencyMs: number;
}
