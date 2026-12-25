import { projects } from "./content";
const captions = [
  [
    "Follow the bow into the swell.",
    "Watch the hull roll across a wave.",
    "Trace the wake behind the stern.",
  ],
  [
    "Find vehicles in the frame.",
    "Follow the same vehicle across frames.",
    "Count crossings at the orange line.",
  ],
  [
    "Find the line ahead of the robot.",
    "Trace the route through the aisle.",
    "Use the next junction to update position.",
  ],
  [
    "Start with a flagged transaction.",
    "Follow the links behind the alert.",
    "Decide whether the explanation is persuasive.",
  ],
  [
    "Classify the request.",
    "Choose a file and a test command.",
    "Run the approved tool.",
    "Retrieve the previous failure.",
    "Check the result against the expected output.",
  ],
];
export function Lab({
  id,
  n,
  next,
}: {
  id: number;
  n: number;
  next: () => void;
}) {
  const stages = projects[id][4].split("|"),
    a = n % stages.length;
  return (
    <button className="lab" onClick={next} aria-label="Advance simulation">
      <small>FIG. 04.{5 - id}　 /　 SIMULATION</small>
      <div style={{ flex: 1 }} />
      <span>{captions[id][a]}</span>
      <small key={id + "-" + n} className="shot">
        0{a + 1}　{stages[a]}　 →　 NEXT STEP
      </small>
    </button>
  );
}
