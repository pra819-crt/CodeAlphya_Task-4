import { useState } from "react";
import { BookOpen, Award, Layers, Sparkles, TrendingUp, HelpCircle, CheckCircle } from "lucide-react";

export default function ReportViewer() {
  const [activeSection, setActiveSection] = useState("abstract");

  const sections = [
    { id: "abstract", name: "Abstract & Intro" },
    { id: "methodology", name: "Methodology & Pipeline" },
    { id: "mathematics", name: "State Estimation Mathematics" },
    { id: "comparisons", name: "Detection vs Tracking" },
    { id: "applications", name: "Real-world Applications" },
    { id: "conclusion", name: "Conclusion & Future Scope" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
      {/* Table of contents */}
      <div className="md:col-span-1 bg-slate-50 border-r border-slate-200 p-4 space-y-2">
        <div className="pb-3 mb-3 border-b border-slate-200">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <BookOpen size={14} className="text-indigo-600" />
            Report Sections
          </h4>
        </div>
        <nav className="space-y-1">
          {sections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`w-full text-left px-3 py-2 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 ${
                activeSection === sec.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`}
              id={`report_sec_btn_${sec.id}`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${activeSection === sec.id ? "bg-white" : "bg-slate-300"}`} />
              {sec.name}
            </button>
          ))}
        </nav>

        <div className="pt-8 space-y-3">
          <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
            <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
              <Award size={12} className="text-amber-500" />
              Submission Details
            </h5>
            <div className="mt-2 space-y-1 text-[10px] text-slate-500 font-mono">
              <p>COURSE: Computer Vision II</p>
              <p>LAB: Mini-Project v1.2</p>
              <p>LEVEL: Undergrad/Master</p>
              <p>PERSISTENCE: 5-Star Polished</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content pane */}
      <div className="md:col-span-3 p-6 overflow-y-auto max-h-[600px] prose prose-slate">
        {activeSection === "abstract" && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Academic Thesis Section</span>
              <h3 className="text-lg font-bold text-slate-900">Project Abstract & General Introduction</h3>
            </div>
            
            <p className="text-xs text-slate-600 leading-relaxed italic bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
              &ldquo;This project presents a robust, modular, and high-performance pipeline for real-time human and vehicle object detection and tracking. By cascading the state-of-the-art YOLOv8 (You Only Look Once) deep neural network model for visual localization with the Deep SORT (Simple Online and Realtime Tracking with a Deep Association Metric) algorithm, we demonstrate an automated tracking controller with high identity preservation. The model was evaluated using real-time surveillance feed parameters and compared using edge computing configurations. Results indicate the nano models yield optimum frame counts and low latency overhead on standard hardware resources.&rdquo;
            </p>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mt-6">1. Introduction</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              In computer vision, visual surveillance, traffic monitoring, and autonomous mobile navigation require more than simple static object detection. Real-time frameworks need to know not only where objects reside at instant <em>t</em>, but also how their geometric spatial boundaries correlate sequentially at interval <em>t + 1</em>.
            </p>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">
              Historically, visual correspondence faced major hurdles, such as <strong>temporary occlusion</strong> (objects passing behind light poles, trees, or other vehicles), <strong>identity switches</strong> (ID mismatch when two entities cross next to each other), and <strong>sudden movement shifts</strong>. The introduction of <strong>Deep SORT</strong> solved these problems by introducing a deep visual encoder which embeds appearance features in tandem with recursive Kalman status estimations.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-xs font-semibold text-slate-800 block mb-1">YOLOv3 / YOLOv4 / YOLOv5 Legacy</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Required complex anchor setups, suffered from high CPU loads, and lacked clean integration with specialized re-identification deep metric controllers.
                </p>
              </div>
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
                <span className="text-xs font-semibold text-indigo-800 block mb-1">YOLOv8 + Deep SORT Pipeline</span>
                <p className="text-[11px] text-indigo-600 leading-relaxed flex items-start gap-1">
                  <Sparkles size={12} className="shrink-0 mt-0.5" />
                  Anchor-free, highly parallelized, leverages deep cosine features, and achieves consistent multi-target tracking loops exceeding 60 FPS on CUDA architectures.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSection === "methodology" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Methodology & Architecture</span>
              <h3 className="text-lg font-bold text-slate-900">System Pipeline Architecture</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              The visual processing pipeline follows an feed-forward sequential state process. The structure starts from frame ingestion and cleanly ends at spatial overlay generation.
            </p>

            {/* Pipeline flowchart representation */}
            <div className="py-4 my-2 h-auto bg-slate-950 rounded-xl p-4 border border-slate-800">
              <h5 className="text-[10px] font-mono text-slate-400 mb-3 text-center uppercase tracking-widest">
                System Flow Diagram (Pipeline Sequence Track)
              </h5>
              
              <div className="flex flex-col items-center justify-center gap-2 font-mono text-xs">
                {/* Step 1 */}
                <div className="w-64 bg-slate-800 border border-slate-700 rounded-lg p-2 text-center text-slate-200">
                  <div className="text-[9px] text-indigo-400 font-bold mb-0.5">STEP 1</div>
                  Video / Webcam Stream Frame Captures
                </div>
                <div className="text-slate-500 text-sm">↓</div>

                {/* Step 2 */}
                <div className="w-64 bg-slate-800 border border-slate-700 rounded-lg p-2 text-center text-slate-200">
                  <div className="text-[9px] text-indigo-400 font-bold mb-0.5">STEP 2</div>
                  YOLOv8 Deep Feature Extraction & CNN Localization
                </div>
                <div className="text-slate-500 text-sm">↓</div>

                {/* Step 3 */}
                <div className="w-64 bg-amber-950/40 border border-amber-900 text-center rounded-lg p-2 text-amber-300">
                  <div className="text-[9px] text-amber-500 font-bold mb-0.5">STEP 3 - THRESHOLD INTERCEPT</div>
                  Score Filters & Label Exclusions (e.g., Person Only)
                </div>
                <div className="text-slate-500 text-sm">↓</div>

                {/* Step 4 */}
                <div className="w-64 bg-slate-800 border border-slate-700 rounded-lg p-2 text-center text-slate-200">
                  <div className="text-[9px] text-indigo-400 font-bold mb-0.5">STEP 4</div>
                  Kalman Filter Coordinate State Update Vector
                </div>
                <div className="text-slate-500 text-sm">↓</div>

                {/* Step 5 */}
                <div className="w-64 bg-blue-950/40 border border-blue-900 text-center rounded-lg p-2 text-blue-300">
                  <div className="text-[9px] text-blue-400 font-bold mb-0.5">STEP 5 - MAHALANOBIS/COSINE MATCHING</div>
                  Hungarian Optimal Association Matrix Match
                </div>
                <div className="text-slate-500 text-sm">↓</div>

                {/* Step 6 */}
                <div className="w-64 bg-emerald-950/40 border border-emerald-900 text-center rounded-lg p-2 text-emerald-300">
                  <div className="text-[9px] text-emerald-500 font-bold mb-0.5">STEP 6</div>
                  Draw Overlay & Output Canvas Stream
                </div>
              </div>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mt-6">Pipeline Step-by-Step Details:</h4>
            <ul className="space-y-2 text-xs text-slate-600 pl-4 list-decimal">
              <li>
                <strong>Frame Grabbing</strong>: Intercept of frames from a real-world camera index via Python <code>cv2.VideoCapture()</code> at fixed device FPS.
              </li>
              <li>
                <strong>YOLOv8 Inference</strong>: Frame tensors are mapped to the YOLOv8 neural layer, generating localization offset parameters, raw categorizations, and prediction scores.
              </li>
              <li>
                <strong>State Prediction Layer</strong>: Deep SORT models active trajectories via Kalman status matrices to map motion trends.
              </li>
              <li>
                <strong>Metric Distance Solvers</strong>: Association vectors combine cosine visual feature distance with Mahalanobis spatial overlap. 
              </li>
            </ul>
          </div>
        )}

        {activeSection === "mathematics" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">State Estimation Control Loops</span>
              <h3 className="text-lg font-bold text-slate-900">Mathematical Background & Equations</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Real-time multi-target trackers must predict movement mathematical vectors accurately. Deep SORT achieves this using an <strong>eight-dimensional state space</strong> variable:
            </p>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center my-3 font-mono text-xs">
              x = [u, v, &gamma;, h, x&middot;, y&middot;, &gamma;&middot;, h&middot;]ᵀ
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Where:
            </p>
            <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
              <li><code>(u, v)</code> represents the geometric bounding box center coordinates on the 2D plane.</li>
              <li><code>&gamma;</code> represents the aspect ratio (width divided by height).</li>
              <li><code>h</code> stands for total bounding box vertical height parameter.</li>
              <li><code>(x&middot;, y&middot;, &gamma;&middot;, h&middot;)</code> represent their corresponding instant linear velocity derivatives.</li>
            </ul>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mt-6">Kalman Motion Prediction Model:</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              The track updates its spatial coordinates recursively. When a target is matching in a new frame, its projection follows standard Gaussian motion propagation matrices:
            </p>

            <div className="bg-slate-950 p-4 rounded-lg my-2 font-mono text-slate-300 text-xs text-left overflow-x-auto space-y-1">
              <p className="text-indigo-400"># Kalman State Equation Matrices representation</p>
              <p>State Predicted:  x_p = F * x + B * u</p>
              <p>Covariance Pred: P_p = F * P * F_T + Q</p>
              <p className="text-emerald-450 mt-3"># Measurement Correction Step Loops</p>
              <p>Kalman Gain:    K = P_p * H_T * inv(H * P_p * H_T + R)</p>
              <p>Adjusted State:  x = x_p + K * (z - H * x_p)</p>
              <p>Adjusted Cov:    P = (I - K * H) * P_p</p>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mt-4">Hungarian Association Dual Metric:</h4>
            <span className="text-xs text-slate-600 leading-relaxed">
              To associate current detections with historical tracked logs, Deep SORT combines:
            </span>
            <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <strong>1. Mahalanobis Distance:</strong> Focuses on motion projection consistency, excluding state correlations that fall beyond statistical thresholds (Chi-squared distribution).
            </div>
            <div className="mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <strong>2. Cosine Distance:</strong> Utilizes deep CNN visual embeddings extracted from the MobileNet descriptor, ensuring tracking IDs survive if there's high visual similarity.
            </div>
          </div>
        )}

        {activeSection === "comparisons" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Core CV Fundamentals</span>
              <h3 className="text-lg font-bold text-slate-900">Object Detection vs. Object Tracking</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Students and beginners often confuse <strong>detection</strong> with <strong>tracking</strong>. However, they address entirely different computational components in computer vision pipelines.
            </p>

            <div className="border border-slate-200 rounded-xl overflow-hidden mt-4">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 font-semibold text-slate-705">
                  <tr>
                    <th className="px-4 py-3 text-left">Property Component</th>
                    <th className="px-4 py-3 text-left">Object Detection (YOLOv8)</th>
                    <th className="px-4 py-3 text-left">Object Tracking (Deep SORT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-800">Operational Target</td>
                    <td className="px-4 py-3">Find boxes, scores, and classes at frame <code><em>t</em></code>.</td>
                    <td className="px-4 py-3">Match bounding boxes in frame <code><em>t</em></code> to historical log paths.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-800">State Memory</td>
                    <td className="px-4 py-3">Memoryless. Operates on each single image independently.</td>
                    <td className="px-4 py-3">Stateful. Remembers last 60 frames of trails and coordinates.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-800">Computational Cost</td>
                    <td className="px-4 py-3">High. Executes complex CNN layer passes.</td>
                    <td className="px-4 py-3">Low. Solves quick motion matrices/association equations.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-800">Occlusion Handling</td>
                    <td className="px-4 py-3">Extremely weak. Loss of view yields complete output failure.</td>
                    <td className="px-4 py-3">Strong. Kalman predictive estimation interpolates the path.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === "applications" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Industrial Implementation Case Studies</span>
              <h3 className="text-lg font-bold text-slate-900">Real-World Case Study Formats</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Deploying real-time YOLOv8 + Deep SORT architectures offers immense commercial value across computer vision domains:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                <span className="text-xs font-bold text-slate-900">1. Smart Urban Traffic & Parking Monitoring</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Identifies vehicle counts, tracks wait-time at traffic signals, flags illegal parking loops, and calculates highway lane average speed calculations.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                <span className="text-xs font-bold text-slate-900">2. Autonomous Vehicle Collision Avoidance</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Fuses data metrics across cameras, estimating motion velocity coordinates of pedestrians, cyclists, and cars to gauge crash threat probabilities.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                <span className="text-xs font-bold text-slate-900">3. Retail Queue Analysis & Foot-traffic Tracking</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Counts shopper queues inside malls, charts heatmaps of high-interest aisles, and provides operational data for check-out queuing lines.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                <span className="text-xs font-bold text-slate-900">4. High-Security Border Perimeter Defense</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Identifies intruders silently crossing restricted environments instantly, using robust coordinate tracks even on low contrast IR thermal camera feeds.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSection === "conclusion" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Academic Summary Outline</span>
              <h3 className="text-lg font-bold text-slate-900">Conclusion & Future Research Trends</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              We completed a robust, highly modular Python multi-target tracker integrating <strong>YOLOv8</strong> deep feature detectors with <strong>Deep SORT</strong> matching matrices. This architecture provides steady identity retention across frames.
            </p>

            <span className="text-xs font-bold text-slate-800 block mt-4">Proposed Future Optimizations:</span>
            <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2">
              <li>
                <strong>Bytetrack/OC-SORT Transition:</strong> Traditional Deep SORT relies heavily on appearance metrics, bringing high computational weights. Standard OC-SORT systems improve execution by using motion clues directly during noisy drops.
              </li>
              <li>
                <strong>ONNX Runtime & TensorRT Exportation:</strong> Compiling yolov8n weights into flat serialized formats enhances inference execution, reducing frame-times to under 4ms on Nvidia edge boards.
              </li>
              <li>
                <strong>Multi-Camera Coordinate Fusion:</strong> Merging video feeds from multiple overlapping camera stations into a centralized coordinate frame map.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
