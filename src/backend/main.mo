import Array "mo:core/Array";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Data Types
  type PlayerRole = {
    #batsman;
    #bowler;
    #allrounder;
    #wicketkeeper;
  };

  type MatchFormat = {
    #t20;
    #odi;
    #test;
  };

  type MatchType = {
    #league;
    #knockout;
    #final;
  };

  public type Player = {
    name : Text;
    age : Nat;
    role : PlayerRole;
    team : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  // Persistence
  module Player {
    public func compareById(player1 : (Nat, Player), player2 : (Nat, Player)) : Order.Order {
      Nat.compare(player1.0, player2.0);
    };
  };

  module Match {
    public func compareById(match1 : (Nat, MatchStats), match2 : (Nat, MatchStats)) : Order.Order {
      Nat.compare(match1.0, match2.0);
    };
  };

  module Tournament {
    public func compareById(tournament1 : (Nat, TournamentStats), tournament2 : (Nat, TournamentStats)) : Order.Order {
      Nat.compare(tournament1.0, tournament2.0);
    };
  };

  public type MatchStats = {
    playerId : Nat;
    runs : Nat;
    ballsFaced : Nat;
    wickets : Nat;
    catches : Nat;
    stumpings : Nat;
    date : Time.Time;
    opponent : Text;
    matchType : MatchType;
    format : MatchFormat;
    tournamentId : ?Nat;
  };

  public type TournamentStats = {
    id : Nat;
    name : Text;
    startDate : Time.Time;
    endDate : Time.Time;
    teams : [Text];
    playerIds : [Nat];
  };

  public type PlayerStats = {
    totalRuns : Nat;
    totalWickets : Nat;
    totalMatches : Nat;
    average : Float;
  };

  public type TournamentRanking = {
    playerId : Nat;
    performanceScore : Nat;
  };

  public type AwardWinner = {
    playerId : Nat;
    playerName : Text;
    performanceScore : Nat;
  };

  // State
  var nextPlayerId = 1;
  var nextMatchId = 1;
  var nextTournamentId = 1;

  let players = Map.empty<Nat, Player>();
  let matches = Map.empty<Nat, MatchStats>();
  let tournaments = Map.empty<Nat, TournamentStats>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization (admin role)
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Player Management (CRUD)
  public shared ({ caller }) func createPlayer(name : Text, age : Nat, role : PlayerRole, team : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create players");
    };
    let player : Player = {
      name;
      age;
      role;
      team;
    };
    let playerId = nextPlayerId;
    players.add(playerId, player);
    nextPlayerId += 1;
    playerId;
  };

  public query ({ caller }) func getPlayer(playerId : Nat) : async Player {
    // Public read access - no authorization check needed
    switch (players.get(playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?player) { player };
    };
  };

  public query ({ caller }) func getAllPlayers() : async [(Nat, Player)] {
    // Public read access - no authorization check needed
    players.toArray().sort(Player.compareById);
  };

  public shared ({ caller }) func updatePlayer(playerId : Nat, name : Text, age : Nat, role : PlayerRole, team : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update players");
    };
    switch (players.get(playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?_) {
        let updatedPlayer : Player = {
          name;
          age;
          role;
          team;
        };
        players.add(playerId, updatedPlayer);
      };
    };
  };

  public shared ({ caller }) func deletePlayer(playerId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete players");
    };
    players.remove(playerId);
  };

  // Match Recording
  public shared ({ caller }) func recordMatchStats(stats : MatchStats) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can record match stats");
    };
    // Verify player exists
    switch (players.get(stats.playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?_) {};
    };
    // Verify tournament exists if specified
    switch (stats.tournamentId) {
      case (?tournamentId) {
        switch (tournaments.get(tournamentId)) {
          case (null) { Runtime.trap("Tournament not found") };
          case (?_) {};
        };
      };
      case (null) {};
    };
    let matchId = nextMatchId;
    matches.add(matchId, stats);
    nextMatchId += 1;
    matchId;
  };

  public query ({ caller }) func getMatchStats(matchId : Nat) : async MatchStats {
    // Public read access - no authorization check needed
    switch (matches.get(matchId)) {
      case (null) { Runtime.trap("Match not found") };
      case (?match) { match };
    };
  };

  public query ({ caller }) func getAllMatches() : async [(Nat, MatchStats)] {
    // Public read access - no authorization check needed
    matches.toArray().sort(Match.compareById);
  };

  // Tournament Management
  public shared ({ caller }) func createTournament(name : Text, startDate : Time.Time, endDate : Time.Time, teams : [Text]) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create tournaments");
    };
    let tournamentId = nextTournamentId;
    let tournament : TournamentStats = {
      id = tournamentId;
      name;
      startDate;
      endDate;
      teams;
      playerIds = [];
    };
    tournaments.add(tournamentId, tournament);
    nextTournamentId += 1;
    tournamentId;
  };

  public shared ({ caller }) func addPlayerToTournament(tournamentId : Nat, playerId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add players to tournaments");
    };
    // Verify player exists
    switch (players.get(playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?_) {};
    };
    // Get tournament and add player
    switch (tournaments.get(tournamentId)) {
      case (null) { Runtime.trap("Tournament not found") };
      case (?tournament) {
        let updatedPlayerIds = tournament.playerIds.concat([playerId]);
        let updatedTournament : TournamentStats = {
          id = tournament.id;
          name = tournament.name;
          startDate = tournament.startDate;
          endDate = tournament.endDate;
          teams = tournament.teams;
          playerIds = updatedPlayerIds;
        };
        tournaments.add(tournamentId, updatedTournament);
      };
    };
  };

  public query ({ caller }) func getTournament(tournamentId : Nat) : async TournamentStats {
    // Public read access - no authorization check needed
    switch (tournaments.get(tournamentId)) {
      case (null) { Runtime.trap("Tournament not found") };
      case (?tournament) { tournament };
    };
  };

  public query ({ caller }) func getAllTournaments() : async [(Nat, TournamentStats)] {
    // Public read access - no authorization check needed
    tournaments.toArray().sort(Tournament.compareById);
  };

  // Statistics
  public query ({ caller }) func getPlayerStats(playerId : Nat) : async PlayerStats {
    // Public read access - no authorization check needed
    // Verify player exists
    switch (players.get(playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?_) {};
    };

    let playerMatches = matches.values().toArray().filter(
      func(match) {
        match.playerId == playerId;
      }
    );

    if (playerMatches.size() == 0) {
      return {
        totalRuns = 0;
        totalWickets = 0;
        totalMatches = 0;
        average = 0.0;
      };
    };

    let totalRuns = playerMatches.foldLeft(
      0,
      func(acc, match) { acc + match.runs },
    );

    let totalWickets = playerMatches.foldLeft(
      0,
      func(acc, match) { acc + match.wickets },
    );

    let totalMatches = playerMatches.size();
    let avg = if (totalMatches > 0) {
      totalRuns.toFloat() / totalMatches.toFloat();
    } else { 0.0 };

    {
      totalRuns;
      totalWickets;
      totalMatches;
      average = avg;
    };
  };

  public query ({ caller }) func getTournamentRankings(tournamentId : Nat) : async [TournamentRanking] {
    // Public read access - no authorization check needed
    switch (tournaments.get(tournamentId)) {
      case (null) { Runtime.trap("Tournament not found") };
      case (?tournament) {
        let tournamentMatches = matches.values().toArray().filter(
          func(match) {
            switch (match.tournamentId) {
              case (?tid) { tid == tournamentId };
              case (null) { false };
            };
          }
        );

        // Calculate performance scores for each player
        let playerScores = Map.empty<Nat, Nat>();
        for (match in tournamentMatches.vals()) {
          let currentScore = switch (playerScores.get(match.playerId)) {
            case (?score) { score };
            case (null) { 0 };
          };
          let matchScore = match.runs + (match.wickets * 20) + (match.catches * 10);
          playerScores.add(match.playerId, currentScore + matchScore);
        };

        // Convert to rankings array and sort by score
        let rankings = playerScores.toArray().map(
          func((playerId, score) : (Nat, Nat)) : TournamentRanking {
            { playerId; performanceScore = score };
          }
        );

        rankings.sort(
          func(a : TournamentRanking, b : TournamentRanking) : Order.Order {
            Nat.compare(b.performanceScore, a.performanceScore);
          },
        );
      };
    };
  };

  public shared ({ caller }) func getBestPerformer(tournamentId : Nat) : async ?AwardWinner {
    let rankings = await getTournamentRankings(tournamentId);
    if (rankings.size() == 0) {
      return null;
    };
    let best = rankings[0];
    let playerName = switch (players.get(best.playerId)) {
      case (?player) { player.name };
      case (null) { "Unknown" };
    };
    ?{
      playerId = best.playerId;
      playerName;
      performanceScore = best.performanceScore;
    };
  };

  public query ({ caller }) func getRecentMatches(playerId : Nat, count : Nat) : async [MatchStats] {
    // Public read access - no authorization check needed
    // Verify player exists
    switch (players.get(playerId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?_) {};
    };

    let playerMatches = matches.values().toArray().filter(
      func(match) {
        match.playerId == playerId;
      }
    );

    // Sort by date (most recent first)
    let sortedMatches = playerMatches.sort(
      func(a : MatchStats, b : MatchStats) : Order.Order {
        Int.compare(b.date, a.date);
      },
    );

    // Take first N matches
    let limit = Nat.min(count, sortedMatches.size());
    Array.tabulate(limit, func(i : Nat) : MatchStats { sortedMatches[i] });
  };
};
