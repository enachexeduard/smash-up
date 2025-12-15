const randomId = () => crypto.randomUUID();

const shuffle = (array) => {
  const clone = [...array];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
};

const pairKey = (pair) => [...pair].sort().join('-');

const allPairs = (players) => {
  const list = [];
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      list.push([players[i].id, players[j].id]);
    }
  }
  return list;
};

export const buildLeaderboard = (players, rounds) => {
  const stats = new Map();
  players.forEach((p) => {
    stats.set(p.id, {
      id: p.id,
      name: p.name,
      points: 0,
      wins: 0,
      ties: 0,
      losses: 0,
      matches: 0,
    });
  });

  rounds.forEach((round) => {
    round.matches.forEach((match) => {
      if (match.score1 === null || match.score2 === null) return;
      const score1 = Number(match.score1);
      const score2 = Number(match.score2);
      match.team1.forEach((pid) => {
        const record = stats.get(pid);
        if (record) {
          record.points += score1;
          record.matches += 1;
        }
      });
      match.team2.forEach((pid) => {
        const record = stats.get(pid);
        if (record) {
          record.points += score2;
          record.matches += 1;
        }
      });

      if (score1 === score2) {
        match.team1.forEach((pid) => {
          const record = stats.get(pid);
          if (record) record.ties += 1;
        });
        match.team2.forEach((pid) => {
          const record = stats.get(pid);
          if (record) record.ties += 1;
        });
        return;
      }
      const team1Won = score1 > score2;
      const winners = team1Won ? match.team1 : match.team2;
      const losers = team1Won ? match.team2 : match.team1;
      winners.forEach((pid) => {
        const record = stats.get(pid);
        if (record) record.wins += 1;
      });
      losers.forEach((pid) => {
        const record = stats.get(pid);
        if (record) record.losses += 1;
      });
    });
  });

  return [...stats.values()].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.ties !== a.ties) return b.ties - a.ties;
    if (a.losses !== b.losses) return a.losses - b.losses;
    return a.name.localeCompare(b.name);
  });
};

const matchesPerRound = (players, courts) => Math.min(courts, Math.floor(players.length / 4));

const generateAmericanoMatches = (players, courts, previousRounds) => {
  const matchesNeeded = matchesPerRound(players, courts);
  if (matchesNeeded === 0) return [];

  const usedPairs = new Set();
  previousRounds.forEach((round) => {
    round.matches.forEach((m) => {
      usedPairs.add(pairKey(m.team1));
      usedPairs.add(pairKey(m.team2));
    });
  });

  const pairs = shuffle(allPairs(players));
  let availablePairs = pairs.filter((p) => !usedPairs.has(pairKey(p)));

  // If we ran out of unseen pairings, allow repeats.
  if (availablePairs.length < matchesNeeded * 2) {
    availablePairs = pairs;
  }

  const matches = [];
  const usedThisRound = new Set();

  while (availablePairs.length && matches.length < matchesNeeded) {
    const pairIndex = availablePairs.findIndex((pair) =>
      pair.every((id) => !usedThisRound.has(id))
    );
    if (pairIndex === -1) break;
    const team1 = availablePairs.splice(pairIndex, 1)[0];
    team1.forEach((id) => usedThisRound.add(id));

    const pairIndex2 = availablePairs.findIndex((pair) =>
      pair.every((id) => !usedThisRound.has(id))
    );
    if (pairIndex2 === -1) {
      team1.forEach((id) => usedThisRound.delete(id));
      break;
    }
    const team2 = availablePairs.splice(pairIndex2, 1)[0];
    team2.forEach((id) => usedThisRound.add(id));

    matches.push({
      id: randomId(),
      court: matches.length + 1,
      team1,
      team2,
      score1: null,
      score2: null,
    });
  }

  return matches;
};

const generateMexicanoMatches = (players, courts, previousRounds, leaderboard) => {
  const matchesNeeded = matchesPerRound(players, courts);
  if (matchesNeeded === 0) return [];

  let pool = [];
  if (!previousRounds.length || !leaderboard.length) {
    pool = shuffle(players);
  } else {
    const sorted = leaderboard.map((p) => players.find((pl) => pl.id === p.id)).filter(Boolean);
    const leftovers = players.filter((p) => !sorted.find((s) => s.id === p.id));
    pool = [...sorted, ...leftovers];
  }

  const matches = [];
  let cursor = 0;
  for (let i = 0; i < matchesNeeded; i += 1) {
    const chunk = pool.slice(cursor, cursor + 4);
    if (chunk.length < 4) break;
    const team1 = [chunk[0].id, chunk[1].id];
    const team2 = [chunk[2].id, chunk[3].id];
    matches.push({
      id: randomId(),
      court: i + 1,
      team1,
      team2,
      score1: null,
      score2: null,
    });
    cursor += 4;
  }

  return matches;
};

export const generateRound = (format, players, courts, previousRounds, leaderboard) => {
  if (format === 'mexicano') {
    return generateMexicanoMatches(players, courts, previousRounds, leaderboard);
  }
  return generateAmericanoMatches(players, courts, previousRounds);
};

export const createTournament = ({ name, format, players, courts, targetPoints, ownerId }) => {
  const firstMatches = generateRound(format, players, courts, [], []);
  if (!firstMatches.length) {
    throw new Error('Ai nevoie de cel puțin 4 jucători pentru primul meci.');
  }

  return {
    id: randomId(),
    name,
    format,
    courts,
    targetPoints,
    players,
    rounds: [
      {
        index: 1,
        matches: firstMatches,
        status: 'active',
      },
    ],
    status: 'active',
    ownerId,
    createdAt: Date.now(),
  };
};

export const nextRoundFromTournament = (tournament) => {
  const leaderboard = buildLeaderboard(tournament.players, tournament.rounds);
  const matches = generateRound(
    tournament.format,
    tournament.players,
    tournament.courts,
    tournament.rounds,
    leaderboard
  );
  return {
    index: tournament.rounds.length + 1,
    matches,
    status: 'active',
  };
};
