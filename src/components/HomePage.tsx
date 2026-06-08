import React, { useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import { Briefcase, ArrowRight, Loader2, Sparkles, BookOpen, UserCheck, ShieldAlert } from "lucide-react";
import { InterviewConfig, InterviewType } from "../types";

interface HomePageProps {
  onQuestionsGenerated: (questions: string[], config: InterviewConfig) => void;
}

const PRESETS = [
  {
    title: "React Frontend Engineer",
    desc: "Frontend Engineer with 3+ years of React experience. Proficient in modern state management, Tailwind CSS, bundler optimizations, and web performance metrics.",
    type: "Technical" as InterviewType,
  },
  {
    title: "HR Specialist",
    desc: "Collaborative HR role focus on streamlining company communication, executing onboarding workflows, conflict resolution, and organizing virtual company-wide activities.",
    type: "HR" as InterviewType,
  },
  {
    title: "Engineering Manager",
    desc: "Leadership role directing a team of 8 senior full-stack developers. Responsible for delivery roadmaps, architectural alignments, agile practices, and mentoring career growth.",
    type: "Managerial" as InterviewType,
  }
];

export function HomePage({ onQuestionsGenerated }: HomePageProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [interviewType, setInterviewType] = useState<InterviewType>("Technical");
  const [count, setCount] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const tips = [
    "Analyzing critical skills in the job draft...",
    "Drafting behavioral questions to evaluate culture fit...",
    "Configuring customized situational evaluation checkpoints...",
    "Securing precise AI validation instances..."
  ];

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setJobDescription(preset.desc);
    setInterviewType(preset.type);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) {
      setError("Please describe the target job description first.");
      return;
    }
    
    setLoading(true);
    setError(null);

    // Rotate tips during loading
    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % tips.length);
    }, 2800);

    try {
      const response = await axios.post("/api/generate-questions", {
        jobDescription: jobDescription.trim(),
        interviewType,
        count,
      });

      clearInterval(interval);
      
      if (response.data && response.data.questions && Array.isArray(response.data.questions)) {
        onQuestionsGenerated(response.data.questions, {
          jobDescription: jobDescription.trim(),
          interviewType,
          count,
        });
      } else {
        throw new Error("Invalid response format received from the server.");
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setError(
        err.response?.data?.error || 
        err.message || 
        "Something went wrong generating interview questions. Please test again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto px-4 py-8"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-mono font-medium rounded-full bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 mb-4">
          <Sparkles className="h-3 w-3 animate-pulse" />
          <span>No Account Needed • Setup Instantly</span>
        </div>
        <h1 className="font-sans font-extrabold text-4xl sm:text-5xl text-zinc-100 tracking-tight leading-none mb-3">
          Land Your Dream Job with{" "}
          <span className="text-indigo-400">
            AI Preparation
          </span>
        </h1>
        <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto">
          Generate professional, customized behavioral and technical interview questions matching any job description. Build your confidence under realistic scenarios.
        </p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Abstract background glowing shapes */}
        <div className="absolute top-0 right-0 -transtalate-y-1/2 w-48 h-48 bg-indigo-600/5 blur-3xl pointer-events-none rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/5 blur-3xl pointer-events-none rounded-full"></div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 border border-rose-500/20 bg-rose-500/5 rounded-xl flex gap-3 text-rose-300 text-sm"
          >
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Generation Error</p>
              <p className="text-xs text-rose-400/80 mt-0.5">{error}</p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {/* Preset Buttons */}
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2.5">
              💡 Instantly test a job scenario
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRESETS.map((preset, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="text-left p-3.5 bg-zinc-950/60 border border-zinc-800 hover:border-indigo-500/40 hover:bg-zinc-950 transition-all rounded-xl text-xs duration-200"
                >
                  <p className="font-sans font-semibold text-zinc-100 mb-0.5">{preset.title}</p>
                  <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">{preset.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-800/80 my-4"></div>

          {/* Job Description TextArea */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="job-description" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">
                📄 Target Job Description
              </label>
              <span className="text-[10px] font-mono text-zinc-500">
                {jobDescription.length} characters
              </span>
            </div>
            <textarea
              id="job-description"
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description or paste candidate requirements here (or click one of our interactive preset templates above to autofill)..."
              className="w-full text-sm bg-zinc-950/80 border border-zinc-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-xl p-4 text-zinc-200 placeholder-zinc-650 transition-colors resize-y min-h-[120px]"
            />
          </div>

          {/* Settings Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Interview Type Selection */}
            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                🎯 Interview Mode Focus
              </label>
              <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
                {(["Technical", "HR", "Managerial"] as InterviewType[]).map((typeName) => (
                  <button
                    key={typeName}
                    type="button"
                    onClick={() => setInterviewType(typeName)}
                    className={`py-2 text-[11px] font-mono font-medium rounded transition-all duration-200 ${
                      interviewType === typeName
                        ? "bg-indigo-600 text-zinc-100 shadow-md shadow-indigo-900/20"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {typeName}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Count Selection */}
            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                🔢 Number of Questions
              </label>
              <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
                {([5, 7, 10] as number[]).map((countNum) => (
                  <button
                    key={countNum}
                    type="button"
                    onClick={() => setCount(countNum)}
                    className={`py-2 text-[11px] font-mono font-medium rounded transition-all duration-200 ${
                      count === countNum
                        ? "bg-indigo-600 text-zinc-100 shadow-md shadow-indigo-900/20"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {countNum} Qs
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Trigger Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full relative py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/50 disabled:cursor-not-allowed transition-all rounded-xl font-sans font-bold text-zinc-100 text-sm flex items-center justify-center gap-2 border border-indigo-500/30 group shadow-lg shadow-indigo-900/20"
          >
            {loading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-100" />
                  <span>Staging Interview Chamber...</span>
                </div>
                <p className="text-[10px] font-mono text-indigo-300 font-normal tracking-wide animate-pulse">
                  {tips[currentTipIndex]}
                </p>
              </div>
            ) : (
              <>
                <span>Begin Simulation Session</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Trust & feature cards block */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        <div className="p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-xl space-y-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="font-sans font-bold text-xs text-zinc-100">Realistic Context</p>
          <p className="text-[11px] text-zinc-500 leading-normal">Questions match your target job description, ensuring tailored industry practice.</p>
        </div>

        <div className="p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-xl space-y-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="font-sans font-bold text-xs text-zinc-100">Gemini Scoring Engine</p>
          <p className="text-[11px] text-zinc-500 leading-normal">Our backend utilizes Gemini to generate actionable improvements, grading from 0 to 10.</p>
        </div>

        <div className="p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-xl space-y-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <UserCheck className="h-4 w-4" />
          </div>
          <p className="font-sans font-bold text-xs text-zinc-100">No Onboard Hassle</p>
          <p className="text-[11px] text-zinc-500 leading-normal">Practice completely free of sign-ups; entire interview stays inside your session.</p>
        </div>
      </div>
    </motion.div>
  );
}
