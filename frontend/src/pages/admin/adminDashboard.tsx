import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import CompetitionCard from '../../components/competition';
import CreateCompetition from '../../components/createCompetion';

import { useAuthStore } from '../../store/authStore';
import { base_url } from '../../lib';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

type Competition = {
  id: string;
  title: string;
  type: 'DSA' | 'CP' | 'DEV';
  startTime: string;
  endTime: string;
  created_at: string;
  creator: string;
};

type MonthlyCompetitionData = {
  month: string;
  competitions: number;
};

type WeeklyParticipationData = {
  day: string;
  users: number;
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const admin = useAuthStore().setAdmin;
  const useAdmin = useAuthStore().admin;

  const [competitions, setCompetitions] = useState<Competition[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'competitions' | 'create'
  >('overview');

  // ANALYTICS STATES
  const [monthlyCompetitionData, setMonthlyCompetitionData] = useState<
    MonthlyCompetitionData[]
  >([]);

  const [weeklyParticipationData, setWeeklyParticipationData] = useState<
    WeeklyParticipationData[]
  >([]);

  const [adminCompetitionCount, setAdminCompetitionCount] = useState(0);

  const [totalCompetitionCount, setTotalCompetitionCount] = useState(0);

  const [activeCompetitions, setActiveCompetitions] = useState(0);

  const [completedCompetitions, setCompletedCompetitions] = useState(0);

  async function fetchAdmin() {
    try {
      const res = await axios.get(`${base_url}/admin/getAdmin`, {
        withCredentials: true,
      });

      const adminInfo = res.data.admin;

      admin({
        id: adminInfo.id,
        email: adminInfo.email,
        username: adminInfo.username,
      });
    } catch (error) {
      console.log(error);
    }
  }

  async function deletCompetition(id: string) {
    try {
      await axios.delete(`${base_url}/admin/deletCompetition/${id}`, {
        withCredentials: true,
      });

      alert('Deleted successfully');

      fetchCompetitions();
    } catch (error) {
      console.log(error);

      alert('Delete not possible');
    }
  }

  async function fetchCompetitions() {
    try {
      setLoading(true);

      setError(null);

      // FETCH COMPETITIONS
      const res = await axios.get(`${base_url}/admin/fetchCompetiton`, {
        withCredentials: true,
      });

      setCompetitions(res.data.data);

      // FETCH ANALYTICS
      const analyticsRes = await axios.get(
        `${base_url}/admin/dashboardAnalytics`,
        {
          withCredentials: true,
        },
      );

      const analytics = analyticsRes.data;

      setMonthlyCompetitionData(analytics.monthlyCompetitionData);

      setWeeklyParticipationData(analytics.weeklyParticipationData);

      setAdminCompetitionCount(analytics.adminCompetitionCount);

      setTotalCompetitionCount(analytics.totalCompetitionCount);

      setActiveCompetitions(analytics.activeCompetitions);

      setCompletedCompetitions(analytics.completedCompetitions);
    } catch (err: any) {
      console.error(err);

      if (err.response) {
        setError(err.response.data?.message || 'Server error');
      } else if (err.request) {
        setError('No response from server');
      } else {
        setError('Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAdmin();

    fetchCompetitions();
  }, []);

  const SidebarContent = () => (
    <>
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-8">CodeArena</h1>

        <div className="space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'overview'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab('competitions')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'competitions'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            Competitions
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'create'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            Create Competition
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => navigate('/admin/profile')}
          className="w-full p-3 bg-gray-200 rounded-xl hover:bg-gray-300 transition"
        >
          View Profile
        </button>

        <button
          onClick={async () => {
            try {
              await axios.post(
                `${base_url}/admin/logout`,
                {},
                { withCredentials: true },
              );

              localStorage.removeItem('token');

              navigate('/');
            } catch (err) {
              console.log(err);
            }
          }}
          className="w-full p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* DESKTOP SIDEBAR */}
      <div className="hidden md:flex w-72 bg-white border-r p-5 flex-col justify-between shadow-sm">
        <SidebarContent />
      </div>

      {/* MOBILE SIDEBAR */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setSidebarOpen(false)}
          />

          <div className="fixed top-0 left-0 h-full w-72 bg-white z-50 p-5 flex flex-col justify-between">
            <div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="mb-5 text-right text-2xl w-full"
              >
                ✕
              </button>

              <SidebarContent />
            </div>
          </div>
        </>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* MOBILE BUTTON */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden mb-5 p-2 bg-white rounded-lg shadow"
        >
          ☰
        </button>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* HEADER */}
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                Welcome back, {useAdmin?.username}
              </h1>

              <p className="text-gray-500 mt-2">
                Manage competitions and monitor platform activity.
              </p>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Your Competitions</p>

                <h2 className="text-4xl font-bold mt-3 text-blue-600">
                  {adminCompetitionCount}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">
                  Total Platform Competitions
                </p>

                <h2 className="text-4xl font-bold mt-3 text-green-600">
                  {totalCompetitionCount}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Active Competitions</p>

                <h2 className="text-4xl font-bold mt-3 text-orange-500">
                  {activeCompetitions}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Completed Competitions</p>

                <h2 className="text-4xl font-bold mt-3 text-purple-600">
                  {completedCompetitions}
                </h2>
              </div>
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* MONTHLY GRAPH */}
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Monthly Competitions
                </h2>

                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyCompetitionData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="month" />

                      <YAxis />

                      <Tooltip />

                      <Bar
                        dataKey="competitions"
                        fill="#2563eb"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* WEEKLY GRAPH */}
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Weekly Participation
                </h2>

                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyParticipationData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="day" />

                      <YAxis />

                      <Tooltip />

                      <Line
                        type="monotone"
                        dataKey="users"
                        stroke="#10b981"
                        strokeWidth={4}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* RECENT COMPETITIONS */}
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                Recent Competitions
              </h2>

              <div className="space-y-4">
                {competitions.slice(0, 5).map((comp) => (
                  <div
                    key={comp.id}
                    className="border rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800">
                        {comp.title}
                      </h3>

                      <p className="text-gray-500 text-sm mt-1">
                        Type: {comp.type}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/admin/competitionDetails/${comp.id}`)
                      }
                      className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      View Competition
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COMPETITIONS */}
        {activeTab === 'competitions' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-800">Competitions</h1>

              <button
                onClick={() => setActiveTab('create')}
                className="px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
              >
                + Create Competition
              </button>
            </div>

            {loading && (
              <p className="text-gray-500">Loading competitions...</p>
            )}

            {error && <p className="text-red-500">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {competitions.map((comp) => (
                <CompetitionCard
                  key={comp.id}
                  title={comp.title}
                  startTime={new Date(comp.startTime).toLocaleString()}
                  endTime={new Date(comp.endTime).toLocaleString()}
                  onView={() =>
                    navigate(`/admin/competitionDetails/${comp.id}`)
                  }
                  onDelete={() => deletCompetition(comp.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* CREATE */}
        {activeTab === 'create' && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800">
                Create Competition
              </h1>

              <p className="text-gray-500 mt-2">
                Setup a new coding competition for users.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <CreateCompetition />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
