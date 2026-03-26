# Cricket Stats Pro

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Player management: add/edit players with profile info
- Match recording: log match data per player (runs, wickets, catches, etc.)
- Personal stats dashboard: view cumulative and per-match stats for any player
- Tournament module: create a tournament with up to N players, record match results within it
- Tournament leaderboard: rank all players in a tournament by performance score
- Best Cricketer Award: when user requests comparison/ranking, compute and display the award winner with stats breakdown
- Recent match performance view per player

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Player CRUD, Match record CRUD (linked to player), Tournament CRUD with participants and match results, ranking/award computation
2. Frontend: Navigation with tabs/pages: Dashboard, Players, Matches, Tournaments
3. Tournament page: create tournament, add players, record match scores, view ranked leaderboard, trigger Best Cricketer Award
4. Player profile page: personal stats, match history, recent performances
