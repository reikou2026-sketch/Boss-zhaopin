import { useState } from "react";
import "./App.css";
import { scoreJob } from "./domain/ruleEngine";
import type { ScoredJob } from "./domain/types";
import { ResultDashboard } from "./features/results/ResultDashboard";
import { TaskBuilder } from "./features/task-builder/TaskBuilder";
import { sampleJobs } from "./sampleData";

type AppState =
  | { view: "task" }
  | { view: "results"; results: ScoredJob[] };

export default function App() {
  const [state, setState] = useState<AppState>({ view: "task" });

  if (state.view === "results") {
    return <ResultDashboard items={state.results} />;
  }

  return (
    <main className="app">
      <TaskBuilder
        onStart={({ rules }) => {
          setState({
            view: "results",
            results: sampleJobs.map((job) =>
              scoreJob(job, rules, new Date("2026-06-22T12:00:00.000Z")),
            ),
          });
        }}
      />
    </main>
  );
}
