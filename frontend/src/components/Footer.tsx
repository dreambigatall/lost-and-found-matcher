import { ShieldCheck, Cpu, Code2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Lost & Found Matcher</span>
            <span>•</span>
            <span>Assessment MVP Solution</span>
          </div>

          <div className="flex items-center space-x-6 text-slate-500">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-500" />
              100-Point Weighted Scoring Engine
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Transparent & Explainable
            </span>
            <span className="flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-slate-500" />
              Node.js + Express + Next.js + SQLite
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
