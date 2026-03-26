import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type MatchFormat, PlayerRole } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllPlayers,
  useCreatePlayer,
  useDeletePlayer,
  usePlayerStats,
  useRecentMatches,
} from "../hooks/useQueries";

const ROLE_COLORS: Record<string, string> = {
  batsman: "text-chart-1 border-chart-1/30 bg-chart-1/10",
  bowler: "text-chart-2 border-chart-2/30 bg-chart-2/10",
  allrounder: "text-chart-3 border-chart-3/30 bg-chart-3/10",
  wicketkeeper: "text-chart-4 border-chart-4/30 bg-chart-4/10",
};

function PlayerProfile({
  playerId,
  onBack,
}: { playerId: bigint; onBack: () => void }) {
  const { data: players } = useAllPlayers();
  const playerEntry = players?.find(([id]) => id === playerId);
  const player = playerEntry?.[1];
  const { data: stats, isLoading: statsLoading } = usePlayerStats(playerId);
  const { data: recentMatches, isLoading: matchesLoading } = useRecentMatches(
    playerId,
    5n,
  );

  if (!player) return null;

  const formatLabel = (fmt: MatchFormat) => fmt.toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-4 gap-2 text-muted-foreground"
        data-ocid="players.profile.back.button"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Players
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="card-glow border-border/40 bg-card">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-display text-xl font-bold text-foreground">
              {player.name}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">{player.team}</p>
            <Badge
              className={`mt-2 capitalize ${ROLE_COLORS[player.role] ?? ""}`}
            >
              {player.role}
            </Badge>
            <div className="mt-4 pt-4 border-t border-border/30">
              <p className="text-xs text-muted-foreground">Age</p>
              <p className="font-display font-bold text-2xl text-foreground">
                {Number(player.age)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card className="card-glow border-border/40 bg-card">
          <CardHeader>
            <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
              Career Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {statsLoading ? (
              <div
                className="flex justify-center py-8"
                data-ocid="players.stats.loading_state"
              >
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : stats ? (
              <div className="space-y-4">
                {[
                  {
                    label: "Total Runs",
                    value: Number(stats.totalRuns),
                    max: 1000,
                  },
                  {
                    label: "Total Wickets",
                    value: Number(stats.totalWickets),
                    max: 50,
                  },
                  {
                    label: "Batting Avg",
                    value: Math.round(stats.average * 10) / 10,
                    max: 100,
                  },
                  {
                    label: "Matches",
                    value: Number(stats.totalMatches),
                    max: 50,
                  },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="stat-value">{s.value}</span>
                    </div>
                    <Progress
                      value={Math.min((s.value / s.max) * 100, 100)}
                      className="h-1.5"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-4">
                No stats available
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Matches */}
        <Card className="card-glow border-border/40 bg-card">
          <CardHeader>
            <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
              Recent Matches
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {matchesLoading ? (
              <div
                className="flex justify-center py-8"
                data-ocid="players.recent_matches.loading_state"
              >
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : recentMatches && recentMatches.length > 0 ? (
              <div className="space-y-3">
                {recentMatches.map((m, i) => (
                  <div
                    key={`${m.opponent}-${Number(m.date)}-${i}`}
                    className="p-3 rounded-lg bg-secondary/20 border border-border/20"
                    data-ocid={`players.recent_match.item.${i + 1}`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">
                        vs {m.opponent}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {formatLabel(m.format)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center mt-2">
                      <div>
                        <p className="stat-value text-sm">{Number(m.runs)}</p>
                        <p className="text-xs text-muted-foreground">Runs</p>
                      </div>
                      <div>
                        <p className="stat-value text-sm">
                          {Number(m.wickets)}
                        </p>
                        <p className="text-xs text-muted-foreground">Wkts</p>
                      </div>
                      <div>
                        <p className="stat-value text-sm">
                          {Number(m.catches)}
                        </p>
                        <p className="text-xs text-muted-foreground">Catches</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p
                className="text-muted-foreground text-sm text-center py-8"
                data-ocid="players.recent_matches.empty_state"
              >
                No recent matches
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

export function Players() {
  const { identity } = useInternetIdentity();
  const { data: players, isLoading } = useAllPlayers();
  const createPlayer = useCreatePlayer();
  const deletePlayer = useDeletePlayer();
  const [selectedPlayer, setSelectedPlayer] = useState<bigint | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    age: "",
    role: PlayerRole.batsman,
    team: "",
  });

  const handleCreate = async () => {
    if (!form.name || !form.age || !form.team) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await createPlayer.mutateAsync({
        name: form.name,
        age: BigInt(form.age),
        role: form.role,
        team: form.team,
      });
      toast.success("Player added successfully!");
      setForm({ name: "", age: "", role: PlayerRole.batsman, team: "" });
      setDialogOpen(false);
    } catch {
      toast.error("Failed to add player. Please login as admin.");
    }
  };

  const handleDelete = async (id: bigint, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deletePlayer.mutateAsync(id);
      toast.success("Player removed");
    } catch {
      toast.error("Failed to delete player");
    }
  };

  if (selectedPlayer !== null) {
    return (
      <PlayerProfile
        playerId={selectedPlayer}
        onBack={() => setSelectedPlayer(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground uppercase">
            Players
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {players?.length ?? 0} registered players
          </p>
        </div>
        {identity && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="players.add.open_modal_button"
              >
                <Plus className="w-4 h-4" /> Add Player
              </Button>
            </DialogTrigger>
            <DialogContent
              className="bg-card border-border text-foreground"
              data-ocid="players.add.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display">
                  Add New Player
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                    Name
                  </Label>
                  <Input
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Player name"
                    className="mt-1 bg-secondary/30 border-border/40"
                    data-ocid="players.name.input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Age
                    </Label>
                    <Input
                      type="number"
                      value={form.age}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, age: e.target.value }))
                      }
                      placeholder="Age"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="players.age.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Role
                    </Label>
                    <Select
                      value={form.role}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, role: v as PlayerRole }))
                      }
                    >
                      <SelectTrigger
                        className="mt-1 bg-secondary/30 border-border/40"
                        data-ocid="players.role.select"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {Object.values(PlayerRole).map((r) => (
                          <SelectItem key={r} value={r} className="capitalize">
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                    Team
                  </Label>
                  <Input
                    value={form.team}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, team: e.target.value }))
                    }
                    placeholder="Team name"
                    className="mt-1 bg-secondary/30 border-border/40"
                    data-ocid="players.team.input"
                  />
                </div>
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={handleCreate}
                  disabled={createPlayer.isPending}
                  data-ocid="players.add.submit_button"
                >
                  {createPlayer.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  {createPlayer.isPending ? "Adding..." : "Add Player"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="players.list.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !players || players.length === 0 ? (
        <Card
          className="card-glow border-border/40 bg-card"
          data-ocid="players.list.empty_state"
        >
          <CardContent className="py-16 text-center">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No players yet. Login as admin to add players.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {players.map(([id, player], i) => (
              <motion.div
                key={id.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.04 }}
                data-ocid={`players.list.item.${i + 1}`}
              >
                <Card
                  className="card-glow border-border/40 bg-card hover:border-primary/30 transition-all cursor-pointer group"
                  onClick={() => setSelectedPlayer(id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex gap-1">
                        {identity && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 text-destructive hover:bg-destructive/10"
                            onClick={(e) => handleDelete(id, e)}
                            data-ocid={`players.delete.button.${i + 1}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors mt-1.5" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-foreground">
                      {player.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {player.team}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <Badge
                        variant="outline"
                        className={`text-xs capitalize ${ROLE_COLORS[player.role] ?? ""}`}
                      >
                        {player.role}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Age {Number(player.age)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
