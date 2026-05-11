import { Suspense } from "react";
import { QuizView } from "@/components/pages/QuizView";

export default function QuizPage() {
  return (
    <Suspense>
      <QuizView />
    </Suspense>
  );
}
