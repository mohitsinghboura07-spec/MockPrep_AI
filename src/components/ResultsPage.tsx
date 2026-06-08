import React, { useState } from "react";
import { motion } from "motion/react";
import { Star, RotateCcw, ThumbsUp, ArrowUpRight, Trophy, GraduationCap, ChevronDown, ChevronUp } from "lucide-react";
import { InterviewResult, InterviewConfig } from "../types";

interface ResultsPageProps {
  results: InterviewResult[];
  config: InterviewConfig;
  onRestart: () => void;
}

export function ResultsPage({ results, config, onRestart }: ResultsPageProps) {
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(0);

  // Calculate Average score across all questions
  const totalScore = results.reduce((acc, current) => acc + (current.score || 0), 0);
  const averageScore = results.length > 0 ? parseFloat((totalScore / results.length).toFixed(1)) : 0;

  // Determine feedback tier and badge colors
  let tierName = "Strong Beginnings";
  let tierDesc = "You've successfully finished your trial interview! Check out our coach guidelines below to sharpen your profile.";
  let badgeAccentClass = "bg-rose-500/15 border-rose-500/30 text-rose-300";
  let progressFillClass = "bg-rose-500";
  
  if (averageScore >= 8.0) {
    tierName = "Distinguished Leader";
    tierDesc = "Outstanding performance! Your responses demonstrate depth, relevant industry paradigms, and elegant situational clarity.";
    badgeAccentClass = "bg-emerald-500/15 border-emerald-500/30 text-emerald-400";
    progressFillClass = "bg-emerald-500";
  } else if (averageScore >= 5.0) {
    tierName = "Competitive Advocate";
    tierDesc = "Solid foundation! Your background is clearly evident, but sharpening technical descriptions and situational outcome metrics will set you apart.";
    badgeAccentClass = "bg-amber-500/15 border-amber-500/30 text-amber-300";
    progressFillClass = "bg-amber-500";
  }

  const getScoreBadgeStyles = (score: number) => {
    if (score >= 8) return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    if (score >= 5) return "bg-amber-500/10 border-amber-500/20 text-amber-300";
    return "bg-rose-500/10 border-rose-500/20 text-rose-300";
  };

  const toggleCard = (index: number) => {
    setActiveCardIndex(activeCardIndex === index ? null : index);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto px-4 py-8 space-y-8"
    >
      {/* Simulation Session Overview Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative background gradients */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/5 blur-3xl rounded-full"></div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative z-10">
          {/* Average Score Progress Gauge */}
          <div className="flex flex-col items-center justify-center text-center p-4 bg-zinc-950/60 border border-zinc-800/85 rounded-2xl">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">
              Overall Score
            </span>
            <div className="relative flex items-center justify-center py-2">
              <span className="font-sans font-extrabold text-5xl text-zinc-100">
                {averageScore}
              </span>
              <span className="text-sm font-mono text-zinc-500 mt-4 ml-1">/10</span>
            </div>
            
            {/* Horizontal progress representation */}
            <div className="w-full h-1.5 bg-zinc-900 border border-zinc-800 rounded-full mt-2 overflow-hidden">
              <motion.div
                className={`h-full bg-indigo-500`}
                initial={{ width: 0 }}
                animate={{ width: `${averageScore * 10}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Coach Tier Assessment */}
          <div className="md:col-span-2 space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold rounded-full border ${badgeAccentClass}`}>
                <Trophy className="h-3 w-3" />
                <span>{tierName}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-medium rounded-full border border-zinc-800 bg-zinc-950/80 text-zinc-400">
                <span>{config.interviewType} Target</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-sans font-bold text-zinc-100 tracking-tight">
              Evaluation Overview
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {tierDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Structured Card Items Breakdown */}
      <div className="space-y-4">
        <div className="flex justify-between items-center mb-1">
          <h3 className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider">
            📊 Question Breakdown ({results.length} total)
          </h3>
          <span className="text-[10px] font-mono text-zinc-500">
            Click any question card to inspect full feedback
          </span>
        </div>

        {results.map((item, index) => {
          const isOpen = activeCardIndex === index;
          const scoreStyles = getScoreBadgeStyles(item.score);

          return (
            <div
              key={index}
              className={`bg-zinc-900 border transition-all duration-200 rounded-2xl overflow-hidden shadow-md ${
                isOpen ? "border-indigo-500/30 bg-zinc-900/90" : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/65"
              }`}
            >
              {/* Card Header toggle trigger */}
              <button
                type="button"
                onClick={() => toggleCard(index)}
                className="w-full text-left p-5 flex items-start gap-4 justify-between"
              >
                <div className="space-y-1.5 flex-1 min-w-0 pr-2">
                  <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-semibold block">
                    Question {index + 1}
                  </span>
                  <p className="font-sans font-bold text-sm sm:text-base text-zinc-100 tracking-tight leading-snug">
                    {item.question}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 text-xs font-mono font-extrabold border rounded-lg ${scoreStyles}`}>
                    {item.score}/10
                  </span>
                  <div className="text-zinc-500 p-1 hover:text-zinc-300">
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>
              </button>

              {/* Card Body content with state animations */}
              {isOpen && (
                <div className="px-5 pb-6 pt-1 border-t border-zinc-850 transition-all space-y-5">
                  {/* Participant answer layout block */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider block">
                      Your Answer
                    </span>
                    <div className="bg-zinc-950 p-4 border-l-2 border-indigo-500/60 rounded-r-xl">
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap italic">
                        "{item.answer || "No answer provided for this question."}"
                      </p>
                    </div>
                  </div>

                  {/* Feedback grid section */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Positive highlights breakdown */}
                    <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <ThumbsUp className="h-4 w-4" />
                        <span className="text-xs font-mono font-semibold uppercase tracking-wider">
                          Positive Feedback
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-zinc-450 leading-relaxed">
                        {item.feedback}
                      </p>
                    </div>

                    {/* Specific Actionable Improvements highlights */}
                    <div className="bg-amber-955/20 border border-amber-900/30 p-4 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 text-amber-400">
                        <GraduationCap className="h-4 w-4" />
                        <span className="text-xs font-mono font-semibold uppercase tracking-wider">
                          Improvement Tip
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-zinc-450 leading-relaxed">
                        {item.improvement}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Restart and Action Controls Block */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4 shrink-0">
        <button
          type="button"
          onClick={onRestart}
          className="w-full sm:w-auto px-6 py-4 bg-indigo-600 hover:bg-indigo-700 transition-colors rounded-xl font-sans font-bold text-white text-sm flex items-center justify-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-900/20"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Restart New Interview Session</span>
        </button>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="w-full sm:w-auto px-6 py-4 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 transition-colors rounded-xl font-sans font-medium text-zinc-300 text-sm flex items-center justify-center"
        >
          Scroll to Top
        </button>
      </div>
    </motion.div>
  );
}
