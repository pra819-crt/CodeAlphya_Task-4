import { Scene, SimulationConfig, TrackingObject, HardwarePreset } from "./types";

// Colors for tracks based on IDs
const COLOR_PALETTE = [
  "#2563EB", // Blue
  "#16A34A", // Green
  "#EA580C", // Orange
  "#9333EA", // Purple
  "#E11D48", // Rose
  "#0D9488", // Teal
  "#CA8A04", // Yellow
  "#4F46E5", // Indigo
];

const getColorForId = (id: number): string => {
  return COLOR_PALETTE[id % COLOR_PALETTE.length];
};

// Trajectory Simulation helper
export const SCENES: Scene[] = [
  {
    id: "intersection",
    name: "Urban Intersection Traffic",
    description: "Multi-class tracking representing vehicles and pedestrians traversing a highly busy intersection. Showcases cross-track occlusion and identity preservation.",
    elements: [
      { type: "background", style: "bg-slate-900 border border-slate-800" },
      { type: "road", style: "absolute h-24 w-full bg-slate-800 top-[40%] flex items-center justify-around border-y-2 border-slate-700/50 dashed-line" },
      { type: "road", style: "absolute w-28 h-full bg-slate-800 left-[45%] flex flex-col items-center justify-around border-x-2 border-slate-700/50 dashed-line-vertical" },
      { type: "crosswalk", style: "absolute w-28 h-6 bg-slate-700/80 top-[31%] left-[45%] border-y-4 border-dashed border-white/40" },
      { type: "crosswalk", style: "absolute w-28 h-6 bg-slate-700/80 bottom-[33%] left-[45%] border-y-4 border-dashed border-white/40" },
      { type: "building", style: "absolute top-4 left-4 w-24 h-24 bg-slate-950/80 border border-slate-800/80 rounded flex items-center justify-center text-xs text-slate-500/80", coords: "A Block" },
      { type: "building", style: "absolute bottom-4 right-4 w-28 h-20 bg-slate-950/80 border border-slate-800/80 rounded flex items-center justify-center text-xs text-slate-500/80", coords: "B Block" },
    ],
    generateObjects: (frameCount: number, config: SimulationConfig): TrackingObject[] => {
      const activeObjects: TrackingObject[] = [];
      const loopLength = 200; // Animation loop restarts every 200 frames
      const phase = frameCount % loopLength;

      // Class matching filters
      const matchesFilter = (type: "person" | "car" | "bicycle" | "truck"): boolean => {
        if (config.classFilter === "all") return true;
        if (config.classFilter === "person") return type === "person";
        if (config.classFilter === "vehicles") return ["car", "truck", "bicycle"].includes(type);
        return true;
      };

      // Define static objects traversing screen at different speeds and intervals
      
      // Track ID 1: Car going Left-to-Right
      if (matchesFilter("car")) {
        // Enters at frame 0, exits at frame 150
        const startFrame = 5;
        const endFrame = 145;
        if (phase >= startFrame && phase <= endFrame) {
          const t = (phase - startFrame) / (endFrame - startFrame);
          const x = -10 + t * 120; // Move from x: -10% to 110%
          const y = 43; // horizontal lane
          
          // Randomize confidence slightly for realism
          const baseConf = 0.94;
          const noise = Math.sin(phase) * 0.02;
          const confidence = Number((baseConf + noise).toFixed(2));

          if (confidence >= config.confidenceThreshold) {
            activeObjects.push({
              id: 1,
              class: "car",
              confidence,
              bbox: [x, y, 14, 10], // [x, y, w, h]
              trail: getTrailPositions(1, x + 7, y + 5, phase),
              color: getColorForId(1)
            });
          }
        }
      }

      // Track ID 2: Pedestrian crossing Crosswalk Top-to-Bottom
      if (matchesFilter("person")) {
        const startFrame = 10;
        const endFrame = 180;
        if (phase >= startFrame && phase <= endFrame) {
          const t = (phase - startFrame) / (endFrame - startFrame);
          const x = 52; // Over the crosswalk
          const y = 10 + t * 80; // moving down
          
          // Simulate temporary occlusion behind a signpost/building at y = 40 to 52
          // If Deep SORT handles it, we can visually show it being predicted standard CV detector might lose it!
          const isOccluded = y > 38 && y < 50;
          const baseConf = 0.88;
          
          if (!isOccluded || config.maxAge > 15) { // If tracker maxAge is high enough, Deep SORT preserves track
            // When detector fails (occluded), the model might output 0 confidence, 
            // but Deep SORT keeps tracking. Let's model this:
            const confidence = isOccluded ? 0.0 : Number((baseConf + Math.cos(phase * 0.5) * 0.04).toFixed(2));
            
            // Only draw if confidence >= threshold OR tracker predicted (occluded, drawing predicted track box!)
            if (confidence >= config.confidenceThreshold || (isOccluded && config.maxAge >= 20)) {
              activeObjects.push({
                id: 2,
                class: isOccluded ? "person [SORT Predicted]" : "person",
                confidence: isOccluded ? 0.0 : confidence, // 0 indicates predicted by Kalman filter!
                bbox: [x, y, 4, 8],
                trail: getTrailPositions(2, x + 2, y + 4, phase),
                color: isOccluded ? "#94A3B8" : getColorForId(2) // Grey if predicted
              });
            }
          }
        }
      }

      // Track ID 3: Delivery Truck going Bottom-to-Top
      if (matchesFilter("truck")) {
        const startFrame = 35;
        const endFrame = 175;
        if (phase >= startFrame && phase <= endFrame) {
          const t = (phase - startFrame) / (endFrame - startFrame);
          const x = 46;
          const y = 110 - t * 120; // moving north
          
          const confidence = Number((0.92 - (phase % 10) * 0.005).toFixed(2));
          if (confidence >= config.confidenceThreshold) {
            activeObjects.push({
              id: 3,
              class: "truck",
              confidence,
              bbox: [x, y, 10, 16],
              trail: getTrailPositions(3, x + 5, y + 8, phase),
              color: getColorForId(3)
            });
          }
        }
      }

      // Track ID 4: Bicycle going Right-to-Left
      if (matchesFilter("bicycle")) {
        const startFrame = 70;
        const endFrame = 195;
        if (phase >= startFrame && phase <= endFrame) {
          const t = (phase - startFrame) / (endFrame - startFrame);
          const x = 110 - t * 120;
          const y = 51; // lower lane
          
          const confidence = Number((0.76 + Math.sin(phase * 0.3) * 0.05).toFixed(2));
          if (confidence >= config.confidenceThreshold) {
            const isUnstable = confidence < 0.72; // Simulates quick brief detection drops
            if (!isUnstable) {
              activeObjects.push({
                id: 4,
                class: "bicycle",
                confidence,
                bbox: [x, y, 6, 8],
                trail: getTrailPositions(4, x + 3, y + 4, phase),
                color: getColorForId(4)
              });
            }
          }
        }
      }

      // Track ID 5: Another Pedestrian crossing Left-to-Right diagonally
      if (matchesFilter("person")) {
        const startFrame = 60;
        const endFrame = 190;
        if (phase >= startFrame && phase <= endFrame) {
          const t = (phase - startFrame) / (endFrame - startFrame);
          const x = 15 + t * 75;
          const y = 80 - t * 20;
          
          const confidence = Number((0.85 + Math.sin(phase * 0.8) * 0.05).toFixed(2));
          if (confidence >= config.confidenceThreshold) {
            activeObjects.push({
              id: 5,
              class: "person",
              confidence,
              bbox: [x, y, 4, 8],
              trail: getTrailPositions(5, x + 2, y + 4, phase),
              color: getColorForId(5)
            });
          }
        }
      }

      return activeObjects;
    }
  },
  {
    id: "checkpoint",
    name: "Indoor Security Passage",
    description: "Pedestrian-only tracking suited for indoor retail analytics, doorway count queues, and facial-track matching. Highlighted by stop-and-go speed shifts.",
    elements: [
      { type: "background", style: "bg-slate-950 border border-slate-900" },
      { type: "doorway", style: "absolute h-32 w-4 bg-emerald-500/10 right-[25%] top-[30%] border-y-2 border-r-4 border-emerald-500/50 flex flex-col justify-between" },
      { type: "doorway", style: "absolute h-px w-24 bg-dashed border-t border-slate-800 top-[35%] right-[25%]" },
      { type: "doorway", style: "absolute h-px w-24 bg-dashed border-t border-slate-800 top-[65%] right-[25%]" }
    ],
    generateObjects: (frameCount: number, config: SimulationConfig): TrackingObject[] => {
      const activeObjects: TrackingObject[] = [];
      const loopLength = 220;
      const phase = frameCount % loopLength;

      const matchesFilter = (type: string): boolean => {
        if (config.classFilter === "vehicles") return false; // None in security check
        return true;
      };

      if (!matchesFilter("person")) return [];

      // Track ID 10: Pedestrian walking, pauses at security, passes through
      const p10Start = 10;
      const p10End = 190;
      if (phase >= p10Start && phase <= p10End) {
        let x = 10;
        let y = 48;
        const t = (phase - p10Start) / (p10End - p10Start);
        
        // Non-linear motion representing stopping at checkpoint right-hand x=60
        if (phase < 80) {
          const tSub = (phase - p10Start) / (80 - p10Start);
          x = 10 + tSub * 50; // walks to security gate at x=60
        } else if (phase >= 80 && phase <= 120) {
          x = 60 + Math.sin(phase * 4) * 0.2; // stands idle scanning ID card
        } else {
          const tSub = (phase - 120) / (p10End - 120);
          x = 60 + tSub * 35; // passes barrier and walks out
        }
        
        const confidence = Number((0.92 + Math.cos(phase * 0.2) * 0.03).toFixed(2));
        if (confidence >= config.confidenceThreshold) {
          activeObjects.push({
            id: 10,
            class: "person",
            confidence,
            bbox: [x, y, 6, 14],
            trail: getTrailPositions(10, x + 3, y + 7, phase),
            color: getColorForId(10)
          });
        }
      }

      // Track ID 11: Fast security staff crossing diagonally
      const p11Start = 70;
      const p11End = 160;
      if (phase >= p11Start && phase <= p11End) {
        const t = (phase - p11Start) / (p11End - p11Start);
        const x = 85 - t * 75;
        const y = 15 + t * 70;
        
        const confidence = Number((0.89 + Math.sin(phase) * 0.02).toFixed(2));
        if (confidence >= config.confidenceThreshold) {
          activeObjects.push({
            id: 11,
            class: "person",
            confidence,
            bbox: [x, y, 5, 13],
            trail: getTrailPositions(11, x + 2.5, y + 6.5, phase),
            color: getColorForId(11)
          });
        }
      }

      // Track ID 12: Late passenger running, gets temporarily misdetected as bag/other, recovers ID
      const p12Start = 100;
      const p12End = 210;
      if (phase >= p12Start && phase <= p12End) {
        const t = (phase - p12Start) / (p12End - p12Start);
        const x = 15 + t * 65;
        const y = 65 - t * 15;
        
        // Simulating standard CNN class confusion frames: 140 to 148 misidentified as "backpack" (not in list) or dropped
        const isMisdetected = phase >= 140 && phase <= 147;
        const confidence = isMisdetected ? 0.35 : Number((0.78 + Math.sin(phase * 0.5) * 0.06).toFixed(2));
        
        if (confidence >= config.confidenceThreshold || isMisdetected) {
          // If confidence is below threshold, standard detection filters it. 
          // But Deep SORT matches state vector tracking:
          const isFilter = confidence < config.confidenceThreshold;
          
          if (!isFilter || config.maxAge >= 10) {
            activeObjects.push({
              id: 12,
              class: isFilter ? "person [SORT Occluded]" : "person",
              confidence: isFilter ? 0.0 : confidence,
              bbox: [x, y, 5, 12],
              trail: getTrailPositions(12, x + 2.5, y + 6, phase),
              color: isFilter ? "#64748B" : getColorForId(12)
            });
          }
        }
      }

      return activeObjects;
    }
  }
];

