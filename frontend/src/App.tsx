import { useState, useEffect } from 'react'
import { 
  Activity, 
  Settings, 
  Cpu, 
  HelpCircle, 
  Trophy, 
  Percent, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Info,
  TrendingUp,
  MapPin,
  ChevronRight
} from 'lucide-react'

// Hardcoded typical teams for rapid testing
const TEAMS_LIST = [
  { name: "Argentina", rank: 1, flag: "🇦🇷" },
  { name: "France", rank: 2, flag: "🇫🇷" },
  { name: "Spain", rank: 3, flag: "🇪🇸" },
  { name: "England", rank: 4, flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { name: "Brazil", rank: 5, flag: "🇧🇷" },
  { name: "Belgium", rank: 6, flag: "🇧🇪" },
  { name: "Portugal", rank: 7, flag: "🇵🇹" },
  { name: "Netherlands", rank: 8, flag: "🇳🇱" },
  { name: "Italy", rank: 9, flag: "🇮🇹" },
  { name: "Colombia", rank: 10, flag: "🇨🇴" },
  { name: "Germany", rank: 11, flag: "🇩🇪" },
  { name: "Croatia", rank: 12, flag: "🇭🇷" },
  { name: "Morocco", rank: 13, flag: "🇲🇦" },
  { name: "Uruguay", rank: 14, flag: "🇺🇾" },
  { name: "Japan", rank: 15, flag: "🇯🇵" },
  { name: "USA", rank: 16, flag: "🇺🇸" },
  { name: "Senegal", rank: 20, flag: "🇸🇳" },
  { name: "Mexico", rank: 35, flag: "🇲🇽" },
  { name: "Canada", rank: 38, flag: "🇨🇦" },
]

interface HealthStatus {
  status: string;
  message: string;
  versions?: {
    python: string;
    pandas: string;
    "scikit-learn": string;
  };
}

interface PredictionResult {
  team_1: string;
  team_2: string;
  prediction: string;
  probabilities: {
    [key: string]: number;
  };
}

function App() {
  // App states
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  
  // Prediction form states
  const [team1Name, setTeam1Name] = useState("USA")
  const [team2Name, setTeam2Name] = useState("England")
  const [team1Rank, setTeam1Rank] = useState(16)
  const [team2Rank, setTeam2Rank] = useState(4)
  const [homeAdvantage, setHomeAdvantage] = useState(true)
  
  // Async states
  const [predictLoading, setPredictLoading] = useState(false)
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Fetch API Health Status
  const checkApiHealth = async () => {
    setHealthLoading(true)
    try {
      const response = await fetch('/api/health')
      if (!response.ok) {
        throw new Error("HTTP error " + response.status)
      }
      const data = await response.json()
      setHealth(data)
      setError(null)
    } catch (e) {
      console.error("Health check failed:", e)
      setHealth(null)
    } finally {
      setHealthLoading(false)
    }
  }

  useEffect(() => {
    checkApiHealth()
  }, [])

  // Auto-fill ranks when teams change
  const handleTeam1Change = (name: string) => {
    setTeam1Name(name)
    const selected = TEAMS_LIST.find(t => t.name === name)
    if (selected) {
      setTeam1Rank(selected.rank)
    }
  }

  const handleTeam2Change = (name: string) => {
    setTeam2Name(name)
    const selected = TEAMS_LIST.find(t => t.name === name)
    if (selected) {
      setTeam2Rank(selected.rank)
    }
  }

  // Handle Prediction Submit
  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault()
    if (team1Name === team2Name) {
      setError("Please choose two different teams.")
      return
    }
    setError(null)
    setPredictLoading(true)
    setPrediction(null)

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          team_1_name: team1Name,
          team_2_name: team2Name,
          team_1_rank: team1Rank,
          team_2_rank: team2Rank,
          team_1_home_advantage: homeAdvantage,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to process prediction")
      }

      const data = await response.json()
      // Give a tiny aesthetic delay to appreciate the micro-animation
      setTimeout(() => {
        setPrediction(data)
        setPredictLoading(false)
      }, 750)

    } catch (err: any) {
      console.error(err)
      setError("Failed to fetch predictions from the local FastAPI backend. Ensure uvicorn is running.")
      setPredictLoading(false)
    }
  }

  const getFlag = (name: string) => {
    return TEAMS_LIST.find(t => t.name === name)?.flag || "🏳️"
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      
      {/* Background Decorative Neon Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-indigo-900/20 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] rounded-full bg-purple-900/20 blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] rounded-full bg-emerald-900/10 blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="glass border-b border-slate-800/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Trophy className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent m-0 py-0 leading-none">
                FIFA World Cup 26
              </h1>
              <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">Prediction Analyzer</span>
            </div>
          </div>

          {/* Connection Status Indicator */}
          <div className="flex items-center gap-3">
            {healthLoading ? (
              <div className="flex items-center gap-2 text-slate-400 text-sm glass px-3 py-1.5 rounded-full border-slate-800">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Syncing API...</span>
              </div>
            ) : health ? (
              <div className="flex items-center gap-2 text-emerald-400 text-sm glass px-3 py-1.5 rounded-full border-emerald-500/20 bg-emerald-950/20">
                <CheckCircle2 className="h-4 w-4" />
                <span>Backend Connected</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-rose-400 text-sm glass px-3 py-1.5 rounded-full border-rose-500/20 bg-rose-950/20">
                <XCircle className="h-4 w-4" />
                <span>Backend Offline</span>
              </div>
            )}

            <button 
              onClick={checkApiHealth} 
              className="p-1.5 rounded-full hover:bg-slate-800 border border-slate-800 transition-all active:scale-95" 
              title="Refresh status"
            >
              <RefreshCw className={`h-4 w-4 text-slate-400 ${healthLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Side: System info & model overview */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Main Hero Summary Card */}
          <div className="glass p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl transition-all group-hover:bg-indigo-500/10" />
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-400" /> System Architecture
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              A high-performance local stack utilizing <b>FastAPI</b> for rapid microsecond API execution, backed by <b>Scikit-learn</b> logistic regression predictive modeling and <b>Pandas</b> for fast feature mapping.
            </p>

            {/* Micro-Details Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">Python Engine</span>
                <span className="font-mono text-slate-300">{health?.versions?.python || "Checking..."}</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">Pandas Version</span>
                <span className="font-mono text-slate-300">{health?.versions?.pandas || "Checking..."}</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-slate-500">Scikit-Learn</span>
                <span className="font-mono text-slate-300">{health?.versions?.["scikit-learn"] || "Checking..."}</span>
              </div>
            </div>
          </div>

          {/* Quick Informational Guide */}
          <div className="glass p-6 rounded-3xl border-slate-800/40 bg-slate-900/20">
            <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-purple-400" /> Prediction Model Specs
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              The underlying Logistic Regression model weighs match ranks alongside home ground advantage factors configured for the USA/Mexico/Canada 2026 World Cup structures.
            </p>
            <div className="flex items-center gap-2 text-[10px] text-indigo-300 bg-indigo-950/30 border border-indigo-900/30 px-3 py-2 rounded-lg">
              <TrendingUp className="h-3.5 w-3.5 flex-shrink-0" />
              <span>Higher rank values represent weaker standings (e.g. Rank #35 vs Rank #1).</span>
            </div>
          </div>
        </section>

        {/* Right Side: Prediction playground & Results */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Main Prediction Setup Form */}
          <div className="glass p-8 rounded-3xl border-slate-800/60 relative">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="h-5 w-5 text-indigo-400" /> Match Predictor Playground
            </h2>

            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20 text-rose-300 text-sm flex items-center gap-3 animate-headShake">
                <XCircle className="h-5 w-5 flex-shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handlePredict} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Team 1 Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Team 1 (Home/A)</label>
                  <div className="relative">
                    <select 
                      value={team1Name} 
                      onChange={(e) => handleTeam1Change(e.target.value)}
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl px-4 py-3.5 text-slate-200 focus:outline-none focus:border-indigo-500/80 transition-all appearance-none cursor-pointer"
                    >
                      {TEAMS_LIST.map((t) => (
                        <option key={`t1-${t.name}`} value={t.name}>
                          {t.flag} {t.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                      <ChevronRight className="h-4 w-4 rotate-90" />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-1.5">
                    <div className="flex-1">
                      <span className="text-[10px] text-slate-500 block uppercase mb-1">FIFA Rank</span>
                      <input 
                        type="number" 
                        value={team1Rank} 
                        onChange={(e) => setTeam1Rank(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-900/40 border border-slate-800/80 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                      />
                    </div>
                    <div className="flex-shrink-0 flex items-end">
                      <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-900/40 border border-slate-800/80 px-3 py-1.5 rounded-xl text-xs text-slate-300 hover:bg-slate-800/40 transition-all select-none">
                        <input 
                          type="checkbox" 
                          checked={homeAdvantage} 
                          onChange={(e) => setHomeAdvantage(e.target.checked)}
                          className="rounded border-slate-800 text-indigo-500 focus:ring-0 focus:ring-offset-0 bg-slate-950" 
                        />
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-indigo-400" /> Home Advantage</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Team 2 Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Team 2 (Away/B)</label>
                  <div className="relative">
                    <select 
                      value={team2Name} 
                      onChange={(e) => handleTeam2Change(e.target.value)}
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl px-4 py-3.5 text-slate-200 focus:outline-none focus:border-indigo-500/80 transition-all appearance-none cursor-pointer"
                    >
                      {TEAMS_LIST.map((t) => (
                        <option key={`t2-${t.name}`} value={t.name}>
                          {t.flag} {t.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                      <ChevronRight className="h-4 w-4 rotate-90" />
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <div className="w-[100px]">
                      <span className="text-[10px] text-slate-500 block uppercase mb-1">FIFA Rank</span>
                      <input 
                        type="number" 
                        value={team2Rank} 
                        onChange={(e) => setTeam2Rank(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-900/40 border border-slate-800/80 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Button */}
              <button 
                type="submit" 
                disabled={predictLoading}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 shadow-lg shadow-indigo-500/20 active:scale-[0.99] flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {predictLoading ? (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>Crunching Scikit-learn predictions...</span>
                  </>
                ) : (
                  <>
                    <Trophy className="h-5 w-5" />
                    <span>Simulate Match Outcome</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results Block */}
          {prediction && (
            <div className="glass p-8 rounded-3xl border-indigo-500/30 shadow-2xl shadow-indigo-500/5 animate-fadeIn relative overflow-hidden">
              
              {/* Highlight Neon Border */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500" />
              
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Percent className="h-4 w-4" /> AI Match Analysis Success
                </span>
                <span className="text-xs text-slate-400">Model: Scikit-learn Logistic Regression</span>
              </div>

              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-4 text-3xl font-extrabold text-white mb-2">
                  <span>{getFlag(prediction.team_1)} {prediction.team_1}</span>
                  <span className="text-slate-600 text-xl font-normal">VS</span>
                  <span>{prediction.team_2} {getFlag(prediction.team_2)}</span>
                </div>
                <p className="text-slate-400 text-sm">
                  Predicted Outcome: <b className="text-indigo-400 bg-indigo-950/50 border border-indigo-900/30 px-3 py-1 rounded-full text-base ml-1">{prediction.prediction}</b>
                </p>
              </div>

              {/* Progress Bars showing probability */}
              <div className="space-y-4">
                {Object.entries(prediction.probabilities).map(([team, prob]) => {
                  const isWinner = prediction.prediction.includes(team);
                  return (
                    <div key={`prob-${team}`} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className={`font-semibold ${isWinner ? 'text-indigo-400' : 'text-slate-300'}`}>
                          {team === "Draw" ? "⚖️ Match Draw" : `${getFlag(team)} ${team}`}
                        </span>
                        <span className="font-mono text-indigo-400 font-bold">{prob}%</span>
                      </div>
                      <div className="h-3 w-full bg-slate-900/80 rounded-full overflow-hidden border border-slate-800/60">
                        <div 
                          style={{ width: `${prob}%` }}
                          className={`h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r ${
                            team === "Draw" 
                              ? 'from-amber-500 to-orange-500' 
                              : isWinner 
                                ? 'from-indigo-500 to-purple-500' 
                                : 'from-slate-700 to-slate-600'
                          }`}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

        </section>

      </main>

      {/* Footer */}
      <footer className="glass border-t border-slate-800/80 mt-12 py-6 text-center text-xs text-slate-500 relative z-10">
        <p>© 2026 FIFA World Cup Prediction Analyzer. Pair-programmed with Antigravity AI.</p>
      </footer>
    </div>
  )
}

export default App
