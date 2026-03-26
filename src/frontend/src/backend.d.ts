import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Player {
    age: bigint;
    name: string;
    role: PlayerRole;
    team: string;
}
export interface TournamentRanking {
    performanceScore: bigint;
    playerId: bigint;
}
export interface TournamentStats {
    id: bigint;
    playerIds: Array<bigint>;
    teams: Array<string>;
    endDate: Time;
    name: string;
    startDate: Time;
}
export type Time = bigint;
export interface MatchStats {
    matchType: MatchType;
    stumpings: bigint;
    date: Time;
    playerId: bigint;
    runs: bigint;
    wickets: bigint;
    ballsFaced: bigint;
    tournamentId?: bigint;
    catches: bigint;
    opponent: string;
    format: MatchFormat;
}
export interface AwardWinner {
    performanceScore: bigint;
    playerId: bigint;
    playerName: string;
}
export interface UserProfile {
    name: string;
}
export interface PlayerStats {
    totalMatches: bigint;
    totalWickets: bigint;
    average: number;
    totalRuns: bigint;
}
export enum MatchFormat {
    odi = "odi",
    t20 = "t20",
    test = "test"
}
export enum MatchType {
    final_ = "final",
    knockout = "knockout",
    league = "league"
}
export enum PlayerRole {
    bowler = "bowler",
    allrounder = "allrounder",
    wicketkeeper = "wicketkeeper",
    batsman = "batsman"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPlayerToTournament(tournamentId: bigint, playerId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPlayer(name: string, age: bigint, role: PlayerRole, team: string): Promise<bigint>;
    createTournament(name: string, startDate: Time, endDate: Time, teams: Array<string>): Promise<bigint>;
    deletePlayer(playerId: bigint): Promise<void>;
    getAllMatches(): Promise<Array<[bigint, MatchStats]>>;
    getAllPlayers(): Promise<Array<[bigint, Player]>>;
    getAllTournaments(): Promise<Array<[bigint, TournamentStats]>>;
    getBestPerformer(tournamentId: bigint): Promise<AwardWinner | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMatchStats(matchId: bigint): Promise<MatchStats>;
    getPlayer(playerId: bigint): Promise<Player>;
    getPlayerStats(playerId: bigint): Promise<PlayerStats>;
    getRecentMatches(playerId: bigint, count: bigint): Promise<Array<MatchStats>>;
    getTournament(tournamentId: bigint): Promise<TournamentStats>;
    getTournamentRankings(tournamentId: bigint): Promise<Array<TournamentRanking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordMatchStats(stats: MatchStats): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updatePlayer(playerId: bigint, name: string, age: bigint, role: PlayerRole, team: string): Promise<void>;
}