// Memory buffer to hold trail positions for visualization
const trailBuffer: { [key: string]: [number, number][] } = {};

function getTrailPositions(id: number, x: number, y: number, phaseCount: number): [number, number][] {
  const key = `${id}_${Math.floor(phaseCount / 200)}`; // reset when phase loops
  if (phaseCount % 200 === 0 || !trailBuffer[key]) {
    trailBuffer[key] = [];
  }
  
  // Throttle adding coords
  const trail = trailBuffer[key];
  if (trail.length === 0 || Math.hypot(trail[trail.length - 1][0] - x, trail[trail.length - 1][1] - y) > 1.5) {
    trail.push([x, y]);
    if (trail.length > 25) trail.shift(); // retain last 25 trail dots
  }
  return [...trail];
}

// Hardware Presets for the Benchmarking Tab
export const HARDWARE_PRESETS: HardwarePreset[] = [
  { name: "CPU - Raspberry Pi 4", device: "Broadcom BCM2711", yoloModel: "yolov8n", avgFps: 1.8, mAP: 37.3, params: "3.2M params", latencyMs: 550 },
  { name: "CPU - Intel Core i7 (Gen 12)", device: "Intel UHD Graphics / Core i7", yoloModel: "yolov8n", avgFps: 28.5, mAP: 37.3, params: "3.2M params", latencyMs: 35 },
  { name: "GPU - Apple M2 (Metal)", device: "M2 Custom Unified GPU", yoloModel: "yolov8n", avgFps: 65, mAP: 37.3, params: "3.2M params", latencyMs: 15 },
  { name: "GPU - NVIDIA Jetson Nano", device: "128-core Maxwell GPU", yoloModel: "yolov8n", avgFps: 18.2, mAP: 37.3, params: "3.2M params", latencyMs: 55 },
  { name: "GPU - NVIDIA T4 (GCP Free Tier)", device: "320 Turing Tensor Cores", yoloModel: "yolov8n", avgFps: 95, mAP: 37.3, params: "3.2M params", latencyMs: 10 },
  { name: "GPU - NVIDIA RTX 4090", device: "16384 CUDA / ADA Lovelace", yoloModel: "yolov8n", avgFps: 320, mAP: 37.3, params: "3.2M params", latencyMs: 3 },
  // Adding larger model sizes for comparison
  { name: "GPU - NVIDIA T4 (Small Model)", device: "320 Turing Tensor Cores", yoloModel: "yolov8s", avgFps: 55, mAP: 44.9, params: "11.2M params", latencyMs: 18 },
  { name: "GPU - NVIDIA T4 (Medium Model)", device: "320 Turing Tensor Cores", yoloModel: "yolov8m", avgFps: 32, mAP: 50.2, params: "25.9M params", latencyMs: 31 },
  { name: "GPU - NVIDIA T4 (Large Model)", device: "320 Turing Tensor Cores", yoloModel: "yolov8l", avgFps: 18, mAP: 52.9, params: "43.7M params", latencyMs: 55 },
  { name: "GPU - NVIDIA T4 (XLarge Model)", device: "320 Turing Tensor Cores", yoloModel: "yolov8x", avgFps: 11, mAP: 53.9, params: "68.2M params", latencyMs: 91 },
];

