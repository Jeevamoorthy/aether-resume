export const chapters = [
  "The Entry",
  "The Mind",
  "The Machine",
  "The Laboratory",
  "The Thinking Process",
  "The Archive",
  "The Connection",
];
export const projects = [
  [
    "Paper Voyage",
    "The journey starts with a folded paper boat. I used the changing height and slope of the ocean surface to make the hull rise, pitch and roll with the waves.",
    "Three.js · Vite",
    "Game",
    "Launch|Swell|Wake",
    "paper-voyage",
  ],
  [
    "Traffic Analysis",
    "How do you count a vehicle only once? Track its identity across frames, count line crossings and map where traffic slows down.",
    "Video analytics · Tracking",
    "Vision",
    "Detect|Track|Count",
    "TRAFFIC-ANALYSIS",
  ],
  [
    "Path Navigator",
    "A warehouse robot needs to know more than which way the line bends. A sliding window follows the path ahead while a graph records how junctions connect.",
    "Path prediction · Graphs",
    "Robotics",
    "Locate|Predict|Navigate",
    "Autonomous-Industrial-Path-Navigator-State-Aware-",
  ],
  [
    "GraphAudit",
    "Does an explanation help a reviewer spot fraud, or make a wrong prediction more convincing? GraphAudit explores that question through transaction networks.",
    "React · Cytoscape.js",
    "Study",
    "Alert|Trace|Review",
    "graphaudit",
  ],
  [
    "Qwen4 Forge",
    "A local coding agent runs inside a single executable. It compacts context as a task grows and controls when the model can use tools.",
    "Rust · llama.cpp · CUDA",
    "Local AI",
    "Route|Plan|Tool|Recall|Verify",
    "qwen4-local-agent",
  ],
];
export const library = [
  ["VisionCraft", "VisionCraft"],
  ["Memory Optimizer", "memory_optimizer"],
  ["Line Tracker", "line-tracker"],
  ["TRELLIS 3D Studio", "trellis-3d-studio"],
  ["MuleNet", "Fraud_detection"],
  ["Edge Detection", "live-_measurements"],
  ["Forge Harness", "qwen4-forge-harness"],
];
export const notes = [
  [
    "Context has a cost",
    "Benchmark note",
    "My AI/ML résumé reports 59.58–61.47 tokens/s on 8 GB VRAM and support for 64K context in Qwen4 Forge. The test prompt length is unspecified. To reproduce the run, record the model, quantization, prompt length and generation settings separately.",
  ],
  [
    "Five cameras, one GPU",
    "Architecture study",
    "CCTV × 5 → DeepStream batch → PeopleNet + VehicleCamNet → stream-specific events. At Sankara Eye Hospital I batched frames across feeds. A larger batch can improve throughput while adding wait time for a slow stream.",
  ],
  [
    "Where a cycle ends",
    "Prototype study",
    "Pose → machine zone → return → count. A useful test for VisionCraft is a worker who pauses halfway. A frame-level detector can see the worker throughout. Only the sequence tells us whether the cycle finished.",
  ],
  [
    "A memory ablation",
    "Research plan",
    "Run the same coding task twice. Reset the recurrent state between steps in one run. Keep the prompt and generation budget fixed, then compare passing tests and repeated mistakes. This experiment has no reported results.",
  ],
  [
    "A local workspace",
    "Development milestone",
    "Qwen4 Forge brings model inference, tool control and context compaction into a single executable. The local agent and the desktop workspace share a repository.",
  ],
];
export const mind = [
  [
    "Recurrence",
    "Signals circulate through linked nodes. Drag to orbit the graph. Orange marks the current pulse.",
  ],
  [
    "Layers",
    "The same nodes regroup into seven columns. Follow the connections between layers and back to earlier states.",
  ],
  [
    "Rewiring",
    "Connections shift over time. Changing a single destination changes which nodes a signal can reach.",
  ],
];
export const hardware = [
  [
    "Host CPU",
    "The CPU prepares tokens and schedules kernels. Moving data to the GPU adds latency.",
  ],
  [
    "Device memory",
    "Weights, working buffers and the key–value cache compete for VRAM. Longer prompts grow the cache.",
  ],
  [
    "GPU cores",
    "A kernel splits matrix operations across groups of threads. Reusing nearby data reduces reads from device memory.",
  ],
  [
    "Quantization",
    "Four-bit weights need about half the raw storage of eight-bit weights. Scales and other metadata add overhead.",
  ],
  [
    "Local inference",
    "Prompt processing fills the cache. Decoding then generates one token at a time, repeatedly reading model weights.",
  ],
  [
    "Thermal limits",
    "Sustained workloads produce heat. Compare steady-state throughput with the first few seconds of a run.",
  ],
];
export const thoughts = [
  [
    "Look beneath the API.",
    "When a model slows down, I trace one token through the system. Where are its weights stored? What moves between CPU and GPU? Which step waits?",
  ],
  [
    "Build the smallest test.",
    "I start with a constraint. For a local agent, that might be the memory on one graphics card. I change one variable and keep the input fixed.",
  ],
  [
    "Check the result.",
    "A faster detector can still miss a work cycle. I replay the same sequence, inspect the mistakes and use them to design the next test.",
  ],
];

