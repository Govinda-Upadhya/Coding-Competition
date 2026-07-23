import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { base_url } from '../../lib';
import { useNavigate } from 'react-router-dom';
import CompetitionCardParticipant from '../../components/participantCompetition';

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
import CodeEditor from '../../components/editorComponent';
import { useSocketStore } from '../../store/authStore';

type Competition = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  rounds?: number;
};

const ParticipantDashboard = () => {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const connect = useSocketStore((s) => s.connect);
  const [competitionsCompeted, setCompetitionsCompeted] = useState<
    Competition[]
  >([]);
  const { socket } = useSocketStore();
  const [loading, setLoading] = useState(true);
  const handleResult = (data: any) => {
    console.log('🔥 Received result:', data.output);

    if (data.output) {
      setIdeOutput(data.output);
    }

    if (data.results) {
      setIdeOutput(JSON.stringify(data.results, null, 2));
    }
  };
  const [activeTab, setActiveTab] = useState<
    'overview' | 'all' | 'completed' | 'ide'
  >('overview');

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // IDE STATES
  const [ideLanguage, setIdeLanguage] = useState('javascript');

  const [ideCode, setIdeCode] = useState(`function hello() {
  console.log("Hello World");
}

hello();`);

  const [ideOutput, setIdeOutput] = useState('>> Output will appear here');

  const navigate = useNavigate();

  async function handleCreatePartitcipation(competitionId: string) {
    try {
      await axios.post(
        `${base_url}/participant/participateCompetition`,
        { competitonId: competitionId },
        { withCredentials: true },
      );

      navigate(`/participant/competition/${competitionId}`);
    } catch (error) {
      console.log(error);
      alert('cannot enter');
    }
  }

  async function fetchCompetitions() {
    try {
      const res = await axios.get(
        `${base_url}/participant/getAllCompetitions`,
        { withCredentials: true },
      );

      const res2 = await axios.get(
        `${base_url}/participant/competitionParticipated`,
        { withCredentials: true },
      );

      setCompetitions(res.data.data || []);
      setCompetitionsCompeted(res2.data.competition || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (!socket) return;

    console.log('socket works');

    socket.on('execution-result', handleResult);

    return () => {
      socket.off('execution-result', handleResult);
    };
  }, [socket]);

  useEffect(() => {
    if (activeTab == 'ide') {
      connect();
    }
    return () => {};
  }, [activeTab]);

  useEffect(() => {
    fetchCompetitions();
  }, []);

  const displayCompetitions =
    activeTab === 'completed' ? competitionsCompeted : competitions;

  // MOCK GRAPH DATA
  const dailyParticipationData = [
    { day: 'Mon', participated: 2 },
    { day: 'Tue', participated: 1 },
    { day: 'Wed', participated: 3 },
    { day: 'Thu', participated: 0 },
    { day: 'Fri', participated: 4 },
    { day: 'Sat', participated: 2 },
    { day: 'Sun', participated: 1 },
  ];

  const monthlyParticipationData = [
    { month: 'Jan', participated: 12 },
    { month: 'Feb', participated: 18 },
    { month: 'Mar', participated: 10 },
    { month: 'Apr', participated: 22 },
    { month: 'May', participated: 15 },
  ];

  const SidebarContent = () => (
    <>
      <div>
        <h1 className="text-2xl font-bold mb-8 text-gray-800">CodeArena</h1>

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
            onClick={() => setActiveTab('all')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'all'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            All Competitions
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'completed'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            Completed Competitions
          </button>

          <button
            onClick={() => setActiveTab('ide')}
            className={`w-full text-left p-3 rounded-xl transition ${
              activeTab === 'ide'
                ? 'bg-blue-100 text-blue-700 font-semibold'
                : 'hover:bg-gray-100'
            }`}
          >
            IDE Playground
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => navigate('/participant/profile')}
          className="w-full p-3 bg-gray-200 rounded-xl hover:bg-gray-300 transition"
        >
          View Profile
        </button>

        <button
          onClick={async () => {
            try {
              await axios.post(
                `${base_url}/participant/logout`,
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
        {/* MOBILE MENU */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden mb-5 p-2 bg-white rounded-lg shadow"
        >
          ☰
        </button>

        {/* OVERVIEW */}
        {activeTab === 'overview' ? (
          <div className="space-y-8">
            {/* HEADER */}
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                Dashboard Overview
              </h1>

              <p className="text-gray-500 mt-2">
                Track your coding competition performance.
              </p>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">
                  Competitions Participated
                </p>

                <h2 className="text-4xl font-bold mt-3 text-blue-600">
                  {competitionsCompeted.length}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Live Competitions</p>

                <h2 className="text-4xl font-bold mt-3 text-green-600">
                  {competitions.length}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Completed Competitions</p>

                <h2 className="text-4xl font-bold mt-3 text-purple-600">
                  {competitionsCompeted.length}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500 text-sm">Success Rate</p>

                <h2 className="text-4xl font-bold mt-3 text-orange-500">78%</h2>
              </div>
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* DAILY */}
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Daily Participation
                </h2>

                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyParticipationData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="day" />

                      <YAxis />

                      <Tooltip />

                      <Line
                        type="monotone"
                        dataKey="participated"
                        stroke="#2563eb"
                        strokeWidth={4}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* MONTHLY */}
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Monthly Participation
                </h2>

                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyParticipationData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="month" />

                      <YAxis />

                      <Tooltip />

                      <Bar
                        dataKey="participated"
                        fill="#10b981"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* RECENT ACTIVITY */}
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h2 className="text-2xl font-semibold mb-5 text-gray-800">
                Recent Activity
              </h2>

              <div className="space-y-4">
                {competitionsCompeted.slice(0, 5).map((comp) => (
                  <div
                    key={comp.id}
                    className="border rounded-xl p-4 flex justify-between items-center"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {comp.title}
                      </h3>

                      <p className="text-sm text-gray-500">
                        Participated Competition
                      </p>
                    </div>

                    <span className="text-sm text-green-600 font-medium">
                      Completed
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'ide' ? (
          <div className="space-y-6">
            {/* HEADER */}
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                IDE Playground
              </h1>

              <p className="text-gray-500 mt-2">
                Practice and test code instantly.
              </p>
            </div>

            {/* IDE */}
            <div className="bg-[#0b1120] rounded-2xl overflow-hidden border border-gray-800 shadow-sm">
              {/* TOPBAR */}
              <div className="flex justify-between items-center px-5 py-4 border-b border-gray-800 bg-[#111827]">
                <select
                  value={ideLanguage}
                  onChange={(e) => setIdeLanguage(e.target.value)}
                  className="bg-[#1e293b] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm outline-none"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                </select>

                <button
                  onClick={async () => {
                    setIdeOutput('>> Running code...\n✔ Execution successful');
                    console.log(ideLanguage);
                    console.log(ideCode);
                    try {
                      await axios.post(
                        `${base_url}/participant/runCodeIde`,
                        { code: ideCode, language: ideLanguage },
                        { withCredentials: true },
                      );
                    } catch (error) {
                      console.log(error);
                      setIdeOutput('error executing code');
                    }
                  }}
                  className="bg-green-600 hover:bg-green-700 transition text-white px-5 py-2 rounded-lg font-medium"
                >
                  ▶ Run Code
                </button>
              </div>

              {/* EDITOR */}
              <div className="h-[500px] border-b border-gray-800 overflow-hidden">
                <CodeEditor
                  value={ideCode}
                  onChange={setIdeCode}
                  language={ideLanguage}
                  readOnly={false}
                />
              </div>

              {/* OUTPUT */}
              <div>
                <div className="px-5 py-3 bg-[#111827] text-white font-semibold border-b border-gray-800">
                  Output
                </div>

                <div className="bg-black text-green-400 p-5 h-56 overflow-y-auto font-mono text-sm">
                  <pre>{ideOutput}</pre>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* COMPETITIONS */}
            <h1 className="text-3xl font-bold mb-8 text-gray-800">
              {activeTab === 'completed'
                ? 'Completed Competitions'
                : 'Available Competitions'}
            </h1>

            {loading && (
              <p className="text-gray-500 text-sm">Loading competitions...</p>
            )}

            {!loading && displayCompetitions.length === 0 && (
              <p className="text-gray-500 text-sm">
                No competitions available right now.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayCompetitions.map((comp) => (
                <CompetitionCardParticipant
                  key={comp.id}
                  title={comp.title}
                  startTime={comp.startTime}
                  endTime={comp.endTime}
                  onStart={() => handleCreatePartitcipation(comp.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ParticipantDashboard;
