import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, ChevronLeft, CheckCircle, ShieldAlert, Sparkles, MessageSquare, Loader2 } from "lucide-react";
import { InterviewConfig } from "../types";

interface InterviewPageProps {
  questions: string[];
  config: InterviewConfig;
  onSubmitAnswers: (answers: string[]) => void;
  isLoadingEvaluation: boolean;
}

export function InterviewPage({
  questions,
  config,
  onSubmitAnswers,
  isLoadingEvaluation,
}: InterviewPageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(new Array(questions.length).fill(""));
  const [warning, setWarning] = useState<string | null>(null);
  const [submittingTipsIndex, setSubmittingTipsIndex] = useState(0);

  const evaluationTips = [
    "Drafting expert evaluation notes...",
    "Assessing key performance attributes...",
    "Computing weighted quality scores...",
    "Compiling critical communication improvement tips..."
  ];

  useEffect(() => {
    if (!isLoadingEvaluation) return;
    const interval = setInterval(() => {
      setSubmittingTipsIndex((prev) => (prev + 1) % evaluationTips.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isLoadingEvaluation, evaluationTips.length]);

  const currentAnswer = answers[currentIndex] || "";

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    const newAnswers = [...answers];
    newAnswers[currentIndex] = text;
    setAnswers(newAnswers);
    if (text.trim().length >= 10 && warning) {
      setWarning(null);
    }
  };

  const handleNext = () => {
    if (!currentAnswer.trim()) {
      setWarning("Your answer is blank. To get meaningful AI feedback and scores, please write a response first.");
      return;
    }
    if (currentAnswer.trim().length < 10) {
      setWarning("Your response is brief. Try adding a little more detail or a situational example to receive high quality evaluation tips.");
      return;
    }

    setWarning(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setWarning(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSkipQuestion = () => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = "No response provided for this question.";
    setAnswers(newAnswers);
    setWarning(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleSubmitAll = () => {
    if (!currentAnswer.trim()) {
      setWarning("Your current answer is blank. Please write something or click 'Skip Question' to submit.");
      return;
    }
    
    onSubmitAnswers(answers);
  };

  const progressPercentage = Math.round(((currentIndex + 1) / questions.length) * 100);

  if (isLoadingEvaluation) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-full"></div>
          <div className="flex justify-center mb-6">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-650/10 border border-indigo-500/20 text-indigo-400">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>
          <h2 className="text-2xl font-sans font-extrabold text-zinc-100 mb-2">Analyzing Responses</h2>
          <p className="text-zinc-400 text-sm max-w-sm mx-auto mb-6">
            Our Gemini-powered evaluation coach is reviewing your interview performance parameters.
          </p>
          <div className="p-4 bg-zinc-950/60 border border-zinc-800 rounded-xl max-w-sm mx-auto">
            <p className="text-xs font-mono text-indigo-300 font-semibold uppercase tracking-wider mb-1 animate-pulse">
              Current Coach Task:
            </p>
            <p className="text-xs text-zinc-400 text-medium">
              {evaluationTips[submittingTipsIndex]}
            </p>
          </div>
          <div className="mt-8">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              Reviewing {questions.length} questions total
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Upper header section with target role description */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-3 mb-6 flex justify-between items-center text-xs text-zinc-400 font-mono">
        <div className="flex items-center gap-2 truncate">
          <span className="px-2 py-0.5 rounded bg-zinc-800/60 text-zinc-300 border border-zinc-700/45 font-semibold">
            {config.interviewType}
          </span>
          <span className="text-zinc-500">•</span>
          <span className="text-zinc-300 font-medium truncate max-w-[200px] sm:max-w-md">
            Role: {config.jobDescription}
          </span>
        </div>
        <div className="shrink-0 pl-2 font-mono text-zinc-400">
          Question {currentIndex + 1} of {questions.length}
        </div>
      </div>

      {/* Progress status bar */}
      <div className="h-1.5 w-full bg-zinc-950 rounded-full mb-8 overflow-hidden border border-zinc-900">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Main active question chamber */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
        <div className="absolute top-0 right-0 mt-4 mr-4 text-indigo-400/20">
          <MessageSquare className="h-8 w-8" />
        </div>

        <div className="space-y-6">
          <div>
            <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest block mb-2">
              Question {currentIndex + 1}
            </span>
            <h2 className="text-zinc-100 text-lg sm:text-2xl font-sans font-bold tracking-tight leading-snug">
              {questions[currentIndex]}
            </h2>
          </div>

          <div className="border-t border-zinc-800 my-4"></div>

          {/* Validation Warning Notifications */}
          <AnimatePresence mode="wait">
            {warning && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 border border-rose-500/10 bg-rose-500/5 rounded-xl text-rose-300 text-xs flex gap-3 leading-relaxed"
              >
                <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <p className="font-semibold text-rose-400">Response Guard Warning</p>
                  <p className="text-zinc-400/90 mt-0.5">{warning}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Answer input field */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label htmlFor="user-answer" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">
                ✍️ Write your answer
              </label>
              <span className="text-[10px] font-mono text-zinc-500">
                {currentAnswer.length} characters
              </span>
            </div>
            <textarea
              id="user-answer"
              rows={8}
              value={currentAnswer}
              onChange={handleTextChange}
              placeholder="Structure your answer clearly. Consider using the STAR method if applicable:
- Situation (the context)
- Task (the challenge)
- Action (your specific solution)
- Result (the success metrics/learnings)..."
              className="w-full text-sm bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-xl p-4 text-zinc-200 placeholder-zinc-650 transition-colors resize-y min-h-[160px]"
            />
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <div className="flex w-full sm:w-auto items-center gap-3">
              <button
                type="button"
                onClick={handleSkipQuestion}
                className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-300 text-xs text-center border border-transparent hover:bg-zinc-950 transition-colors"
              >
                Skip Question
              </button>

              {currentIndex === questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleSubmitAll}
                  className="w-1/2 sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-sans font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-950/40 border border-indigo-500/20"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Submit Interview</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-1/2 sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Next Question</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
