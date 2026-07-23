import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base_url } from '../../lib';
import { Play, Clock } from 'lucide-react';
import { useSocketStore } from '../../store/authStore';

type Test = {
  id: string;
  input: string;
  output: string;
};

type Sample = {
  id: string;
  title: string;
  code: string;
};

type Round = {
  id: string;
  title: string;
  description: string;
  time: string;
  tests: Test[];
  sample: Sample[];
};

type Competition = {
  id: string;
  title: string;
  rounds: Round[];
};

const ParticipantcompetitionDetails = () => {
  const { competitionid } = useParams();
  const navigate = useNavigate();

  const socket = useSocketStore((s) => s.socket);
  const connected = useSocketStore((s) => s.connected);
  const connect = useSocketStore((s) => s.connect);

  const [competition, setCompetition] = useState<Competition | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔥 Leaderboard state
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // ---------------- FETCH ROUNDS ----------------
  async function fetchRounds() {
    try {
      const res = await axios.get(
        `${base_url}/participant/fetchrounds/${competitionid}`,
        { withCredentials: true },
      );
      setCompetition(res.data.data);
    } catch (error) {
      console.log('error fetching rounds', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRounds();
  }, []);

  // ---------------- CONNECT SOCKET ----------------
  useEffect(() => {
    connect();
  }, []);

  // ---------------- JOIN + LISTEN ----------------
  useEffect(() => {
    if (!socket || !competitionid || !connected) return;

    console.log('🚀 joining competition');

    socket.emit('join_competition', competitionid);

    const handler = (data: any[]) => {
      console.log('🔥 Leaderboard:', data);
      setLeaderboard(data);
    };

    socket.on('leaderboard', handler);

    return () => {
      socket.off('leaderboard', handler);
    };
  }, [socket, competitionid, connected]);

  // ---------------- NAVIGATE ----------------
  const handleSolve = (roundId: string) => {
    navigate(`/participant/${competitionid}/round/${roundId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* HEADER + BUTTON */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {competition?.title || 'Competition'}
        </h1>

        <button
          onClick={() => setShowLeaderboard(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          View Leaderboard
        </button>
      </div>

      {/* Loading */}
      {loading && <p className="text-gray-500">Loading rounds...</p>}

      {/* No rounds */}
      {!loading && competition?.rounds.length === 0 && (
        <p className="text-gray-500">No rounds available</p>
      )}

      {/* Rounds */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {competition?.rounds.map((round) => (
          <div
            key={round.id}
            className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-lg transition"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              {round.title}
            </h2>

            <p className="text-sm text-gray-600 mb-3 line-clamp-3">
              {round.description}
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <Clock size={16} />
              <span>{round.time} mins</span>
            </div>

            <button
              onClick={() => handleSolve(round.id)}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
            >
              <Play size={16} />
              Solve Problem
            </button>
          </div>
        ))}
      </div>

      {/* ---------------- LEADERBOARD MODAL ---------------- */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white w-[600px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Leaderboard</h2>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="text-gray-500 hover:text-black"
              >
                ✖
              </button>
            </div>

            {/* List */}
            <div className="space-y-3">
              {leaderboard.length === 0 && (
                <p className="text-gray-500">No data yet</p>
              )}

              {leaderboard.map((user) => (
                <div
                  key={user.userId}
                  className="flex items-center justify-between border p-3 rounded-lg"
                >
                  {/* Left */}
                  <div className="flex items-center gap-3">
                    <img
                      src={user.profile}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="font-semibold">{user.username}</p>
                      <p className="text-sm text-gray-500">Rank #{user.rank}</p>
                    </div>
                  </div>

                  {/* Right */}
                  <div className="text-right text-sm">
                    <p>✅ {user.roundsSolved}</p>
                    <p>⚡ {user.totalAttempts}</p>
                    <p>⏱ {user.totalTimeSeconds}s</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParticipantcompetitionDetails;