// Helper to generate dynamic Python files in string format
export function generatePythonCode(config: SimulationConfig): {
  "main.py": string;
  "tracker.py": string;
  "requirements.txt": string;
  "README.md": string;
} {
  const detectOnlyPersonBlock = config.classFilter === "person" 
    ? `\n        # Filter detections: only process 'person' (Class ID 0 in COCO schema)
        if int(class_id) != 0:
            continue\n`
    : config.classFilter === "vehicles"
      ? `\n        # Filter detections: only process vehicles (Class IDs: 2: car, 3: motorcycle, 5: bus, 7: truck)
        if int(class_id) not in [2, 3, 5, 7]:
            continue\n`
      : "";

  const gpuSelectionBlock = config.gpuAccelerated
    ? `device = 'cuda' if torch.cuda.is_available() else 'cpu'
    print(f"Using compute target device: {device}")`
    : `device = 'cpu' # Overridden to CPU based on developer configurations`;

  const inputCap = config.inputSource === "webcam"
    ? `cap = cv2.VideoCapture(0) # Standard native USB webcam feed integer index`
    : `cap = cv2.VideoCapture("traffic.mp4") # Video file source path`;

  const videoWriteInit = config.saveOutput
    ? `\n    # Setup Output Video Writer recording stream
    frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = int(cap.get(cv2.CAP_PROP_FPS)) or 30
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter('output_tracking_result.mp4', fourcc, fps, (frame_width, frame_height))\n`
    : "";

  const videoWriteRelease = config.saveOutput
    ? `\n    if out:
        out.release()
    print("Processed stream recorded and saved into 'output_tracking_result.mp4' successfully!")`
    : "";

  const pipelineVideoWriterSave = config.saveOutput
    ? `        # Write output frame stream
        out.write(frame)`
    : "# Output saving is disabled in configs";

  const mainPy = `"""
REAL-TIME OBJECT DETECTION AND TRACKING PIPELINE (COCO Dataset Schema)
Author: University Engineering Mini-Project
Technologies: YOLOv8 (Detector) + Deep SORT (Hungarian/Kalman Tracker) + OpenCV + PyTorch

Description:
  This script implements a production-grade multi-target tracking system. It grabs video frames,
  runs YOLOv8 object detection, parses class filters, forwards raw detections to
  the Deep SORT filter-bank, assigns robust persistent track IDs, and displays overlays in real-time.
"""

import cv2
import time
import numpy as np
import torch
from ultralytics import YOLO

# Import local robust tracker association layer
from tracker import ObjectTrackerHelper

def execute_pipeline():
    # ----------------------------------------------------
    # 1. SETUP ENVIRONMENT AND DEVICE ACCELERATION
    # ----------------------------------------------------
    ${gpuSelectionBlock}
    
    # ----------------------------------------------------
    # 2. LOAD DEEP LEARNING DETECTOR (YOLOv8 Nano Model)
    # ----------------------------------------------------
    print("Loading pretrained YOLOv8 Nano model weights...")
    try:
        # Load the nano variant optimized for mobile and real-time processing
        model = YOLO("yolov8n.pt")
        # Direct PyTorch backend to assign tensors to CPU or GPU devices
        model.to(device)
    except Exception as e:
        print(f"Error loading YOLO weights: {e}")
        return

    # ----------------------------------------------------
    # 3. INITIALIZE DEEP SORT CORRESPONDENCE LAYER
    # ----------------------------------------------------
    # Assign config settings derived from the Hub controller
    tracker = ObjectTrackerHelper(
        max_age=${config.maxAge}, 
        min_confidence=${config.confidenceThreshold}, 
        nms_max_overlap=${config.iouThreshold}
    )

    # ----------------------------------------------------
    # 4. GRAB INPUT STREAM SOURCE
    # ----------------------------------------------------
    print("Connecting input stream capture feed...")
    ${inputCap}

    if not cap.isOpened():
        print("CRITICAL ERROR: Could not connect or initiate local stream capture.")
        return
        
    ${videoWriteInit}
    prev_time = time.time()
    print("\\n🚀 Pipeline started! Intercepting video frames. Press 'q' to terminate stream.\\n")

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            print("Stream source frame boundary reached or feed disconnected. Finalizing...")
            break

        # ----------------------------------------------------
        # 5. YOLOv8 DL INFERENCE OBJECT DETECTION
        # ----------------------------------------------------
        # Perform batched extraction over the current frames
        # verbose=False reduces console noise and preserves throughput
        results = model(frame, stream=False, verbose=False)[0]

        detects_to_track = []
        
        # Loop through extracted detection instances
        for box in results.boxes:
            # Extract coordinates (xyxy bounding box format)
            xyxy = box.xyxy[0].cpu().numpy()
            x1, y1, x2, y2 = map(int, xyxy)
            
            # Extract confidence and coco taxonomy class metrics
            conf = float(box.conf[0].cpu().numpy())
            class_id = int(box.cls[0].cpu().numpy())
            class_name = results.names[class_id]
            ${detectOnlyPersonBlock}
            # Perform strict threshold extraction prior to tracker input queue
            if conf >= ${config.confidenceThreshold}:
                # Deep SORT expects: [ [box_coordinates], confidence, class_label_string ]
                # Coordinate format: [left, top, width, height]
                w = x2 - x1
                h = y2 - y1
                detects_to_track.append(([x1, y1, w, h], conf, class_name))

        # ----------------------------------------------------
        # 6. BAYESIAN REPRESENTATION STATE ESTIMATION (Deep SORT)
        # ----------------------------------------------------
        # Updates the Kalman filter tracker bank and calculates Hungarian matching
        tracks = tracker.update_tracks(detects_to_track, frame=frame)

        # Iterate over output consolidated trails
        for track in tracks:
            # Drop tracks that are not yet confirmed by the tracker history
            if not track.is_confirmed():
                continue
                
            track_id = track.track_id # Robust persistent tracking identification integer
            ltrb = track.to_ltrb()    # Bbox coordinates transformed back to: [left, top, right, bottom]
            x1, y1, x2, y2 = map(int, ltrb)
            class_name = track.get_det_class() # Read associated class tag

            # Draw aesthetic overlays on frame bounding box paths
            # Allocate colors dynamically based on track ID integers
            color = (int((track_id * 85) % 256), int((track_id * 130) % 256), int((track_id * 210) % 256))
            
            # Draw standard rectangular box boundaries
            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            
            # Print label badge containing: persistent identity trackers, labels, confidence metadata
            label_text = f"{class_name} | ID: {track_id}"
            cv2.putText(frame, label_text, (x1, max(y1 - 10, 15)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

        # ----------------------------------------------------
        # 7. FPS CALCULATION AND SYSTEM RENDER INDICATION
        # ----------------------------------------------------
        curr_time = time.time()
        fps_val = 1.0 / (curr_time - prev_time)
        prev_time = curr_time
        
        if ${config.showFps ? "True" : "False"}:
            cv2.putText(frame, f"System FPS: {fps_val:.1f}", (15, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

        # Push processed pixel structures to local desktop user display frame
        cv2.imshow("OpenCV / YOLOv8 + Deep SORT Object Tracker Sandbox", frame)
        
        # Save output step
        ${config.saveOutput ? "out.write(frame)" : ""}

        # Keyboard event handler trap. Checks if the ASCII code for 'q' is tapped
        if cv2.waitKey(1) & 0xFF == ord('q'):
            print("Shutdown signal received! Terminating execution sequence...")
            break

    # Release stream capture pointers and tear down OpenCV interface structures
    cap.release()
    ${videoWriteRelease}
    cv2.destroyAllWindows()
    print("Cleanup hook completed. Program closed gracefully.")

if __name__ == "__main__":
    execute_pipeline()
`;

  const trackerPy = `"""
DEEP SORT CORRESPONDENCE LAYER HELPERS
Author: University Engineering Mini-Project
Extends class bindings utilizing 'deep-sort-realtime' package utilities.
"""

from deep_sort_realtime.deepsort_tracker import DeepSort

class ObjectTrackerHelper:
    """
    Subclass interface that wraps the native deep_sort_realtime library.
    Manages custom parameters for confidence levels, IoU overlap configurations, 
    and track lifetime decay thresholds (max_age).
    """
    def __init__(self, max_age=30, min_confidence=0.5, nms_max_overlap=1.0):
        # Instantiate deep-sort tracker backend
        # 1. max_age: Maximum frames a track is retained without matching detections (retains identity during occlusions)
        # 2. nms_max_overlap: Non-Maximum Suppression threshold (reduces overlapping detections)
        # 3. nn_budget: Max size of the appearance descriptor vector log (limits RAM usage)
        self.deepsort = DeepSort(
            max_age=max_age,
            nms_max_overlap=nms_max_overlap,
            max_cosine_distance=0.2, # Threshold limit for appearance feature similarity
            nn_budget=100,
            override_track_class=None,
            embedder="mobilenet" # MobileNet-based Re-ID feature extractor loaded automatically
        )

    def update_tracks(self, raw_detections, frame):
        """
        Calculates Kalman-prediction vectors, solves Hungarian association matching matrix,
        and allocates current tracks states.
        
        Arguments:
             raw_detections (list): Bounding box list [([x,y,w,h], confidence, "class_label")]
             frame (numpy.ndarray): Raw RGB/BGR frame array for CNN feature-re-identification analysis
             
        Returns:
             list: Collection of active tracked targets
        """
        # Updates self.deepsort internal state vector loops
        return self.deepsort.update_tracks(raw_detections, frame=frame)
`;

  const requirementsTxt = `ultralytics>=8.0.0
deep-sort-realtime>=1.3.2
opencv-python>=4.8.0
numpy>=1.23.0
torch>=2.0.0
torchvision>=0.15.0
`;

  const readmeMd = `# Real-Time Object Detection and Tracking with YOLOv8 and Deep SORT

This repository houses a production-grade Computer Vision and Deep Learning pipeline that performs real-time multi-object detection and tracking.

## Technical Architecture

1. **YOLOv8 Object Detector**: Executes pixel bounding box localization, labeling, and confidence parsing on an individual frame level (default: YOLOv8 Nano).
2. **Deep SORT Tracker**: Resolves persistent identity loops across frame changes. Uses a Kalman Filter for motion model prediction and the Hungarian Algorithm for appearance-based, multi-target visual association.

## Installation Instructions

\`\`\`bash
# 1. Clone the repository and navigate into the folder
cd tracking-yolov8-deepsort

# 2. Install all required neural network and imaging computer-vision dependencies
pip install -r requirements.txt
\`\`\`

## Running the Pipeline

Ensure that you have configured your options inside the Hub panel.

\`\`\`bash
# Run the pipeline executable script
python main.py
\`\`\`

- **Press 'q'** when OpenCV stream finishes or to abort the webcam capture.

## Key Program Configurations (Selected in GUI)
- Video Input Source: **${config.inputSource === "webcam" ? "USB Laptop Webcam (0)" : "Local Video File ('traffic.mp4')"}**
- Detect Class Filters: **${config.classFilter.toUpperCase()}**
- Tracker Max Memory Age: **${config.maxAge} frames**
- GPU CUDA Acceleration: **${config.gpuAccelerated ? "ENABLED" : "DISABLED (Forced CPU Execution Only)"}**
- Output Frame Auto-Recording: **${config.saveOutput ? "ACTIVE (Recorders write into output_tracking_result.mp4)" : "INACTIVE"}**
`;

  return { "main.py": mainPy, "tracker.py": trackerPy, "requirements.txt": requirementsTxt, "README.md": readmeMd };
}
