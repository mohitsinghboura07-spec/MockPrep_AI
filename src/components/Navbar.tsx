import { BrainCircuit } from "lucide-react";

export function Navbar() {
  return (
    <nav className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 animate-pulse">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight text-zinc-100">
                MockPrep <span className="text-indigo-400">AI</span>
              </span>
              <span className="ml-1.5 px-2 py-0.5 text-[10px] font-mono border border-zinc-700/60 rounded bg-zinc-800/80 text-zinc-300 uppercase tracking-widest hidden sm:inline-block">
                AI Interview Prep
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-800 rounded-full border border-zinc-700">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-medium text-zinc-300">AI Evaluation Engine Active</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
