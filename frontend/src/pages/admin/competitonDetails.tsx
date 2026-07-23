import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { base_url } from '../../lib';
import Button from '../../components/button';
import RoundCard from '../../components/roundcard';

// 🧩 Define Round type (adjust fields based on your schema)
type Round = {
  id: string;
  title: string;
  description: string;
  time: string;
  createdAt?: string;
};

const CompetitonDetails = () => {
  const { id } = useParams<{ id: string }>();
  console.log(id);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const fetchRounds = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${base_url}/admin/fetchRounds/${id}`, // adjust base URL if needed
        { withCredentials: true },
      );

      setRounds(res.data.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch rounds');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (id) fetchRounds();
  }, [id]);

  // 🌀 Loading UI
  if (loading) {
    return (
      <div className="flex justify-center items-center h-40 text-gray-500">
        Loading rounds...
      </div>
    );
  }

  // ❌ Error UI
  if (error) {
    return (
      <div className="flex justify-center items-center h-40 text-red-500">
        {error}
      </div>
    );
  }
  async function deleteRound(id: String) {
    try {
      await axios.delete(`${base_url}/admin/round/${id}/delete`, {
        withCredentials: true,
      });
      alert('deleted successfully');
      fetchRounds();
    } catch (error) {
      console.log('error');
      alert('round couldnt not be deleted');
    }
  }
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Competition Rounds</h1>
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-6">
        <Button
          title="Create Round"
          onClick={() =>
            navigate(`/admin/competitionDetails/${id}/createRound`)
          }
        />

        <Button
          title=" ← Go To Dashboard"
          onClick={() => navigate('/admin/dashboard')}
        />
      </div>
      {rounds.length === 0 ? (
        <p className="text-gray-500">No rounds found</p>
      ) : (
        <div className="space-y-4">
          {rounds.map((round) => (
            <RoundCard
              key={round.id}
              round={round}
              onView={() =>
                navigate(
                  `/admin/competitionDetails/${id}/viewRound/${round.id}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/admin/competitionDetails/${id}/editRound/${round.id}`,
                )
              }
              onDelete={() => deleteRound(round.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CompetitonDetails;
