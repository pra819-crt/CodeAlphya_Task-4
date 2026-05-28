import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, AlertCircle, Cpu, Sliders, List, HelpCircle } from "lucide-react";
import { SCENES } from "../data";
import { SimulationConfig, TrackingObject } from "../types";

interface SimulationViewProps {
  config: SimulationConfig;
  setConfig: React.Dispatch<React.SetStateAction<SimulationConfig>>;
}

export default function SimulationView({ config, setConfig }: SimulationViewProps) {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const scene = SCENES[activeSceneIndex];

  // Tick the frame counter when playing
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      const interval = Math.max(16, 50 / config.speed); // scaling speed
      timer = setInterval(() => {
        setFrameCount((prev) => prev + 1);
      }, interval);
    }
    return () => {
      clearInterval(timer);
    };
  }, [isPlaying, config.speed]);

  // Handle rendering of canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions base high res
    canvas.width = 800;
    canvas.height = 450;
    const w = canvas.width;
    const h = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    // 1. Draw scene roadways and boundaries
    ctx.fillStyle = "#0f172a"; // dark slate base
    ctx.fillRect(0, 0, w, h);

    if (scene.id === "intersection") {
      // Draw road horizontal
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, h * 0.38, w, h * 0.24);
      // Yellow dashed lines center road horizontal
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();

      // Draw road vertical
      ctx.fillRect(w * 0.44, 0, w * 0.12, h);
      // Yellow dashed line center vertical
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();

      // Draw crosswalks (dashed borders horizontal)
      ctx.fillStyle = "#334155";
      ctx.fillRect(w * 0.44, h * 0.28, w * 0.12, 12);
      ctx.fillRect(w * 0.44, h * 0.62, w * 0.12, 12);

      // Draw striped crosswalk segments
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const cx = w * 0.445 + i * 16;
        ctx.fillRect(cx, h * 0.282, 8, 8);
        ctx.fillRect(cx, h * 0.622, 8, 8);
      }

      // Draw labels
      ctx.fillStyle = "#475569";
      ctx.font = "10px JetBrains Mono, sans-serif";
      ctx.fillText("CROSSWALK A", w * 0.45, h * 0.26);
      ctx.fillText("CROSSWALK B", w * 0.45, h * 0.7);
    } else if (scene.id === "checkpoint") {
      // Draw checkpoints, gates, pathways
      ctx.fillStyle = "#111827";
      ctx.fillRect(w * 0.12, h * 0.2, w * 0.76, h * 0.6);
      
      // Barriers columns
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(w * 0.68, h * 0.22, 14, h * 0.56);
      
      // Passage openings lines
      ctx.strokeStyle = "#10b981"; // emerald gate
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(w * 0.68 + 7, h * 0.38);
      ctx.lineTo(w * 0.68 + 7, h * 0.62);
      ctx.stroke();

      ctx.fillStyle = "rgba(16,185,129,0.06)";
      ctx.fillRect(w * 0.60, h * 0.38, w * 0.08, h * 0.24);

      // Security boundary label
      ctx.fillStyle = "#64748b";
      ctx.font = "10px JetBrains Mono, sans-serif";
      ctx.fillText("DETECTION BARRIER", w * 0.61, h * 0.36);
    }

    // 2. Generate and draw object trails and boxes
    const activeObjects = scene.generateObjects(frameCount, config);

    // Draw trails first so they render underneath boxes
    if (config.showTrails) {
      activeObjects.forEach((obj) => {
        if (obj.trail && obj.trail.length > 1) {
          ctx.strokeStyle = obj.color;
          ctx.lineWidth = selectedTrackId === obj.id ? 3 : 1.5;
          ctx.setLineDash([2, 4]);
          ctx.beginPath();
          obj.trail.forEach((p, idx) => {
            const tx = (p[0] / 100) * w;
            const ty = (p[1] / 100) * h;
            if (idx === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          });
          ctx.stroke();

          // Pulse dots on centers
          ctx.fillStyle = obj.color;
          obj.trail.forEach((p, idx) => {
            if (idx === obj.trail.length - 1) {
              ctx.beginPath();
              ctx.arc((p[0] / 100) * w, (p[1] / 100) * h, 3.5, 0, 2 * Math.PI);
              ctx.fill();
            }
          });
        }
      });
    }

    // Reset line dash
    ctx.setLineDash([]);

    // Draw bounding boxes, IDs, labels, confidence meters
    activeObjects.forEach((obj) => {
      const isSelected = selectedTrackId === obj.id;
      const ox = (obj.bbox[0] / 100) * w;
      const oy = (obj.bbox[1] / 100) * h;
      const ow = (obj.bbox[2] / 100) * w;
      const oh = (obj.bbox[3] / 100) * h;

      // Draw bounding box
      ctx.strokeStyle = obj.color;
      ctx.lineWidth = isSelected ? 4 : 2;
      
      const isPredicted = obj.class.includes("[SORT");
      if (isPredicted) {
        ctx.setLineDash([4, 4]); // Kalman prediction drawn in dashed box if occlusion happens!
      } else {
        ctx.setLineDash([]);
      }
      
      ctx.strokeRect(ox, oy, ow, oh);
      
      // Semi-transparent overlay inside bbox
      ctx.fillStyle = isSelected ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.15)";
      ctx.fillRect(ox, oy, ow, oh);

      // Label background
      ctx.fillStyle = obj.color;
      ctx.font = "10px JetBrains Mono, monospace";
      const confText = obj.confidence > 0 ? ` ${Math.round(obj.confidence * 100)}%` : " [Kalman Predict]";
      const labelText = `${obj.class.replace(/ \[SORT.*/, "")} | ID: ${obj.id} |${confText}`;
      const labelWidth = ctx.measureText(labelText).width + 8;
      
      ctx.fillRect(ox - 1, oy - 15, labelWidth, 15);

      // Text colors
      ctx.fillStyle = "#ffffff";
      ctx.fillText(labelText, ox + 3, oy - 4);

      // Draw tiny focus cursor if selected
      if (isSelected) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
        // Top-left corner handle
        ctx.beginPath(); ctx.moveTo(ox - 6, oy); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy - 6); ctx.stroke();
        // Top-right corner handle
        ctx.beginPath(); ctx.moveTo(ox + ow + 6, oy); ctx.lineTo(ox + ow, oy); ctx.lineTo(ox + ow, oy - 6); ctx.stroke();
        // Bottom-left corner
        ctx.beginPath(); ctx.moveTo(ox - 6, oy + oh); ctx.lineTo(ox, oy + oh); ctx.lineTo(ox, oy + oh + 6); ctx.stroke();
        // Bottom-right corner
        ctx.beginPath(); ctx.moveTo(ox + ow + 6, oy + oh); ctx.lineTo(ox + ow, oy + oh); ctx.lineTo(ox + ow, oy + oh + 6); ctx.stroke();
      }
    });

    // Draw FPS overlay if required
    if (config.showFps) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(15, 15, 185, 30);
      ctx.strokeStyle = "#1e293b";
      ctx.strokeRect(15, 15, 185, 30);
      
      ctx.fillStyle = "#10b981"; // emerald
      ctx.beginPath();
      ctx.arc(28, 30, 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "12px JetBrains Mono, monospace";
      const simulatedFps = (config.gpuAccelerated ? 95 : 28) + (frameCount % 3);
      ctx.fillText(`Pipeline FPS: ${simulatedFps}`, 40, 34);
    }
  }, [frameCount, activeSceneIndex, config, selectedTrackId]);

  const activeObjects = scene.generateObjects(frameCount, config);

  const resetSimulation = () => {
    setFrameCount(0);
    setSelectedTrackId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Simulation Box Area */}
      <div className="lg:col-span-3 space-y-4">
        {/* Top bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-medium text-slate-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
              Virtual Sandbox Experiment
            </h2>
            <p className="text-xs text-slate-400 mt-1">{scene.name}: {scene.description}</p>
          </div>
          
          {/* Select Scene */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-500">SCENE:</span>
            <select
              value={activeSceneIndex}
              onChange={(e) => {
                setActiveSceneIndex(Number(e.target.value));
                resetSimulation();
              }}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-blue-500 font-sans"
              id="scene_select_field"
            >
              {SCENES.map((sc, index) => (
                <option key={sc.id} value={index}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* The Live Sandbox Area */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800/80 shadow-2xl bg-slate-950">
          <canvas
            ref={canvasRef}
            className="w-full aspect-[16/9] block bg-slate-900"
            onClick={(e) => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              const rect = canvas.getBoundingClientRect();
              const clickX = ((e.clientX - rect.left) / rect.width) * 100;
              const clickY = ((e.clientY - rect.top) / rect.height) * 100;

              // Find if we clicked inside any object box
              let clickedId: number | null = null;
              activeObjects.forEach((obj) => {
                const ox = obj.bbox[0];
                const oy = obj.bbox[1];
                const ow = obj.bbox[2];
                const oh = obj.bbox[3];
                if (clickX >= ox && clickX <= ox + ow && clickY >= oy && clickY <= oy + oh) {
                  clickedId = obj.id;
                }
              });
              setSelectedTrackId(clickedId);
            }}
          />
          
          {/* Tracker occluded indication toast */}
          {activeObjects.some(o => o.class.includes("[SORT Predicted]")) && (
            <div className="absolute bottom-4 left-4 bg-slate-950/90 border border-slate-800 text-slate-200 text-[11px] font-mono px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-md shadow-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-ping"></span>
              <span className="text-slate-400">Deep SORT Layer:</span> Pedestrian ID 2 is occluded! Kalman state prediction active.
            </div>
          )}

          {/* Quick HUD labels */}
          <div className="absolute right-4 top-4 flex gap-2">
            <span className="bg-slate-950/80 border border-slate-800/80 backdrop-blur-sm text-slate-300 text-[10px] uppercase tracking-wider font-mono px-2 py-1 rounded">
              YOLOv8n Active
            </span>
            <span className="bg-slate-950/80 border border-slate-800/80 backdrop-blur-sm text-slate-300 text-[10px] uppercase tracking-wider font-mono px-2 py-1 rounded">
              Input: {config.inputSource === "webcam" ? "Local Cap 0" : "Synthesized File"}
            </span>
          </div>
        </div>

        {/* Video simulation bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-3 rounded-full flex items-center justify-center transition-colors ${
                isPlaying ? "bg-amber-600/25 hover:bg-amber-600/35 text-amber-400 border border-amber-600/30" : "bg-emerald-600/25 hover:bg-emerald-600/35 text-emerald-400 border border-emerald-600/30"
              }`}
              title={isPlaying ? "Pause Stream" : "Resume Stream"}
              id="play_pause_button"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={resetSimulation}
              className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-750 rounded-full transition-colors"
              title="Reset Frame Queue"
              id="reset_simulation_button"
            >
              <RotateCcw size={18} />
            </button>

            {/* Frame Indicator */}
            <div className="text-xs font-mono ml-2 text-slate-400">
              <span className="text-slate-500">FRAME TICK:</span> {frameCount}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-slate-400">SIM Speed:</span>
            <div className="flex items-center gap-2">
              {[0.5, 1.0, 1.5, 2.0].map((s) => (
                <button
                  key={s}
                  onClick={() => setConfig((prev) => ({ ...prev, speed: s }))}
                  className={`px-3 py-1 text-xs font-mono rounded-lg transition-colors border ${
                    config.speed === s
                      ? "bg-blue-600/20 border-blue-500/40 text-blue-400"
                      : "bg-slate-950 border-slate-850 hover:bg-slate-800 text-slate-500"
                  }`}
                  id={`speed_set_${s}`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tracks Grid Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <List size={16} className="text-slate-400" />
              Active System Track States
            </h3>
            <span className="text-xs font-mono text-blue-400 bg-blue-950/40 border border-blue-900/30 px-2 py-0.5 rounded-full">
              {activeObjects.length} Targets Tracked
            </span>
          </div>

          {activeObjects.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs">
              Waiting for targets in frame queue. Try adjusting parameters or resetting simulation.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeObjects.map((obj) => {
                const isSelected = selectedTrackId === obj.id;
                const isPredicted = obj.class.includes("[SORT");
                return (
                  <div
                    key={obj.id}
                    onClick={() => setSelectedTrackId(isSelected ? null : obj.id)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between group ${
                      isSelected
                        ? "bg-blue-950/25 border-blue-500/50 hover:border-blue-500"
                        : isPredicted
                          ? "bg-slate-950/40 border-slate-850 opacity-60"
                          : "bg-slate-950 border-slate-850 hover:border-slate-700/60"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: obj.color }}></span>
                        <span className="text-xs font-mono text-slate-300 font-semibold uppercase">
                          ID: {obj.id}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                          isPredicted ? "bg-slate-800 text-slate-400" : "bg-emerald-950/30 border border-emerald-900/20 text-emerald-400"
                        }`}>
                          {isPredicted ? "Occluded" : "Tracked"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 text-[11px] pl-4">
                        Class: {obj.class.replace(/ \[SORT.*/, "")}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="text-xs font-mono text-slate-400">
                        Conf: <span className="text-slate-200">{obj.confidence > 0 ? `${Math.round(obj.confidence * 100)}%` : "N/A"}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono">
                        X: {Math.round(obj.bbox[0])}% Y: {Math.round(obj.bbox[1])}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sandbox Tuning Sidebar Panel */}
      <div className="space-y-6">
        {/* Sliders tuning card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sliders size={18} className="text-blue-500" />
            <h3 className="text-sm font-medium text-slate-200">Hyperparameter Tuning</h3>
          </div>

          {/* Slider 1: Confidence Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Detection Confidence:</span>
              <span className="text-amber-400 font-bold">{Math.round(config.confidenceThreshold * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.95"
              step="0.05"
              value={config.confidenceThreshold}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, confidenceThreshold: Number(e.target.value) }))
              }
              className="w-full accent-blue-500 h-1 bg-slate-950 rounded-lg cursor-pointer"
              id="conf_threshold_slider"
            />
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Filters weak YOLO detections before the tracker queue can analyze them. Try lowering to catch vehicles.
            </p>
          </div>

          {/* Slider 2: Tracker Max Age */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Max Track Age:</span>
              <span className="text-blue-400 font-bold">{config.maxAge} frames</span>
            </div>
            <input
              type="range"
              min="1"
              max="60"
              step="1"
              value={config.maxAge}
              onChange={(e) => setConfig((prev) => ({ ...prev, maxAge: Number(e.target.value) }))}
              className="w-full accent-blue-500 h-1 bg-slate-950 rounded-lg cursor-pointer"
              id="max_age_slider"
            />
            <p className="text-[10px] text-slate-500 leading-relaxed">
              The duration (in frames) that Deep SORT maintains an unobserved object is track-history. Set high ({">"}15) to preserve ID-2 through occlusion!
            </p>
          </div>

          {/* Slider 3: IoU Non-Max-Suppression Ratio */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">NMS Overlap (IoU):</span>
              <span className="text-emerald-400 font-bold">{config.iouThreshold}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={config.iouThreshold}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, iouThreshold: Number(e.target.value) }))
              }
              className="w-full accent-blue-500 h-1 bg-slate-950 rounded-lg cursor-pointer"
              id="iou_threshold_slider"
            />
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Specifies pixel overlap constraint for bounding boxes; filters duplicate boxes on same targets.
            </p>
          </div>

          {/* Dropdown 4: Category filter */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 block">Class Filter Schema:</label>
            <div className="grid grid-cols-3 gap-2">
              {(["all", "person", "vehicles"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setConfig((prev) => ({ ...prev, classFilter: filter }))}
                  className={`px-2 py-1.5 text-[10px] font-mono rounded uppercase transition-colors text-center border ${
                    config.classFilter === filter
                      ? "bg-blue-600/25 border-blue-500/40 text-blue-400"
                      : "bg-slate-950 border-slate-900 hover:bg-slate-800 text-slate-400"
                  }`}
                  id={`class_filter_btn_${filter}`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Environment Switches Hardware */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Cpu size={18} className="text-emerald-500" />
            <h3 className="text-sm font-medium text-slate-200">Hardware & Input Config</h3>
          </div>

          {/* Toggle GPU acceleration */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-medium text-slate-200 block">CUDA GPU Inference</span>
              <span className="text-[10px] text-slate-400 block">Dramatically increases pipeline FPS</span>
            </div>
            <button
              onClick={() => setConfig((prev) => ({ ...prev, gpuAccelerated: !prev.gpuAccelerated }))}
              className={`w-11 h-6 rounded-full p-1 transition-colors relative focus:outline-none ${
                config.gpuAccelerated ? "bg-emerald-600" : "bg-slate-950 border border-slate-800"
              }`}
              id="gpu_toggle_button"
            >
              <span
                className={`block w-4 h-4 rounded-full bg-slate-100 transition-transform ${
                  config.gpuAccelerated ? "translate-x-5" : "translate-x-0"
                }`}
              ></span>
            </button>
          </div>

          {/* Toggle Output Storage */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-medium text-slate-200 block">Save Output Video</span>
              <span className="text-[10px] text-slate-400 block">Encodes MP4 video stream to disk</span>
            </div>
            <button
              onClick={() => setConfig((prev) => ({ ...prev, saveOutput: !prev.saveOutput }))}
              className={`w-11 h-6 rounded-full p-1 transition-colors relative focus:outline-none ${
                config.saveOutput ? "bg-emerald-600" : "bg-slate-950 border border-slate-800"
              }`}
              id="save_output_toggle_button"
            >
              <span
                className={`block w-4 h-4 rounded-full bg-slate-100 transition-transform ${
                  config.saveOutput ? "translate-x-5" : "translate-x-0"
                }`}
              ></span>
            </button>
          </div>

          {/* Native Source Select toggle */}
          <div className="space-y-1.5 pt-2">
            <span className="text-xs font-mono text-slate-400 block">Capture Input Device:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setConfig((prev) => ({ ...prev, inputSource: "webcam" }))}
                className={`px-3 py-1.5 text-xs font-sans font-medium rounded-lg text-center transition-colors border ${
                  config.inputSource === "webcam"
                    ? "bg-slate-950 border-blue-500/50 text-blue-400"
                    : "bg-slate-950 border-slate-900 text-slate-500 hover:bg-slate-850"
                }`}
                id="source_webcam_input_button"
              >
                USB Webcam (0)
              </button>
              <button
                onClick={() => setConfig((prev) => ({ ...prev, inputSource: "video_test" }))}
                className={`px-3 py-1.5 text-xs font-sans font-medium rounded-lg text-center transition-colors border ${
                  config.inputSource === "video_test"
                    ? "bg-slate-950 border-blue-500/50 text-blue-400"
                    : "bg-slate-950 border-slate-900 text-slate-500 hover:bg-slate-850"
                }`}
                id="source_file_input_button"
              >
                Video file
              </button>
            </div>
          </div>
        </div>

        {/* Academic Advisor tip box */}
        <div className="bg-blue-950/20 border border-blue-900/30 rounded-xl p-4 flex gap-3 text-xs leading-relaxed">
          <AlertCircle size={18} className="text-blue-450 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-blue-300 block">Advisor Insight</span>
            <p className="text-slate-400 text-[11px]">
              <strong>Deep SORT</strong> uses a combination of <strong>Kalman Filters</strong> to predict tracks, and a <strong>Hungarian Association</strong> matrix which calculates cosine visual distance. This allows track indices to survive even if the local target is momentarily occluded or lost!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
