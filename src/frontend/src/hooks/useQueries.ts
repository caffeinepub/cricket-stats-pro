import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  MatchFormat,
  MatchStats,
  MatchType,
  PlayerRole,
  UserRole,
} from "../backend";
import { useActor } from "./useActor";

export function useAllPlayers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["players"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlayers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlayer(playerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["player", playerId?.toString()],
    queryFn: async () => {
      if (!actor || playerId === null) return null;
      return actor.getPlayer(playerId);
    },
    enabled: !!actor && !isFetching && playerId !== null,
  });
}

export function usePlayerStats(playerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["playerStats", playerId?.toString()],
    queryFn: async () => {
      if (!actor || playerId === null) return null;
      return actor.getPlayerStats(playerId);
    },
    enabled: !!actor && !isFetching && playerId !== null,
  });
}

export function useRecentMatches(playerId: bigint | null, count = 5n) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["recentMatches", playerId?.toString()],
    queryFn: async () => {
      if (!actor || playerId === null) return [];
      return actor.getRecentMatches(playerId, count);
    },
    enabled: !!actor && !isFetching && playerId !== null,
  });
}

export function useAllMatches() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["matches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllTournaments() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tournaments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTournaments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTournamentRankings(tournamentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tournamentRankings", tournamentId?.toString()],
    queryFn: async () => {
      if (!actor || tournamentId === null) return [];
      return actor.getTournamentRankings(tournamentId);
    },
    enabled: !!actor && !isFetching && tournamentId !== null,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "guest";
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePlayer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      age: bigint;
      role: PlayerRole;
      team: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createPlayer(data.name, data.age, data.role, data.team);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["players"] }),
  });
}

export function useDeletePlayer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (playerId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deletePlayer(playerId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["players"] }),
  });
}

export function useRecordMatch() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (stats: MatchStats) => {
      if (!actor) throw new Error("Not connected");
      return actor.recordMatchStats(stats);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["matches"] });
      qc.invalidateQueries({ queryKey: ["recentMatches"] });
      qc.invalidateQueries({ queryKey: ["playerStats"] });
    },
  });
}

export function useCreateTournament() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      startDate: bigint;
      endDate: bigint;
      teams: string[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createTournament(
        data.name,
        data.startDate,
        data.endDate,
        data.teams,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tournaments"] }),
  });
}

export function useAddPlayerToTournament() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { tournamentId: bigint; playerId: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addPlayerToTournament(data.tournamentId, data.playerId);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tournaments"] });
      qc.invalidateQueries({
        queryKey: ["tournamentRankings", vars.tournamentId.toString()],
      });
    },
  });
}

export function useGetBestPerformer() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (tournamentId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.getBestPerformer(tournamentId);
    },
  });
}

export function useAssignUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { user: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Not connected");
      return actor.assignCallerUserRole(data.user, data.role);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userRole"] }),
  });
}
