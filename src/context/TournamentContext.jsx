import { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { db, firebaseReady } from '../firebase';
import {
  buildLeaderboard,
  createTournament,
  nextRoundFromTournament,
  generateRound,
} from '../utils/tournamentLogic';

const TournamentContext = createContext(null);

const localKey = (uid) => `smashup_tournaments_${uid || 'guest'}`;

const readLocal = (uid) => {
  try {
    const raw = localStorage.getItem(localKey(uid));
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Failed to read local tournaments', error);
    return [];
  }
};

const writeLocal = (uid, data) => {
  try {
    localStorage.setItem(localKey(uid), JSON.stringify(data));
  } catch (error) {
    console.error('Failed to write local tournaments', error);
  }
};

export const TournamentProvider = ({ children }) => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        setTournaments([]);
        return;
      }
      setLoading(true);
      if (firebaseReady && db) {
        try {
          const snapshot = await getDocs(collection(db, 'users', user.uid, 'tournaments'));
          const items = snapshot.docs.map((d) => d.data());
          setTournaments(items);
        } catch (error) {
          console.error('Failed to fetch tournaments, fallback to local', error);
          const local = readLocal(user.uid);
          setTournaments(local);
        } finally {
          setLoading(false);
        }
      } else {
        const local = readLocal(user.uid);
        setTournaments(local);
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const persist = async (items) => {
    if (!user) return;
    setTournaments(items);
    writeLocal(user.uid, items);

    if (firebaseReady && db) {
      try {
        const batchPromises = items.map((item) =>
          setDoc(doc(db, 'users', user.uid, 'tournaments', item.id), item)
        );
        await Promise.all(batchPromises);
      } catch (error) {
        console.error('Failed to sync tournaments to Firestore', error);
      }
    }
  };

  const addTournament = async ({ name, format, players, courts, targetPoints }) => {
    if (!user) throw new Error('Trebuie să fii autentificat');
    const normalizedPlayers = players.map((name, idx) => ({
      id: `${idx}-${crypto.randomUUID()}`,
      name: name.trim(),
    }));
    const tournament = createTournament({
      name,
      format,
      players: normalizedPlayers,
      courts,
      targetPoints,
      ownerId: user.uid,
    });
    await persist([tournament, ...tournaments]);
    return tournament;
  };

  const updateTournament = async (id, updater) => {
    let nextState = [];
    setTournaments((prev) => {
      nextState = prev.map((t) => {
        if (t.id !== id) return t;
        return typeof updater === 'function' ? updater(t) : updater;
      });
      writeLocal(user?.uid, nextState);
      return nextState;
    });

    if (firebaseReady && db && user) {
      try {
        const updated = nextState.find((t) => t.id === id);
        if (updated) {
          await setDoc(doc(db, 'users', user.uid, 'tournaments', updated.id), updated);
        }
      } catch (error) {
        console.error('Failed to sync tournament update', error);
      }
    }
  };

  const saveScores = async (id, roundIndex, matches) => {
    await updateTournament(id, (t) => {
      const updatedRounds = t.rounds.map((round) => {
        if (round.index !== roundIndex) return round;
        return { ...round, matches };
      });
      return { ...t, rounds: updatedRounds };
    });
  };

  const goToNextRound = async (id, matchesWithScores) => {
    await updateTournament(id, (t) => {
      const updatedRounds = t.rounds.map((round, idx) =>
        idx === t.rounds.length - 1
          ? { ...round, matches: matchesWithScores || round.matches, status: 'finished' }
          : round
      );
      const updatedTournament = { ...t, rounds: updatedRounds };
      const nextRound = nextRoundFromTournament(updatedTournament);
      return { ...updatedTournament, rounds: [...updatedRounds, nextRound] };
    });
  };

  const finishTournament = async (id) => {
    await updateTournament(id, (t) => ({
      ...t,
      status: 'finished',
      rounds: t.rounds.map((round, idx) => ({
        ...round,
        status: idx === t.rounds.length - 1 ? 'finished' : round.status,
      })),
    }));
  };

  const updatePlayersBeforeStart = async (id, playerNames) => {
    await updateTournament(id, (t) => {
      const trimmed = playerNames.map((p) => p.trim()).filter(Boolean);
      const minPlayers = t.format === 'mexicano' ? 8 : 4;
      if (trimmed.length < minPlayers || trimmed.length % 2 !== 0) {
        throw new Error(
          t.format === 'mexicano'
            ? 'Mexicano needs at least 8 players and an even number.'
            : 'Add at least 4 players and make sure the number is even.',
        );
      }
      if (trimmed.length > 24) {
        throw new Error('Maximum 24 players to keep rotation balanced.');
      }

      const firstRound = t.rounds[0];
      const scoresExist = firstRound.matches.some(
        (m) => m.score1 !== null || m.score2 !== null,
      );
      if (t.rounds.length > 1 || scoresExist || t.status === 'finished') return t;

      const normalizedPlayers = trimmed.map((name, idx) => ({
        id: `${idx}-${crypto.randomUUID()}`,
        name,
      }));
      const firstMatches = generateRound(
        t.format,
        normalizedPlayers,
        t.courts,
        [],
        [],
      );
      return {
        ...t,
        players: normalizedPlayers,
        rounds: [
          {
            index: 1,
            matches: firstMatches,
            status: 'active',
          },
        ],
        status: 'active',
      };
    });
  };

  const deleteTournament = async (id) => {
    setTournaments((prev) => {
      const filtered = prev.filter((t) => t.id !== id);
      writeLocal(user?.uid, filtered);
      return filtered;
    });

    if (firebaseReady && db && user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'tournaments', id));
      } catch (error) {
        console.error('Failed to delete tournament from Firestore', error);
      }
    }
  };

  const value = {
    tournaments,
    loading,
    addTournament,
    saveScores,
    goToNextRound,
    finishTournament,
    updatePlayersBeforeStart,
    deleteTournament,
    buildLeaderboard,
  };

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
};

export const useTournaments = () => useContext(TournamentContext);
