import { useState } from "react";
import { Cpu, Eye, Zap, RefreshCw, BarChart2, Star } from "lucide-react";
import { HARDWARE_PRESETS } from "../data";
import { HardwarePreset } from "../types";

export default function BenchmarkChart() {
  const [selectedDevice, setSelectedDevice] = useState<string>("GPU - NVIDIA T4 (GCP Free Tier)");
  const [selectedModel, setSelectedModel] = useState<"yolov8n" | "yolov8s" | "yolov8m" | "yolov8l" | "yolov8x">("yolov8n");

  const currentPreset = HARDWARE_PRESETS.find(
    (p) => p.name.includes(selectedDevice.replace("GPU - ", "").replace("CPU - ", "").split(" (")[0]) && p.yoloModel === selectedModel
  ) || HARDWARE_PRESETS[4]; // Default fallback

  // All presets filtered by selected model size
  const filteredPresets = HARDWARE_PRESETS.filter((p) => p.yoloModel === selectedModel);

  return (
    <div className="space-y-6">
      {/* Parameter picker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        {/* Device select */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-400 block flex items-center gap-1.5">
            <Cpu size={14} className="text-indigo-400" />
            TARGET HARDWARE SYSTEM CAPABILITIES:
          </label>
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 text-slate-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500 font-sans"
            id="bench_device_select_field"
          >
            <option value="CPU - Raspberry Pi 4">Raspberry Pi 4 (Quad-Core Cortex-A72)</option>
            <option value="CPU - Intel Core i7 (Gen 12)">Intel Core i7 12700H (14-Cores Latency)</option>
            <option value="GPU - Apple M2 (Metal)">Apple M2 Apple Silicon Unified</option>
            <option value="GPU - NVIDIA Jetson Nano">Nvidia Jetson Nano Quad-Core Maxwell</option>
            <option value="GPU - NVIDIA T4 (GCP Free Tier)">Nvidia Tesla T4 Server Enterprise</option>
            <option value="GPU - NVIDIA RTX 4090">Nvidia RTX 4095 Ada Lovelace Peak</option>
          </select>
        </div>

        {/* Model size select */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-400 block flex items-center gap-1.5">
            <Eye size={14} className="text-indigo-400" />
            YOLOv8 CNN PARAMETER ACCURACY MODEL:
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {([
              { key: "yolov8n", name: "Nano", size: "3.2M" },
              { key: "yolov8s", name: "Small", size: "11.2M" },
              { key: "yolov8m", name: "Medium", size: "25.9M" },
              { key: "yolov8l", name: "Large", size: "43.7M" },
              { key: "yolov8x", name: "XLarge", size: "68.2M" }
            ] as const).map((m) => (
              <button
                key={m.key}
                onClick={() => setSelectedModel(m.key)}
                className={`py-1.5 text-center rounded-lg border transition-all cursor-pointer flex flex-col items-center justify-center ${
                  selectedModel === m.key
                    ? "bg-indigo-600 border-indigo-505 text-white shadow-md shadow-indigo-650/40"
                    : "bg-slate-950 border-slate-850 hover:bg-slate-800 text-slate-400"
                }`}
                id={`bench_model_btn_${m.key}`}
              >
                <span className="text-[11px] font-bold">{m.name}</span>
                <span className={`text-[8px] font-mono opacity-80 ${selectedModel === m.key ? "text-indigo-200" : "text-slate-500"}`}>{m.size}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary KPI widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estimated Frame Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{currentPreset.avgFps}</span>
            <span className="text-xs text-slate-405 font-mono">FPS</span>
          </div>
          <div className="w-full bg-slate-100 h-1 rounded overflow-hidden">
            <div
              className={`h-full ${currentPreset.avgFps > 60 ? "bg-emerald-500" : currentPreset.avgFps > 24 ? "bg-indigo-500" : "bg-red-500"}`}
              style={{ width: `${Math.min(100, (currentPreset.avgFps / 240) * 100)}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 font-sans leading-normal">
            {currentPreset.avgFps > 30 ? "⚡ Real-time processing capability achieved." : "⚠️ Low throughput, expects visual stutter."}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inference Core Latency</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{currentPreset.latencyMs}</span>
            <span className="text-xs text-slate-405 font-mono">MS</span>
          </div>
          <div className="w-full bg-slate-100 h-1 rounded overflow-hidden">
            <div
              className={`h-full ${currentPreset.latencyMs < 15 ? "bg-emerald-500" : currentPreset.latencyMs < 50 ? "bg-indigo-500" : "bg-amber-500"}`}
              style={{ width: `${Math.min(100, (currentPreset.latencyMs / 600) * 100)}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 font-sans leading-normal">
            Calculated forward tensor-pass latency across single static pixels.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CNN Accuracy Level (mAP50-95)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{currentPreset.mAP}%</span>
            <span className="text-xs text-slate-405 font-mono">mAP</span>
          </div>
          <div className="w-full bg-slate-100 h-1 rounded overflow-hidden">
            <div
              className="h-full bg-indigo-600"
              style={{ width: `${currentPreset.mAP}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 font-sans leading-normal">
            COCO taxonomy benchmark validation. Higher parameters offer deeper fidelity.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Calculated Parameter Budget</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{currentPreset.params.split(" ")[0]}</span>
            <span className="text-xs text-slate-405 font-mono">Weights</span>
          </div>
          <div className="w-full bg-slate-100 h-1 rounded overflow-hidden">
            <div
              className="h-full bg-slate-500"
              style={{ width: `${(HARDWARE_PRESETS.findIndex(p => p.yoloModel === selectedModel) + 1) * 20}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 font-sans leading-normal">
            Static weight arrays residing inside RAM. Edge boards run best on nano variants.
          </p>
        </div>
      </div>

      {/* Render Chart Bar list comparing active model size performance across different devices */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <BarChart2 size={16} className="text-indigo-600" />
            Hardware Architecture FPS Comparator (Targeting: {selectedModel.toUpperCase()})
          </h4>
          <span className="text-xs font-mono text-slate-450">Throughput Metric (Higher is better)</span>
        </div>

        <div className="space-y-4">
          {filteredPresets.map((preset) => {
            const isSelectedDevice = selectedDevice.includes(preset.name.replace("GPU - ", "").replace("CPU - ", "").split(" (")[0]);
            const pct = Math.min(100, (preset.avgFps / 320) * 100);
            return (
              <div key={preset.name} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-semibold ${isSelectedDevice ? "text-indigo-600 font-bold" : "text-slate-700"}`}>
                    {preset.name} {isSelectedDevice && "★"}
                  </span>
                  <span className="font-mono text-slate-900 font-bold">{preset.avgFps} FPS</span>
                </div>
                
                <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden flex relative border-slate-200/50">
                  <div
                    className={`h-full transition-all duration-500 flex items-center pl-3 ${
                      isSelectedDevice 
                        ? "bg-indigo-600 text-indigo-100" 
                        : preset.avgFps > 60 
                          ? "bg-slate-300 text-slate-700 hover:bg-slate-350" 
                          : "bg-slate-200 text-slate-600"
                    }`}
                    style={{ width: `${pct}%` }}
                  >
                    <span className="text-[9px] font-mono leading-none tracking-tight">
                      {preset.latencyMs}ms latency
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
