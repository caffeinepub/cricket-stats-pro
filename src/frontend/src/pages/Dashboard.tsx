import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Activity, Award, TrendingUp, Trophy, Users } from "lucide-react";
import { motion } from "motion/react";
import type { ActiveTab } from "../App";
import { useAllPlayers } from "../hooks/useQueries";
import { useAllMatches } from "../hooks/useQueries";
import { useAllTournaments } from "../hooks/useQueries";

const SAMPLE_PERFORMERS = [
  {
    name: "Virat Kohli",
    team: "Royal Challengers",
    runs: 742,
    wickets: 2,
    matches: 14,
    role: "Batsman",
  },
  {
    name: "Jasprit Bumrah",
    team: "Mumbai Indians",
    runs: 45,
    wickets: 28,
    matches: 14,
    role: "Bowler",
  },
  {
    name: "Hardik Pandya",
    team: "Gujarat Titans",
    runs: 480,
    wickets: 15,
    matches: 13,
    role: "All-Rounder",
  },
  {
    name: "Rohit Sharma",
    team: "Mumbai Indians",
    runs: 610,
    wickets: 0,
    matches: 14,
    role: "Batsman",
  },
  {
    name: "Ravindra Jadeja",
    team: "Chennai Super Kings",
    runs: 320,
    wickets: 18,
    matches: 12,
    role: "All-Rounder",
  },
];

interface DashboardProps {
  setActiveTab: (tab: ActiveTab) => void;
}

export function Dashboard({ setActiveTab }: DashboardProps) {
  const { data: players } = useAllPlayers();
  const { data: matches } = useAllMatches();
  const { data: tournaments } = useAllTournaments();

  const totalPlayers = players?.length ?? 0;
  const totalMatches = matches?.length ?? 0;
  const totalTournaments = tournaments?.length ?? 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center py-8"
      >
        <p className="text-muted-foreground text-sm uppercase tracking-widest mb-2">
          Welcome to:
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-foreground tracking-tight mb-3">
          Cricket Analytics Dashboard
        </h1>
        <p className="text-primary text-lg font-medium">
          Live Performance, Stats &amp; Player Rankings
        </p>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          {
            label: "Total Players",
            value: totalPlayers,
            icon: Users,
            color: "text-primary",
          },
          {
            label: "Matches Recorded",
            value: totalMatches,
            icon: Activity,
            color: "text-chart-2",
          },
          {
            label: "Tournaments",
            value: totalTournaments,
            icon: Trophy,
            color: "text-chart-3",
          },
          {
            label: "Top Score",
            value: "742",
            icon: TrendingUp,
            color: "text-chart-5",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <Card className="card-glow border-border/40 bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <p className={`text-3xl font-display font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Performers */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-3"
        >
          <Card className="card-glow border-border/40 bg-card h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4 pt-0">
              {SAMPLE_PERFORMERS.slice(0, 5).map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer"
                  data-ocid={`dashboard.performer.item.${i + 1}`}
                >
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {p.team}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="stat-value text-sm">{p.runs}</p>
                    <p className="text-xs text-muted-foreground">runs</p>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Center: Featured + Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="lg:col-span-6 space-y-4"
        >
          {/* Featured Match */}
          <Card className="card-glow border-border/40 bg-card overflow-hidden">
            <div className="gradient-glow p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">
                    Featured Match
                  </p>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    AUS vs IND
                  </h3>
                </div>
                <Badge className="bg-primary/20 text-primary border border-primary/30 animate-pulse">
                  LIVE
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm mb-3">
                <div className="text-center">
                  <p className="font-display text-2xl font-bold text-foreground">
                    287
                  </p>
                  <p className="text-xs text-muted-foreground">AUS</p>
                </div>
                <div className="text-muted-foreground text-xs">vs</div>
                <div className="text-center">
                  <p className="font-display text-2xl font-bold text-primary">
                    264/8
                  </p>
                  <p className="text-xs text-muted-foreground">IND (42.3 ov)</p>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Required: 24 runs</span>
                  <span>92% of target</span>
                </div>
                <Progress value={92} className="h-2" />
              </div>
            </div>
          </Card>

          {/* Leaderboard preview */}
          <Card className="card-glow border-border/40 bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
                  Tournament Leaderboard
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary text-xs"
                  onClick={() => setActiveTab("tournaments")}
                  data-ocid="dashboard.leaderboard.link"
                >
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="space-y-2">
                {SAMPLE_PERFORMERS.map((p, i) => (
                  <div
                    key={p.name}
                    className="flex items-center gap-3 py-2 border-b border-border/20 last:border-0"
                    data-ocid={`dashboard.leaderboard.item.${i + 1}`}
                  >
                    <span
                      className={`w-6 text-center text-xs font-bold ${i === 0 ? "text-yellow-400" : i === 1 ? "text-slate-300" : i === 2 ? "text-amber-600" : "text-muted-foreground"}`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm font-medium">{p.name}</span>
                    <Badge
                      variant="outline"
                      className="text-xs border-border/40"
                    >
                      {p.role}
                    </Badge>
                    <span className="stat-value text-sm">
                      {p.runs + p.wickets * 20}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right: Award + Quick Record */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-3 space-y-4"
        >
          {/* Best Cricketer Award */}
          <Card className="card-glow border-border/40 bg-card overflow-hidden">
            <div className="relative">
              <img
                src="/assets/generated/cricket-hero.dim_400x300.jpg"
                alt="Cricket"
                className="w-full h-32 object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
              <div className="absolute bottom-2 left-3">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  Best Cricketer
                </p>
                <p className="font-display font-bold text-foreground">
                  Award 2024
                </p>
              </div>
            </div>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src="/assets/generated/cricket-trophy.dim_200x200.png"
                  alt="Trophy"
                  className="w-12 h-12 object-contain trophy-pulse"
                />
                <div>
                  <p className="font-semibold text-foreground">Virat Kohli</p>
                  <p className="text-xs text-muted-foreground">
                    Royal Challengers
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: "Runs", value: 742, max: 800 },
                  { label: "Matches", value: 14, max: 15 },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="text-primary font-medium">
                        {s.value}
                      </span>
                    </div>
                    <Progress value={(s.value / s.max) * 100} className="h-1" />
                  </div>
                ))}
              </div>
              <Button
                size="sm"
                variant="outline"
                className="w-full mt-3 border-primary/30 text-primary hover:bg-primary/10"
                onClick={() => setActiveTab("tournaments")}
                data-ocid="dashboard.award.button"
              >
                <Award className="w-4 h-4 mr-2" />
                View Awards
              </Button>
            </CardContent>
          </Card>

          {/* Quick navigate */}
          <Card className="card-glow border-border/40 bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-2">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                size="sm"
                onClick={() => setActiveTab("matches")}
                data-ocid="dashboard.record_match.button"
              >
                Record Match
              </Button>
              <Button
                variant="outline"
                className="w-full border-border/40 hover:bg-secondary/30"
                size="sm"
                onClick={() => setActiveTab("players")}
                data-ocid="dashboard.add_player.button"
              >
                Add Player
              </Button>
              <Button
                variant="outline"
                className="w-full border-border/40 hover:bg-secondary/30"
                size="sm"
                onClick={() => setActiveTab("tournaments")}
                data-ocid="dashboard.tournament.button"
              >
                Create Tournament
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
