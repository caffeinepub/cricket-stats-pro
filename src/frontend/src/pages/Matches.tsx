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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Activity, Calendar, Loader2, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { MatchFormat, MatchType } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllMatches,
  useAllPlayers,
  useAllTournaments,
  useRecordMatch,
} from "../hooks/useQueries";

const FORMAT_COLORS: Record<string, string> = {
  odi: "text-chart-1 border-chart-1/30",
  t20: "text-chart-3 border-chart-3/30",
  test: "text-chart-2 border-chart-2/30",
};

const TYPE_LABELS: Record<string, string> = {
  league: "League",
  knockout: "Knockout",
  final_: "Final",
};

export function Matches() {
  const { identity } = useInternetIdentity();
  const { data: matches, isLoading } = useAllMatches();
  const { data: players } = useAllPlayers();
  const { data: tournaments } = useAllTournaments();
  const recordMatch = useRecordMatch();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    playerId: "",
    runs: "",
    ballsFaced: "",
    wickets: "",
    catches: "",
    stumpings: "",
    opponent: "",
    date: new Date().toISOString().split("T")[0],
    format: MatchFormat.t20,
    matchType: MatchType.league,
    tournamentId: "",
  });

  const playerMap = new Map(
    players?.map(([id, p]) => [id.toString(), p.name]) ?? [],
  );

  const handleSubmit = async () => {
    if (!form.playerId || !form.opponent) {
      toast.error("Please fill in required fields");
      return;
    }
    try {
      const dateTs = BigInt(new Date(form.date).getTime()) * 1_000_000n;
      await recordMatch.mutateAsync({
        playerId: BigInt(form.playerId),
        runs: BigInt(form.runs || "0"),
        ballsFaced: BigInt(form.ballsFaced || "0"),
        wickets: BigInt(form.wickets || "0"),
        catches: BigInt(form.catches || "0"),
        stumpings: BigInt(form.stumpings || "0"),
        opponent: form.opponent,
        date: dateTs,
        format: form.format,
        matchType: form.matchType,
        tournamentId: form.tournamentId ? BigInt(form.tournamentId) : undefined,
      });
      toast.success("Match recorded successfully!");
      setForm({
        playerId: "",
        runs: "",
        ballsFaced: "",
        wickets: "",
        catches: "",
        stumpings: "",
        opponent: "",
        date: new Date().toISOString().split("T")[0],
        format: MatchFormat.t20,
        matchType: MatchType.league,
        tournamentId: "",
      });
      setDialogOpen(false);
    } catch {
      toast.error("Failed to record match. Please login as admin.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground uppercase">
            Matches
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {matches?.length ?? 0} matches recorded
          </p>
        </div>
        {identity && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="matches.record.open_modal_button"
              >
                <Plus className="w-4 h-4" /> Record Match
              </Button>
            </DialogTrigger>
            <DialogContent
              className="bg-card border-border text-foreground max-w-2xl max-h-[90vh] overflow-y-auto"
              data-ocid="matches.record.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display">
                  Record Match Stats
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Player *
                    </Label>
                    <Select
                      value={form.playerId}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, playerId: v }))
                      }
                    >
                      <SelectTrigger
                        className="mt-1 bg-secondary/30 border-border/40"
                        data-ocid="matches.player.select"
                      >
                        <SelectValue placeholder="Select player" />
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
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Opponent *
                    </Label>
                    <Input
                      value={form.opponent}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, opponent: e.target.value }))
                      }
                      placeholder="Opponent team"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.opponent.input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Runs
                    </Label>
                    <Input
                      type="number"
                      value={form.runs}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, runs: e.target.value }))
                      }
                      placeholder="0"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.runs.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Balls Faced
                    </Label>
                    <Input
                      type="number"
                      value={form.ballsFaced}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, ballsFaced: e.target.value }))
                      }
                      placeholder="0"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.balls.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Wickets
                    </Label>
                    <Input
                      type="number"
                      value={form.wickets}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, wickets: e.target.value }))
                      }
                      placeholder="0"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.wickets.input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Catches
                    </Label>
                    <Input
                      type="number"
                      value={form.catches}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, catches: e.target.value }))
                      }
                      placeholder="0"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.catches.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Stumpings
                    </Label>
                    <Input
                      type="number"
                      value={form.stumpings}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, stumpings: e.target.value }))
                      }
                      placeholder="0"
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.stumpings.input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Date
                    </Label>
                    <Input
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, date: e.target.value }))
                      }
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.date.input"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Format
                    </Label>
                    <Select
                      value={form.format}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, format: v as MatchFormat }))
                      }
                    >
                      <SelectTrigger
                        className="mt-1 bg-secondary/30 border-border/40"
                        data-ocid="matches.format.select"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {Object.values(MatchFormat).map((f) => (
                          <SelectItem key={f} value={f}>
                            {f.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                      Match Type
                    </Label>
                    <Select
                      value={form.matchType}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, matchType: v as MatchType }))
                      }
                    >
                      <SelectTrigger
                        className="mt-1 bg-secondary/30 border-border/40"
                        data-ocid="matches.type.select"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {Object.values(MatchType).map((t) => (
                          <SelectItem key={t} value={t}>
                            {TYPE_LABELS[t] ?? t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                    Tournament (optional)
                  </Label>
                  <Select
                    value={form.tournamentId}
                    onValueChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        tournamentId: v === "none" ? "" : v,
                      }))
                    }
                  >
                    <SelectTrigger
                      className="mt-1 bg-secondary/30 border-border/40"
                      data-ocid="matches.tournament.select"
                    >
                      <SelectValue placeholder="No tournament" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="none">No tournament</SelectItem>
                      {tournaments?.map(([id, t]) => (
                        <SelectItem key={id.toString()} value={id.toString()}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={handleSubmit}
                  disabled={recordMatch.isPending}
                  data-ocid="matches.record.submit_button"
                >
                  {recordMatch.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  {recordMatch.isPending ? "Recording..." : "Record Match"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card className="card-glow border-border/40 bg-card">
        <CardHeader>
          <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            All Matches
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div
              className="flex justify-center py-16"
              data-ocid="matches.list.loading_state"
            >
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !matches || matches.length === 0 ? (
            <div
              className="text-center py-16"
              data-ocid="matches.list.empty_state"
            >
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No matches recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto" data-ocid="matches.list.table">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/30 hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs uppercase">
                      Player
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase">
                      Opponent
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase">
                      Format
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase text-right">
                      Runs
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase text-right">
                      Wkts
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase text-right">
                      Catches
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs uppercase">
                      Type
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.map(([id, m], i) => (
                    <motion.tr
                      key={id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-border/20 hover:bg-secondary/20 transition-colors"
                      data-ocid={`matches.list.row.${i + 1}`}
                    >
                      <TableCell className="font-medium">
                        {playerMap.get(m.playerId.toString()) ??
                          `#${m.playerId}`}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {m.opponent}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-xs uppercase ${FORMAT_COLORS[m.format] ?? ""}`}
                        >
                          {m.format}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right stat-value">
                        {Number(m.runs)}
                      </TableCell>
                      <TableCell className="text-right stat-value">
                        {Number(m.wickets)}
                      </TableCell>
                      <TableCell className="text-right stat-value">
                        {Number(m.catches)}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {TYPE_LABELS[m.matchType] ?? m.matchType}
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
