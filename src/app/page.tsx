"use client";

import { useState, useEffect } from "react";
import { addReport, getReports } from "./actions";

// Types
type IssueType = "water" | "electric" | "garbage";
interface Report {
  id: string;
  type: IssueType;
  timestamp: number;
  community: string;
}

// Icons
const WaterIcon = ({ className = "w-full h-full" }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M12,2.5c0,0-7.5,7.5-7.5,12.5A7.5,7.5,0,0,0,12,22.5,7.5,7.5,0,0,0,19.5,15C19.5,10,12,2.5,12,2.5Z"/></svg>;
const ElectricIcon = ({ className = "w-full h-full" }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>;
const GarbageIcon = ({ className = "w-full h-full" }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M9 3v1H4v2h1v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6h1V4h-5V3H9m0 5h2v9H9V8m4 0h2v9h-2V8z"/></svg>;

const ICONS: Record<IssueType, React.FC<{className?: string}>> = { water: WaterIcon, electric: ElectricIcon, garbage: GarbageIcon };
const LABELS: Record<IssueType, string> = { water: 'Water', electric: 'Light', garbage: 'Waste' };

export default function VayuKiosk() {
  const [mounted, setMounted] = useState(false);
  const [community, setCommunity] = useState<string>("");
  const [reports, setReports] = useState<Report[]>([]);
  
  // Feedback
  const [flashColor, setFlashColor] = useState<string | null>(null);

  useEffect(() => {
    const savedCommunity = localStorage.getItem("vayu_community");
    if (savedCommunity) {
      setCommunity(savedCommunity);
      getReports(savedCommunity).then(data => {
        setReports(data as Report[]);
        setMounted(true);
      });
    } else {
      setMounted(true);
    }
  }, []);

  if (!mounted) return null;

  // Logic
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  let todayCount = 0;
  let yesterdayCount = 0;
  const typeCounts = { water: 0, electric: 0, garbage: 0 };

  reports.forEach(r => {
    const d = new Date(r.timestamp);
    if (d >= todayStart) {
      todayCount++;
      typeCounts[r.type]++;
    } else if (d >= yesterdayStart && d < todayStart) {
      yesterdayCount++;
    }
  });

  let topIssue: IssueType | null = null;
  let max = 0;
  for (const [t, count] of Object.entries(typeCounts)) {
    if (count > max) { max = count; topIssue = t as IssueType; }
  }

  let trend = "SAME";
  let statusColor = "bg-amber-500";
  let statusText = "SAME AS YESTERDAY";
  
  if (todayCount < yesterdayCount) {
    statusColor = "bg-emerald-500";
    trend = "IMPROVING";
    statusText = "IMPROVING";
  } else if (todayCount > yesterdayCount) {
    statusColor = "bg-rose-500";
    trend = "GETTING WORSE";
    statusText = "MORE WASTE TODAY";
  }

  const generateLocalNudge = () => {
    if (!topIssue) return "All clear right now. Keep an eye out and report any issues you see today.";

    const isWorse = trend === "GETTING WORSE";

    switch (topIssue) {
      case "water":
        return isWorse 
          ? "Water waste is up. If you see a dripping shared pipe today, put a bucket under it."
          : "Water waste is down! Check your block's tap today to ensure it's fully closed.";
      case "electric":
        return isWorse 
          ? "Power waste increased. Unplug unused communal chargers or wires today."
          : "Power waste is down! Remember to switch off the shared light at sunrise today.";
      case "garbage":
        return isWorse 
          ? "Overflowing waste reported. Please crush your boxes before throwing them away today."
          : "Less waste spotted yesterday. Keep the central bin area clear today.";
      default:
        return "Help keep the community clean today.";
    }
  };

  const currentNudge = generateLocalNudge();

  const reportIssue = async (type: IssueType) => {
    // Visual feedback instantly
    const colors = { water: 'bg-blue-500', electric: 'bg-yellow-500', garbage: 'bg-gray-500' };
    setFlashColor(colors[type]);
    setTimeout(() => setFlashColor(null), 1000);

    // Optimistically update UI
    const report: Report = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      timestamp: Date.now(),
      community
    };
    setReports(prev => [...prev, report]);

    // Save to local SQLite database using Server Action
    await addReport(type, community);
  };

  const handleStart = async () => {
    const val = (document.getElementById('communityInput') as HTMLInputElement).value.trim();
    if (val) {
      setCommunity(val);
      localStorage.setItem("vayu_community", val);
      const data = await getReports(val);
      setReports(data as Report[]);
    }
  };

  if (!community) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-black text-white text-center">
        <h1 className="text-4xl font-bold mb-4">VAYU</h1>
        <p className="mb-8 text-gray-400">Community shared board</p>
        <input 
          type="text" 
          id="communityInput"
          placeholder="Enter Community Name" 
          className="w-full max-w-sm p-4 bg-gray-900 border border-gray-700 rounded-xl text-center text-xl outline-none focus:border-white mb-4"
        />
        <button 
          onClick={handleStart}
          className="w-full max-w-sm p-4 bg-white text-black font-bold rounded-xl text-xl"
        >
          START
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-black text-white w-full max-w-md mx-auto relative overflow-hidden font-sans shadow-2xl">
      
      {/* Flash overlay for immediate feedback */}
      {flashColor && (
        <div className={`absolute inset-0 z-50 flex items-center justify-center ${flashColor} animate-in fade-in duration-75`}>
          <h2 className="text-5xl font-black text-white tracking-widest uppercase shadow-black drop-shadow-lg">LOGGED</h2>
        </div>
      )}

      {/* HEADER / STATUS - The Output Loop */}
      <div className={`${statusColor} flex-1 flex flex-col items-center justify-center p-8 text-center transition-colors duration-500`}>
        <div className="text-white/80 uppercase tracking-widest text-sm font-bold mb-2">{community}</div>
        <div className="text-[120px] leading-none font-black mb-2">{todayCount}</div>
        <div className="text-2xl font-black uppercase tracking-widest">{statusText}</div>
        <div className="text-white/90 font-semibold text-sm mt-4 tracking-wider">YESTERDAY: {yesterdayCount}</div>
      </div>

      {/* NUDGE - Actionable specific behavior change */}
      <div className="bg-gray-900 p-6 min-h-[140px] flex items-center justify-center border-y border-gray-800">
        <div className="text-xl text-center font-medium leading-relaxed">"{currentNudge}"</div>
      </div>

      {/* ACTION AREA - The Input Loop */}
      <div className="p-4 grid grid-cols-3 gap-4 bg-black h-[200px]">
        {(['water', 'electric', 'garbage'] as IssueType[]).map(type => {
          const Icon = ICONS[type];
          return (
            <button
              key={type}
              onClick={() => reportIssue(type)}
              className="w-full h-full bg-gray-900 rounded-2xl flex flex-col items-center justify-center p-4 active:scale-95 transition-transform"
            >
              <div className={`w-14 h-14 mb-3 ${type === 'water' ? 'text-blue-500' : type === 'electric' ? 'text-yellow-500' : 'text-gray-400'}`}>
                <Icon />
              </div>
              <div className="font-bold text-sm uppercase tracking-widest text-gray-300">{LABELS[type]}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
