import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { base_url } from '../../lib';

type Participant = {
  id: string;
  username: string;
  email: string;
  profile: string;
  created_at: string;
  googleId?: string;
};

const ParticipantProfile = () => {
  const [participant, setParticipant] = useState<Participant | null>(null);

  const [loading, setLoading] = useState(true);

  async function fetchProfile() {
    try {
      const res = await axios.get(`${base_url}/participant/profile`, {
        withCredentials: true,
      });

      setParticipant(res.data.participant);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500 text-lg">Loading profile...</p>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-red-500 text-lg">Failed to load profile</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          {/* TOP BANNER */}
          <div className="h-48 bg-gradient-to-r from-blue-500 to-indigo-600" />

          {/* PROFILE SECTION */}
          <div className="px-8 pb-8">
            {/* PROFILE IMAGE */}
            <div className="-mt-20 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="flex flex-col md:flex-row md:items-end gap-6">
                <img
                  src={participant.profile}
                  alt="profile"
                  className="w-40 h-40 rounded-full border-8 border-white object-cover shadow-lg bg-white"
                />

                <div className="pb-2">
                  <h1 className="text-4xl font-bold text-gray-800">
                    {participant.username}
                  </h1>

                  <p className="text-gray-500 mt-2 text-lg">
                    Competitive Programmer
                  </p>
                </div>
              </div>
            </div>

            {/* DETAILS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
              {/* EMAIL */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Email Address</p>

                <h2 className="text-lg font-semibold text-gray-800 break-all">
                  {participant.email}
                </h2>
              </div>

              {/* USERNAME */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Username</p>

                <h2 className="text-lg font-semibold text-gray-800">
                  @{participant.username}
                </h2>
              </div>

              {/* ACCOUNT ID */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Account ID</p>

                <h2 className="text-lg font-semibold text-gray-800 break-all">
                  {participant.id}
                </h2>
              </div>

              {/* LOGIN TYPE */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Login Provider</p>

                <h2 className="text-lg font-semibold text-gray-800">
                  {participant.googleId
                    ? 'Google Authentication'
                    : 'Email & Password'}
                </h2>
              </div>

              {/* JOIN DATE */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Joined On</p>

                <h2 className="text-lg font-semibold text-gray-800">
                  {new Date(participant.created_at).toLocaleDateString()}
                </h2>
              </div>

              {/* ACCOUNT STATUS */}
              <div className="bg-gray-50 rounded-2xl p-5 border">
                <p className="text-sm text-gray-500 mb-2">Account Status</p>

                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />

                  <h2 className="text-lg font-semibold text-gray-800">
                    Active
                  </h2>
                </div>
              </div>
            </div>

            {/* ABOUT SECTION */}
            <div className="mt-10 bg-white border rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">About</h2>

              <p className="text-gray-600 leading-7">
                Passionate competitive programmer participating in coding
                contests and improving problem solving skills through CodeArena
                competitions.
              </p>
            </div>

            {/* STATS SECTION */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10">
              <div className="bg-blue-50 rounded-2xl p-6 text-center border border-blue-100">
                <h2 className="text-4xl font-bold text-blue-600">25</h2>

                <p className="text-gray-600 mt-2">Competitions Joined</p>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 text-center border border-green-100">
                <h2 className="text-4xl font-bold text-green-600">18</h2>

                <p className="text-gray-600 mt-2">Problems Solved</p>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 text-center border border-purple-100">
                <h2 className="text-4xl font-bold text-purple-600">#142</h2>

                <p className="text-gray-600 mt-2">Global Rank</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParticipantProfile;
