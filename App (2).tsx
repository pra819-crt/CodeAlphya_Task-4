import { useState } from "react";
import { 
  Play, 
  Pause, 
  Terminal, 
  Sliders, 
  Layers, 
  Cpu, 
  HelpCircle, 
  BookOpen, 
  Code, 
  FileCheck, 
  Layout, 
  Dribbble, 
  Award,
  Globe,
  Sparkles,
  Zap,
  Info
} from "lucide-react";
import SimulationView from "./components/SimulationView";
import CodeCenter from "./components/CodeCenter";
import BenchmarkChart from "./components/BenchmarkChart";
import AiAdvisor from "./components/AiAdvisor";
import ReportViewer from "./components/ReportViewer";
import { SimulationConfig } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"sandbox" | "code" | "benchmarks" | "chat" | "report">("sandbox");
  
  // Set default simulation configuration parameters
  const [config, setConfig] = useState<SimulationConfig>({
    confidenceThreshold: 0.50,
    iouThreshold: 0.8,
    maxAge: 30,
    classFilter: "all",
    showTrails: true,
    showFps: true,
    speed: 1.0,
    saveOutput: true,
    gpuAccelerated: true,
    inputSource: "video_test"
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* 1. TOP HERO REGION NAVIGATION BAR */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shrink-0 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm tracking-tight shadow-md shadow-indigo-600/20">
            CV
          </div>
          <div>
            <h1 className="text-sm md:text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Multi-Object Detection & Tracking Lab
              <span className="text-[10px] bg-indigo-150 border border-indigo-200 text-indigo-700 px-1.5 py-0.5 rounded-full font-mono">
                v1.2 Stable
              </span>
            </h1>
            <p className="text-[10px] md:text-xs text-slate-550">Double-association Deep learning tracking benchmark sandbox.</p>
          </div>
        </div>

        {/* Global links indicators */}
        <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-500">
          <button 
            onClick={() => setActiveTab("sandbox")}
            className={`transition-colors font-sans hover:text-indigo-600 cursor-pointer ${activeTab === "sandbox" ? "text-indigo-600 border-b-2 border-indigo-600 py-1" : ""}`}
            id="nav_item_sandbox"
          >
            Live Simulator
          </button>
          <button 
            onClick={() => setActiveTab("code")}
            className={`transition-colors font-sans hover:text-indigo-600 cursor-pointer ${activeTab === "code" ? "text-indigo-600 border-b-2 border-indigo-600 py-1" : ""}`}
            id="nav_item_code"
          >
            Python Modules
          </button>
          <button 
            onClick={() => setActiveTab("benchmarks")}
            className={`transition-colors font-sans hover:text-indigo-600 cursor-pointer ${activeTab === "benchmarks" ? "text-indigo-600 border-b-2 border-indigo-600 py-1" : ""}`}
            id="nav_item_benchmarks"
          >
            Hardware Benchmarks
          </button>
          <button 
            onClick={() => setActiveTab("chat")}
            className={`transition-colors font-sans hover:text-indigo-600 cursor-pointer ${activeTab === "chat" ? "text-indigo-600 border-b-2 border-indigo-600 py-1" : ""}`}
            id="nav_item_chat"
          >
            Academic Mentor Chat
          </button>
          <button 
            onClick={() => setActiveTab("report")}
            className={`transition-colors font-sans hover:text-indigo-600 cursor-pointer ${activeTab === "report" ? "text-indigo-600 border-b-2 border-indigo-600 py-1" : ""}`}
            id="nav_item_report"
          >
            Lab Thesis report
          </button>
        </div>

        {/* User Identity widget */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-905">Academic Admin</p>
            <p className="text-[9px] text-slate-400 font-mono">ID: 591be01d-lab</p>
          </div>
          <div className="w-9 h-9 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs shadow-inner">
            CV
          </div>
        </div>
      </header>

      {/* 2. THREE-PANEL CORE SPACE LAYOUT */}
      <div className="flex-1 flex flex-col xl:flex-row p-6 gap-6 overflow-x-hidden">
        
        {/* LEFT SIDEBAR AREA: PIPELINE STEP SEQUENCERS */}
        <aside className="w-full xl:w-72 shrink-0 flex flex-col gap-6" id="aside_pane_left">
          
          {/* Section 1: Algorithmic checklist */}
          <div className="bg-white rounded-xl border border-slate-202 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Layers size={13} className="text-indigo-600 animate-pulse" />
              Inference Sequence
            </h3>
            
            <div className="space-y-4">
              <div className="flex gap-3 text-xs text-slate-600 items-start">
                <div className="w-5 h-5 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 text-[9px] font-bold border border-indigo-100 shrink-0">01</div>
                <div>
                  <span className="font-semibold block text-slate-800">Frame Capture Grab:</span>
                  <span className="text-[10px] text-slate-400 font-mono">cv2.VideoCapture(0)</span>
                </div>
              </div>
              
              <div className="w-px h-3 bg-slate-200 ml-2.5"></div>
              
              <div className="flex gap-3 text-xs text-slate-600 items-start">
                <div className="w-5 h-5 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 text-[9px] font-bold border border-indigo-100 shrink-0">02</div>
                <div>
                  <span className="font-semibold block text-slate-800">YOLOv8 Segmentation:</span>
                  <span className="text-[10px] text-slate-500 font-mono">Bboxes & Class vectors</span>
                </div>
              </div>

              <div className="w-px h-3 bg-slate-200 ml-2.5"></div>

              <div className="flex gap-3 text-xs text-slate-900 items-start">
                <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-white text-[9px] font-bold shrink-0 shadow-sm shadow-indigo-600/30">03</div>
                <div>
                  <span className="font-bold block text-indigo-600">Deep SORT Tracker:</span>
                  <span className="text-[10px] text-slate-600 font-mono">Kalman + Hungarian ID</span>
                </div>
              </div>

              <div className="w-px h-3 bg-slate-200 ml-2.5"></div>

              <div className="flex gap-3 text-xs text-slate-400 items-start">
                <div className="w-5 h-5 rounded bg-slate-50 flex items-center justify-center text-slate-300 text-[9px] font-bold border border-slate-100 shrink-0">04</div>
                <div>
                  <span className="font-semibold block text-slate-400">Aesthetic Overlay:</span>
                  <span className="text-[10px] text-slate-300 font-mono">cv2.rectangle() path</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Real-time CUDA Simulation parameters preview */}
          <div className="bg-indigo-950 text-white rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-900 pb-2">
              <h3 className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-1.5">
                <Cpu size={14} className="text-emerald-400" />
                Hardware Simulator
              </h3>
              <span className="text-[9px] bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 px-1.5 py-0.5 rounded-full font-mono uppercase">
                Active
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="opacity-70">Tensor Device:</span>
                <span className="font-mono text-[11px] text-emerald-400">{config.gpuAccelerated ? "PyTorch/CUDA [RTX]" : "Host CPU Array"}</span>
              </div>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px] opacity-75">
                  <span>GPU Compute Load</span>
                  <span>{config.gpuAccelerated ? "74%" : "12%"}</span>
                </div>
                <div className="w-full bg-indigo-900 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${config.gpuAccelerated ? "bg-emerald-400" : "bg-blue-400"}`} 
                    style={{ width: config.gpuAccelerated ? "74%" : "12%" }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px] opacity-75">
                  <span>RAM Storage Alloc</span>
                  <span>1.4 GB / 8.0 GB</span>
                </div>
                <div className="w-full bg-indigo-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-300 h-full w-[18%]"></div>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-indigo-900 pt-2 text-[10px] opacity-80 font-mono">
                <span>Model Size: YOLOv8n</span>
                <span>3.2M weights</span>
              </div>
            </div>
          </div>
        </aside>

        {/* MIDDLE SECTION - PRIMARY TAB CONTENTS */}
        <main className="flex-1 flex flex-col gap-6 overflow-hidden" id="workspace_pane_middle">
          
          {/* Quick tab controls header panels */}
          <div className="bg-white border border-slate-200 p-2 rounded-xl flex items-center justify-between shadow-xs scrollbar-none overflow-x-auto min-h-12 shrink-0">
            <div className="flex gap-1.5">
              {[
                { id: "sandbox", label: "Virtual Experiment Studio", icon: Layout },
                { id: "code", label: "Production Python Code", icon: Code },
                { id: "benchmarks", label: "Benchmark Compilations", icon: Cpu },
                { id: "chat", label: "Academic Advisory Bot", icon: Sparkles },
                { id: "report", label: "Structured Lab Report", icon: BookOpen }
              ].map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold font-sans transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-650 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                    id={`workspace_tab_btn_${tab.id}`}
                  >
                    <TabIcon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE CONTENT VIEW COMPONENT ROUTER */}
          <div className="flex-1 min-h-0">
            {activeTab === "sandbox" && (
              <SimulationView config={config} setConfig={setConfig} />
            )}
            
            {activeTab === "code" && (
              <CodeCenter config={config} />
            )}

            {activeTab === "benchmarks" && (
              <BenchmarkChart />
            )}

            {activeTab === "chat" && (
              <AiAdvisor />
            )}

            {activeTab === "report" && (
              <ReportViewer />
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR PANEL: DEPENDENCIES & PROJECT SUMMARY INFO */}
        <section className="w-full xl:w-64 bg-white border border-slate-200 rounded-xl p-5 shrink-0 shadow-sm space-y-6" id="aside_pane_right">
          
          {/* Section 1: CLI install script commands */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Terminal size={14} className="text-indigo-600" />
              Local Installations
            </h4>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 italic block">$ pip install</span>
                <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[10.5px] font-mono text-slate-300 leading-relaxed block overflow-x-auto shadow-inner">
                  ultralytics<br />
                  deep-sort-realtime<br />
                  opencv-python<br />
                  numpy
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 block font-semibold">COCO Weights Target:</span>
                <div className="text-[10px] font-mono p-2 bg-slate-50 border border-slate-200 rounded text-slate-600">
                  yolov8n.pt (3.2M params)
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Laboratory Mini-Project Overview */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Info size={14} className="text-blue-500" />
              Project Abstract
            </h4>
            
            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              This pipeline couples the anchor-free capabilities of the YOLOv8 convolutional detector with the double-metric tracking logic of Deep SORT.
            </p>
            
            <div className="bg-slate-50 border border-slate-220 rounded-lg p-3 text-[11px] text-slate-600 font-sans space-y-2">
              <span className="font-semibold text-slate-800 block">Deliverables Metric:</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-550">
                <li>Real-time Kalman prediction</li>
                <li>Cosine identity vectors</li>
                <li>GPU throughput metrics</li>
                <li>Interactive HUD controls</li>
              </ul>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Extra project parameters info alert */}
          <div className="bg-amber-95/20 border border-amber-900/20 text-amber-900 p-3.5 rounded-lg text-xs leading-normal">
            <span className="font-bold flex items-center gap-1 mb-1 text-amber-800">
              <Award size={13} className="shrink-0 animate-bounce" />
              Student Assignment tip
            </span>
            Be sure to test the max track age setting inside the hyperparameter list. Lower parameters results in rapid tracking ID reset loops during vehicle overlap!
          </div>
        </section>
      </div>

      {/* 3. FOOTER CREDIT REGION */}
      <footer className="bg-white border-t border-slate-200 py-3 px-6 text-center text-xs text-slate-400 shrink-0 select-none flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>Computer Vision & Robotics Lab Unit 7 • Practical Assignment Submission</p>
        <p className="font-mono text-[10px]">Academic Sandbox Project. Code compiled cleanly.</p>
      </footer>
    </div>
  );
}
