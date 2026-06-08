import { useState } from "react";
import axios from "axios";
import { Navbar } from "./components/Navbar";
import { HomePage } from "./components/HomePage";
import { InterviewPage } from "./components/InterviewPage";
import { ResultsPage } from "./components/ResultsPage";
import { PageView, InterviewConfig, InterviewResult } from "./types";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function App() {
  const [page, setPage] = useState<PageView>("home");
  const [questions, setQuestions] = useState<string[]>([]);
  const [config, setConfig] = useState<InterviewConfig | null>(null);
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);

  // Transition: HomePage -> InterviewPage
  const handleQuestionsGenerated = (generatedQuestions: string[], interviewConfig: InterviewConfig) => {
    setQuestions(generatedQuestions);
    setConfig(interviewConfig);
    setPage("interview");
    setAppError(null);
  };

  // Submission endpoint payload evaluation trigger
  const handleSubmitAnswers = async (userAnswers: string[]) => {
    if (!questions || questions.length === 0) {
      setAppError("Active questions array was empty/cleared. Please restart.");
      return;
    }

    setLoadingEvaluation(true);
    setAppError(null);

    try {
      const response = await axios.post("/api/evaluate-answers", {
        questions,
        answers: userAnswers,
      });

      if (response.data && response.data.results && Array.isArray(response.data.results)) {
        setResults(response.data.results);
        setPage("results");
      } else {
        throw new Error("Evaluation results did not return correct response schema format.");
      }
    } catch (error: any) {
      console.error("Critical error during evaluation submit:", error);
      setAppError(
        error.response?.data?.error || 
        error.message || 
        "Failed to submit evaluation payload. Please check connection parameters and try again."
      );
    } finally {
      setLoadingEvaluation(false);
    }
  };

  // Clean reset of all state parameters
  const handleRestart = () => {
    setPage("home");
    setQuestions([]);
    setConfig(null);
    setResults([]);
    setAppError(null);
    setLoadingEvaluation(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Platform Navigation */}
      <Navbar />

      {/* Primary Container Viewports */}
      <main className="container mx-auto py-10">
        {/* Render a global contextual error banner if evaluation API faults */}
        {appError && page !== "home" && (
          <div className="max-w-2xl mx-auto px-4 mb-6">
            <div className="p-4 border border-rose-500/20 bg-rose-500/5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-rose-300">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs sm:text-sm">Session Evaluation Fault</p>
                  <p className="text-[11px] text-rose-400/85 mt-0.5">{appError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 self-end sm:self-auto"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Restart Session</span>
              </button>
            </div>
          </div>
        )}

        {page === "home" && (
          <HomePage onQuestionsGenerated={handleQuestionsGenerated} />
        )}

        {page === "interview" && config && (
          <InterviewPage
            questions={questions}
            config={config}
            onSubmitAnswers={handleSubmitAnswers}
            isLoadingEvaluation={loadingEvaluation}
          />
        )}

        {page === "results" && config && (
          <ResultsPage
            results={results}
            config={config}
            onRestart={handleRestart}
          />
        )}
      </main>

      {/* Footer Details */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 text-center space-y-2">
          <p className="text-xs font-mono text-zinc-500 tracking-wider">
            MockPrep AI • Secure Container Dev Environment
          </p>
          <p className="text-[10px] text-zinc-600 leading-normal max-w-md mx-auto">
            Powered by high-performance Gemini LLMs. Your text responses are processed server-side in live secure session pipelines.
          </p>
        </div>
      </footer>
    </div>
  );
}
