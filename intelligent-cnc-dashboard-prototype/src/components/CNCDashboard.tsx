"use client";

import { useState, useEffect, useCallback } from "react";

interface Material {
  id: number;
  name: string;
  rpm: number;
  feedRate: number;
  tool: string;
  coolantType: string;
  materialConstant: number;
  colorCode: string;
  description: string;
}

interface MaterialDetail extends Material {
  gcode: string;
}

interface HistoryEntry {
  id: number;
  materialName: string;
  rpm: number;
  feedRate: number;
  temperature: number;
  coolantStatus: string;
  createdAt: string;
}

function getTemperatureColor(temp: number): { bg: string; text: string; label: string; hex: string } {
  if (temp < 40) return { bg: "bg-green-500", text: "text-green-500", label: "SAFE — Cool", hex: "#22c55e" };
  if (temp < 60) return { bg: "bg-yellow-500", text: "text-yellow-500", label: "CAUTION — Warm", hex: "#eab308" };
  if (temp < 80) return { bg: "bg-orange-500", text: "text-orange-500", label: "WARNING — Hot", hex: "#f97316" };
  return { bg: "bg-red-500", text: "text-red-500", label: "CRITICAL — Overheating!", hex: "#ef4444" };
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function CNCDashboard() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialDetail | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [temperature, setTemperature] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Load materials and history on mount
  useEffect(() => {
    async function init() {
      try {
        // Seed materials first
        const seedRes = await fetch("/api/seed");
        const seedData = await seedRes.json();

        // Load materials
        const matRes = await fetch("/api/materials");
        const matData = await matRes.json();
        setMaterials(matData);

        // Load history
        const histRes = await fetch("/api/history");
        const histData = await histRes.json();
        setHistory(histData);

        setInitialized(true);
      } catch (err) {
        console.error("Init error:", err);
      }
    }
    init();
  }, []);

  // Calculate temperature whenever selected material changes
  useEffect(() => {
    if (selectedMaterial) {
      const temp = (selectedMaterial.rpm * selectedMaterial.feedRate * selectedMaterial.materialConstant) / 100;
      setTemperature(Math.round(temp * 10) / 10);
    } else {
      setTemperature(0);
    }
  }, [selectedMaterial]);

  const handleMaterialSelect = useCallback(async (materialName: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/materials/${materialName}`);
      const data = await res.json();
      setSelectedMaterial(data);

      // Save to history
      const temp = (data.rpm * data.feedRate * data.materialConstant) / 100;
      const roundedTemp = Math.round(temp * 10) / 10;
      const coolantColor = getTemperatureColor(roundedTemp);

      const histRes = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialName: data.name,
          rpm: data.rpm,
          feedRate: data.feedRate,
          temperature: roundedTemp,
          coolantStatus: coolantColor.label,
        }),
      });
      const histEntry = await histRes.json();
      setHistory((prev) => [histEntry, ...prev]);
    } catch (err) {
      console.error("Material select error:", err);
    }
    setLoading(false);
  }, []);

  const coolantInfo = getTemperatureColor(temperature);

  const materialIcons: Record<string, string> = {
    Aluminium: "⚡",
    MildSteel: "🏗️",
    EN24: "🔧",
    SS304: "🛡️",
    CastIron: "⚙️",
    Brass: "✨",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-xl font-bold shadow-lg shadow-cyan-500/20">
              ⚙
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                One-Touch CNC System
              </h1>
              <p className="text-xs text-slate-400">Intelligent Machining Parameter Selector</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {initialized && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
                System Online — {materials.length} Materials Loaded
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content: 3-Column Layout */}
      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Column 1: Material Selection */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 shadow-xl">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-400 mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                Material Selection
              </h2>
              <div className="space-y-3">
                {materials.map((mat) => (
                  <button
                    key={mat.id}
                    onClick={() => handleMaterialSelect(mat.name)}
                    disabled={loading}
                    className={`w-full text-left rounded-xl p-4 transition-all duration-200 border
                      ${selectedMaterial?.name === mat.name
                        ? "bg-cyan-500/20 border-cyan-400/60 shadow-lg shadow-cyan-500/10 scale-[1.02]"
                        : "bg-slate-800/40 border-slate-600/30 hover:bg-slate-700/60 hover:border-slate-500/50 hover:scale-[1.01]"
                      }
                      ${loading ? "opacity-50 cursor-wait" : "cursor-pointer"}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{materialIcons[mat.name] || "🔧"}</span>
                      <div>
                        <div className="font-semibold text-sm text-white">{mat.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{mat.description}</div>
                      </div>
                    </div>
                    {selectedMaterial?.name === mat.name && (
                      <div className="mt-2 text-xs text-cyan-400 font-medium">● Active Profile</div>
                    )}
                  </button>
                ))}
              </div>
              {materials.length === 0 && !initialized && (
                <div className="text-center py-8 text-slate-500">
                  <div className="animate-spin h-8 w-8 mx-auto mb-3 border-2 border-slate-600 border-t-cyan-400 rounded-full"></div>
                  Loading materials...
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Dashboard */}
          <div className="lg:col-span-5">
            {!selectedMaterial ? (
              <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-8 shadow-xl text-center min-h-[400px] flex flex-col items-center justify-center">
                <div className="h-16 w-16 rounded-full bg-slate-700/50 flex items-center justify-center text-3xl mb-4">⚙️</div>
                <h3 className="text-lg font-semibold text-slate-300 mb-2">Select a Material</h3>
                <p className="text-sm text-slate-500 max-w-sm">
                  Click any material from the left panel to auto-load machining parameters, calculate temperature, and generate G-code.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Material Header */}
                <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 shadow-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{materialIcons[selectedMaterial.name] || "🔧"}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white">{selectedMaterial.name}</h3>
                      <p className="text-xs text-slate-400">{selectedMaterial.description}</p>
                    </div>
                    {loading && (
                      <div className="ml-auto animate-spin h-5 w-5 border-2 border-slate-600 border-t-cyan-400 rounded-full"></div>
                    )}
                  </div>

                  {/* Parameter Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-900/80 border border-slate-600/30 p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">RPM</div>
                      <div className="text-2xl font-bold text-cyan-400 tabular-nums">{selectedMaterial.rpm}</div>
                      <div className="text-xs text-slate-500 mt-1">Spindle Speed</div>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-600/30 p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Feed Rate</div>
                      <div className="text-2xl font-bold text-emerald-400 tabular-nums">{selectedMaterial.feedRate}</div>
                      <div className="text-xs text-slate-500 mt-1">mm/min</div>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-600/30 p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Tool</div>
                      <div className="text-sm font-bold text-amber-400">{selectedMaterial.tool}</div>
                      <div className="text-xs text-slate-500 mt-1">Recommended Insert</div>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-600/30 p-3">
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Coolant</div>
                      <div className="text-sm font-bold text-blue-400">{selectedMaterial.coolantType}</div>
                      <div className="text-xs text-slate-500 mt-1">Fluid System</div>
                    </div>
                  </div>
                </div>

                {/* Temperature & Coolant Indicator */}
                <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 shadow-xl">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">
                    Thermal Analysis
                  </h4>
                  <div className="flex items-center gap-5">
                    {/* Temperature Display */}
                    <div className="flex-1">
                      <div className="text-xs text-slate-500 mb-1">
                        Calculated: RPM × Feed × K / 100
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-4xl font-bold tabular-nums ${coolantInfo.text}`}>
                          {temperature}
                        </span>
                        <span className="text-lg text-slate-400">°C</span>
                      </div>
                      <div className={`mt-2 text-sm font-semibold ${coolantInfo.text}`}>
                        {coolantInfo.label}
                      </div>
                    </div>

                    {/* Coolant Flash Indicator */}
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className={`h-20 w-20 rounded-full ${coolantInfo.bg} shadow-xl transition-all duration-300 flex items-center justify-center`}
                        style={{ boxShadow: `0 0 30px ${coolantInfo.hex}40, 0 0 60px ${coolantInfo.hex}20` }}
                      >
                        <div className="text-white font-bold text-xs text-center leading-tight">
                          COOLANT<br/>FLASH
                        </div>
                      </div>
                      <div className="text-xs text-slate-500">
                        {temperature < 40 ? "No action needed" : temperature < 60 ? "Monitor closely" : temperature < 80 ? "Reduce speed" : "STOP — Cool down!"}
                      </div>
                    </div>
                  </div>

                  {/* Temperature Scale Bar */}
                  <div className="mt-4 h-3 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 via-orange-500 to-red-500 overflow-hidden relative">
                    <div
                      className="absolute top-0 h-full w-1 bg-white rounded-full shadow-md transition-all duration-300"
                      style={{ left: `${Math.min((temperature / 100) * 100, 98)}%` }}
                    ></div>
                    <div className="absolute -bottom-5 text-xs text-slate-500" style={{ left: "0%" }}>0°C</div>
                    <div className="absolute -bottom-5 text-xs text-slate-500" style={{ left: "40%" }}>40°C</div>
                    <div className="absolute -bottom-5 text-xs text-slate-500" style={{ left: "60%" }}>60°C</div>
                    <div className="absolute -bottom-5 text-xs text-slate-500" style={{ left: "80%" }}>80°C</div>
                    <div className="absolute -bottom-5 text-xs text-slate-500" style={{ left: "98%" }}>100°C</div>
                  </div>
                </div>

                {/* G-code Display */}
                <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 shadow-xl">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                    <span>Generated G-Code</span>
                    <span className="text-xs text-slate-600 normal-case">{selectedMaterial.name} Turning Program</span>
                  </h4>
                  <pre className="text-xs font-mono leading-relaxed bg-slate-950 rounded-xl p-4 border border-slate-600/30 overflow-x-auto max-h-[280px] overflow-y-auto text-green-400/80 whitespace-pre">
                    {selectedMaterial.gcode}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Column 3: History */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5 shadow-xl">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-400 mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                Selection History
              </h2>

              {history.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <p className="text-sm">No selections recorded yet.</p>
                  <p className="text-xs mt-1">Click a material to start.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  {history.map((entry) => {
                    const entryCoolant = getTemperatureColor(entry.temperature);
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl bg-slate-900/60 border border-slate-600/20 p-3 flex items-center gap-3"
                      >
                        {/* Mini coolant flash dot */}
                        <div
                          className={`h-8 w-8 rounded-full ${entryCoolant.bg} flex items-center justify-center shadow-md`}
                          style={{ boxShadow: `0 0 12px ${entryCoolant.hex}30` }}
                        >
                          <span className="text-xs font-bold text-white">{Math.round(entry.temperature)}°</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm text-white truncate">{entry.materialName}</div>
                          <div className="text-xs text-slate-400">
                            RPM {entry.rpm} · Feed {entry.feedRate} · {entryCoolant.label}
                          </div>
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatTime(entry.createdAt)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Stats summary */}
              {history.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700/30">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-xs text-slate-500">Selections</div>
                      <div className="text-lg font-bold text-white tabular-nums">{history.length}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Avg Temp</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {Math.round(history.reduce((s, e) => s + e.temperature, 0) / history.length)}°C
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Max Temp</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {Math.round(Math.max(...history.map((e) => e.temperature)))}°C
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/80 mt-8">
        <div className="mx-auto max-w-7xl px-6 py-3 text-center text-xs text-slate-500">
          One-Touch Intelligent CNC System v0.1 — Prototype · No hardware integration yet · Temperature formula: RPM × Feed × K / 100
        </div>
      </footer>
    </div>
  );
}
