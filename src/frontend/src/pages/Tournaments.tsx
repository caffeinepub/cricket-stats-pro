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
  Award,
  Crown,
  Loader2,
  Medal,
  Plus,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { AwardWinner, TournamentStats } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddPlayerToTournament,
  useAllPlayers,
  useAllTournaments,
  useCreateTournament,
  useGetBestPerformer,
  useTournamentRankings,
} from "../hooks/useQueries";

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-slate-300" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return (
    <span className="text-muted-foreground text-sm font-bold w-5 text-center">
      {rank}
    </span>
  );
}

function TournamentDetail({
  tournamentId,
  tournament,
  onBack,
}: { tournamentId: bigint; tournament: TournamentStats; onBack: () => void }) {
  const { data: players } = useAllPlayers();
  const { data: rankings, isLoading: rankLoading } =
    useTournamentRankings(tournamentId);
  const { identity } = useInternetIdentity();
  const getBestPerformer = useGetBestPerformer();
  const addPlayer = useAddPlayerToTournament();
  const [awardWinner, setAwardWinner] = useState<AwardWinner | null>(null);
  const [showAward, setShowAward] = useState(false);
  const [addPlayerDialogOpen, setAddPlayerDialogOpen] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState("");

  const playerMap = new Map(
    players?.map(([id, p]) => [id.toString(), p.name]) ?? [],
  );

  const handleGetAward = async () => {
    try {
      const winner = await getBestPerformer.mutateAsync(tournamentId);
      if (winner) {
        setAwardWinner(winner);
        setShowAward(true);
      } else {
        toast.info("No matches recorded yet for this tournament.");
      }
    } catch {
      toast.error("Failed to get best performer");
    }
  };

  const handleAddPlayer = async () => {
    if (!selectedPlayerId) return;
    try {
      await addPlayer.mutateAsync({
        tournamentId,
        playerId: BigInt(selectedPlayerId),
      });
      toast.success("Player added to tournament!");
      setAddPlayerDialogOpen(false);
      setSelectedPlayerId("");
    } catch {
      toast.error("Failed to add player");
    }
  };

  const tournamentPlayers =
    players?.filter(([id]) => tournament.playerIds.includes(id)) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-2 text-muted-foreground"
          data-ocid="tournaments.detail.back.button"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold uppercase text-foreground">
            {tournament.name}
          </h2>
          <p className="text-muted-foreground text-sm">
            {tournamentPlayers.length} players · {tournament.teams.join(", ")}
          </p>
        </div>
        <div className="flex gap-2">
          {identity && (
            <Dialog
              open={addPlayerDialogOpen}
              onOpenChange={setAddPlayerDialogOpen}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-border/40"
                  data-ocid="tournaments.add_player.open_modal_button"
                >
                  <Plus className="w-4 h-4" /> Add Player
                </Button>
              </DialogTrigger>
              <DialogContent
                className="bg-card border-border text-foreground"
                data-ocid="tournaments.add_player.dialog"
              >
                <DialogHeader>
                  <DialogTitle className="font-display">
                    Add Player to Tournament
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Select Player
                    </Label>
                    <Select
                      value={selectedPlayerId}
                      onValueChange={setSelectedPlayerId}
                    >
                      <SelectTrigger
                        className="mt-1 bg-secondary/30 border-border/40"
                        data-ocid="tournaments.add_player.select"
                      >
                        <SelectValue placeholder="Choose a player" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {players?.map(([id, p]) => (
                          <SelectItem key={id.toString()} value={id.toString()}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={handleAddPlayer}
                    disabled={addPlayer.isPending}
                    data-ocid="tournaments.add_player.submit_button"
                  >
                    {addPlayer.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Add to Tournament
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          <Button
            className="gap-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 border border-yellow-500/30"
            onClick={handleGetAward}
            disabled={getBestPerformer.isPending}
            data-ocid="tournaments.best_performer.button"
          >
            {getBestPerformer.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Award className="w-4 h-4" />
            )}
            Get Best Cricketer Award
          </Button>
        </div>
      </div>

      {/* Award Modal */}
      <AnimatePresence>
        {showAward && awardWinner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              background: "rgba(0,0,0,0.8)",
              backdropFilter: "blur(8px)",
            }}
            data-ocid="tournaments.award.modal"
          >
            <div
              className="relative"
              style={{ maxWidth: "460px", width: "90%" }}
            >
              <Card
                className="border-yellow-500/40 overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.22 0.04 220), oklch(0.18 0.03 225))",
                  boxShadow: "0 0 60px oklch(0.75 0.12 60 / 0.4)",
                }}
              >
                <CardContent className="p-8 text-center">
                  <motion.div
                    initial={{ rotate: -10, scale: 0.5 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  >
                    <img
                      src="/assets/generated/cricket-trophy.dim_200x200.png"
                      alt="Trophy"
                      className="w-24 h-24 object-contain mx-auto mb-4 trophy-pulse"
                    />
                  </motion.div>
                  <p className="text-yellow-400 text-xs uppercase tracking-widest mb-2">
                    🏆 Best Cricketer Award
                  </p>
                  <h3 className="font-display text-3xl font-bold text-foreground mb-1">
                    {awardWinner.playerName}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {tournament.name}
                  </p>
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-6">
                    <p className="text-yellow-400 font-display font-bold text-2xl">
                      {Number(awardWinner.performanceScore)}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Performance Score
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowAward(false)}
                    className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold"
                    data-ocid="tournaments.award.close_button"
                  >
                    🎉 Congratulations!
                  </Button>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Leaderboard */}
      <Card className="card-glow border-border/40 bg-card">
        <CardHeader>
          <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            Tournament Leaderboard — {tournament.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {rankLoading ? (
            <div
              className="flex justify-center py-12"
              data-ocid="tournaments.leaderboard.loading_state"
            >
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : !rankings || rankings.length === 0 ? (
            <div
              className="text-center py-12"
              data-ocid="tournaments.leaderboard.empty_state"
            >
              <Trophy className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                No rankings yet. Record matches for this tournament to see
                rankings.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {rankings
                .slice()
                .sort(
                  (a, b) =>
                    Number(b.performanceScore) - Number(a.performanceScore),
                )
                .map((r, i) => {
                  const maxScore = Number(rankings[0]?.performanceScore ?? 1);
                  const pct = Math.min(
                    (Number(r.performanceScore) / Math.max(maxScore, 1)) * 100,
                    100,
                  );
                  return (
                    <motion.div
                      key={r.playerId.toString()}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`p-4 rounded-lg border transition-all ${
                        i === 0
                          ? "border-yellow-500/30 bg-yellow-500/5"
                          : "border-border/20 bg-secondary/10"
                      }`}
                      data-ocid={`tournaments.leaderboard.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8">
                          <RankBadge rank={i + 1} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">
                            {playerMap.get(r.playerId.toString()) ??
                              `Player #${r.playerId}`}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={pct} className="flex-1 h-1.5" />
                            <span className="stat-value text-sm">
                              {Number(r.performanceScore)}
                            </span>
                          </div>
                        </div>
                        {i === 0 && (
                          <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
                            LEADER
                          </Badge>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function Tournaments() {
  const { identity } = useInternetIdentity();
  const { data: tournaments, isLoading } = useAllTournaments();
  const createTournament = useCreateTournament();
  const [selectedId, setSelectedId] = useState<bigint | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    teams: "",
  });

  const handleCreate = async () => {
    if (!form.name || !form.endDate) {
      toast.error("Please fill in name and end date");
      return;
    }
    try {
      const startTs = BigInt(new Date(form.startDate).getTime()) * 1_000_000n;
      const endTs = BigInt(new Date(form.endDate).getTime()) * 1_000_000n;
      const teams = form.teams
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await createTournament.mutateAsync({
        name: form.name,
        startDate: startTs,
        endDate: endTs,
        teams,
      });
      toast.success("Tournament created!");
      setForm({
        name: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        teams: "",
      });
      setDialogOpen(false);
    } catch {
      toast.error("Failed to create tournament. Please login as admin.");
    }
  };

  const selectedTournament = tournaments?.find(([id]) => id === selectedId);

  if (selectedId !== null && selectedTournament) {
    return (
      <TournamentDetail
        tournamentId={selectedId}
        tournament={selectedTournament[1]}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground uppercase">
            Tournaments
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {tournaments?.length ?? 0} tournaments
          </p>
        </div>
        {identity && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="tournaments.create.open_modal_button"
              >
                <Plus className="w-4 h-4" /> Create Tournament
              </Button>
            </DialogTrigger>
            <DialogContent
              className="bg-card border-border text-foreground"
              data-ocid="tournaments.create.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display">
                  Create Tournament
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                    Tournament Name
                  </Label>
                  <Input
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. IPL 2024"
                    className="mt-1 bg-secondary/30 border-border/40"
                    data-ocid="tournaments.name.input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Start Date
                    </Label>
                    <Input
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, startDate: e.target.value }))
                      }
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="tournaments.start_date.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      End Date
                    </Label>
                    <Input
                      type="date"
                      value={form.endDate}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, endDate: e.target.value }))
                      }
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="tournaments.end_date.input"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                    Teams (comma-separated)
                  </Label>
                  <Input
                    value={form.teams}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, teams: e.target.value }))
                    }
                    placeholder="Mumbai Indians, Chennai Super Kings..."
                    className="mt-1 bg-secondary/30 border-border/40"
                    data-ocid="tournaments.teams.input"
                  />
                </div>
                <Button
                  className="w-full bg-primary hover:bg-primary/90"
                  onClick={handleCreate}
                  disabled={createTournament.isPending}
                  data-ocid="tournaments.create.submit_button"
                >
                  {createTournament.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  {createTournament.isPending
                    ? "Creating..."
                    : "Create Tournament"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="tournaments.list.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !tournaments || tournaments.length === 0 ? (
        <Card
          className="card-glow border-border/40 bg-card"
          data-ocid="tournaments.list.empty_state"
        >
          <CardContent className="py-16 text-center">
            <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No tournaments yet. Login as admin to create one.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {tournaments.map(([id, t], i) => (
              <motion.div
                key={id.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                data-ocid={`tournaments.list.item.${i + 1}`}
              >
                <Card
                  className="card-glow border-border/40 bg-card hover:border-primary/30 transition-all cursor-pointer group"
                  onClick={() => setSelectedId(id)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-bold text-foreground truncate">
                          {t.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {t.playerIds.length} players
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {t.teams.slice(0, 3).map((team) => (
                        <Badge
                          key={team}
                          variant="outline"
                          className="text-xs border-border/30 text-muted-foreground"
                        >
                          {team}
                        </Badge>
                      ))}
                      {t.teams.length > 3 && (
                        <Badge
                          variant="outline"
                          className="text-xs border-border/30 text-muted-foreground"
                        >
                          +{t.teams.length - 3} more
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {new Date(
                          Number(t.startDate) / 1_000_000,
                        ).toLocaleDateString()}
                      </span>
                      <span className="text-primary group-hover:underline">
                        View Rankings →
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
