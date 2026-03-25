import { useState } from "react";
import { ParentPlan } from "./components/parent-plan";
import { samplePlanData } from "./sample-data";
import type { ParentPlanData } from "./ai";

export default function App() {
  const [planData, setPlanData] = useState<ParentPlanData>(samplePlanData);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <ParentPlan data={planData} onChange={setPlanData} />
      </div>
    </div>
  );
}
