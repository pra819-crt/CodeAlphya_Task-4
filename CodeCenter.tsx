import { useState } from "react";
import { Copy, Check, FileCode, CheckCircle, Terminal, Download, Sparkles } from "lucide-react";
import { generatePythonCode } from "../data";
import { SimulationConfig } from "../types";

interface CodeCenterProps {
  config: SimulationConfig;
}

export default function CodeCenter({ config }: CodeCenterProps) {
  const [activeTab, setActiveTab] = useState<"main" | "tracker" | "requirements" | "readme">("main");
  const [copied, setCopied] = useState(false);

  const pythonFiles = generatePythonCode(config);

  const getCodeContent = () => {
    switch (activeTab) {
      case "main":
        return pythonFiles["main.py"];
      case "tracker":
        return pythonFiles["tracker.py"];
      case "requirements":
        return pythonFiles["requirements.txt"];
      case "readme":
        return pythonFiles["README.md"];
    }
  };

  const getFileName = () => {
    switch (activeTab) {
      case "main":
        return "main.py";
      case "tracker":
        return "tracker.py";
      case "requirements":
        return "requirements.txt";
      case "readme":
        return "README.md";
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCodeContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Truncate code lines helper with simple manual highlight coloring for simulation aesthetics
  const renderCodeWithColoring = (code: string) => {
    const lines = code.split("\n");
    return (
      <pre className="text-[11px] md:text-xs font-mono text-slate-350 overflow-x-auto leading-normal">
        {lines.map((line, index) => {
          let className = "text-slate-300";
          if (line.trim().startsWith("#") || line.trim().startsWith('"""') || line.trim().startsWith('"') || line.trim().startsWith('*')) {
            className = "text-emerald-500/90 italic";
          } else if (line.trim().startsWith("import") || line.trim().startsWith("from") || line.trim().startsWith("def") || line.trim().startsWith("class") || line.trim().startsWith("if") || line.trim().startsWith("for") || line.trim().startsWith("while") || line.trim().startsWith("return") || line.trim().startsWith("try:") || line.trim().startsWith("except")) {
            className = "text-indigo-400 font-semibold";
          } else if (line.trim().startsWith("print(") || line.trim().startsWith("cv2.") || line.trim().startsWith("cap.") || line.trim().startsWith("tracker.")) {
            className = "text-amber-450";
          }
          return (
            <div key={index} className="flex group">
              <span className="w-8 shrink-0 text-slate-600 select-none text-right pr-3 font-semibold text-[10px]">{index + 1}</span>
              <span className={className}>{line || " "}</span>
            </div>
          );
        })}
      </pre>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Code Tabs Header bar */}
        <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5 mr-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
            </span>
            <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
              <button
                onClick={() => setActiveTab("main")}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${
                  activeTab === "main" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"
                }`}
                id="tab_code_main"
              >
                main.py
              </button>
              <button
                onClick={() => setActiveTab("tracker")}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${
                  activeTab === "tracker" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"
                }`}
                id="tab_code_tracker"
              >
                tracker.py
              </button>
              <button
                onClick={() => setActiveTab("requirements")}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${
                  activeTab === "requirements" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"
                }`}
                id="tab_code_reqs"
              >
                requirements.txt
              </button>
              <button
                onClick={() => setActiveTab("readme")}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${
                  activeTab === "readme" ? "bg-slate-800 text-slate-100" : "text-slate-500 hover:text-slate-300"
                }`}
                id="tab_code_readme"
              >
                README.md
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-[10px] text-slate-500 font-mono hidden md:inline">Type: Python UTF-8</span>
            
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium font-sans transition-colors cursor-pointer"
              id="copy_code_btn"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-500 animate-bounce" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(getCodeContent())}`}
              download={getFileName()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium font-sans transition-colors"
              id="download_code_btn"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Download</span>
            </a>
          </div>
        </div>

        {/* Code representation frame */}
        <div className="p-5 max-h-[480px] overflow-y-auto bg-slate-950 border-t border-slate-900">
          {renderCodeWithColoring(getCodeContent())}
        </div>
      </div>

      {/* Code guidelines guide box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 border border-slate-200 rounded-xl shadow-sm">
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Terminal size={14} className="text-indigo-600" />
            Local Compilation Instructions
          </h4>
          <p className="text-xs text-slate-600 leading-normal">
            To run this project on your physical local computer machine or virtual cloud Jupyter notebook, execute the following command steps sequentially:
          </p>
          <div className="bg-slate-950 p-4 border border-slate-850 rounded-lg font-mono text-[11px] text-slate-300 space-y-1.5">
            <span className="text-slate-400"># 1. Create directory structure</span>
            <p>mkdir yolov8_sort_tracker && cd yolov8_sort_tracker</p>
            <span className="text-slate-400"># 2. Write main.py, tracker.py, requirements.txt</span>
            <p>pip install -r requirements.txt</p>
            <span className="text-slate-400"># 3. Trigger pipeline</span>
            <p>python main.py</p>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Sparkles size={14} className="text-blue-500" />
            Performance Accelerator Tips & GPU Setup
          </h4>
          <p className="text-xs text-slate-600 leading-normal">
            For real-time multi-target computer vision pipelines, pure general-purpose CPU processing results in frame lag. Optimize using:
          </p>
          <ul className="space-y-1 text-xs text-slate-600 pl-4 list-disc leading-normal">
            <li><strong>CUDA Toolkit Initialization:</strong> Install GPU PyTorch weights matching your hardware drivers to push YOLO inference latency down below 12ms.</li>
            <li><strong>Half Precision FP16 Tensor:</strong> Cast detection parameters using half precision (<code>model.half()</code>) to double hardware bandwidth of PyCUDA matrices.</li>
            <li><strong>Optimized Tracker Settings:</strong> Setting NMS Overlap (IoU) constraints under <code>0.6</code> prevents Deep SORT from carrying redundant duplicate tracker paths.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
