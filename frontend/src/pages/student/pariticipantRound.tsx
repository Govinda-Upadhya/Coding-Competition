import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CodeEditor from '../../components/editorComponent';
import axios from 'axios';
import { base_url } from '../../lib';
import { useSocketStore } from '../../store/authStore';

type RoundType = {
  id: string;
  title: string;
  description: string;
  pictures: string[];
  time: string;
  created_at: string;
  sample: { title: string; code: string }[];
  tests: { input: string; output: string }[];
};

const PariticipantRound: React.FC = () => {
  const { roundId, competitionid } = useParams();
  const { socket } = useSocketStore();

  const [round, setRound] = useState<RoundType | null>(null);
  const [code, setCode] = useState('// write your code here');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState('>> Output will appear here');
  const [loading, setLoading] = useState(true);

  // 🔥 TIMER STATE
  const [timeLeft, setTimeLeft] = useState(0);

  // 🔥 FORMAT TIMER
  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // 🔥 Fetch round details
  async function fetchRoundDetails() {
    try {
      const res = await axios.get(
        `${base_url}/participant/fetchroundsdetails/${roundId}`,
        { withCredentials: true },
      );

      const data = res.data.data;

      console.log(data);

      setRound(data);

      // default starter code
      if (data.sample?.length > 0) {
        setCode(data.sample[0].code);
      }

      // 🔥 parse time like "5 min"
      const match = data.time.match(/\d+/);

      if (match) {
        const minutes = parseInt(match[0], 10);
        setTimeLeft(minutes * 60);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRoundDetails();
  }, [roundId]);

  // 🔥 TIMER COUNTDOWN
  useEffect(() => {
    if (timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  // 🔥 AUTO SUBMIT WHEN TIME ENDS
  useEffect(() => {
    if (timeLeft === 0 && round) {
      console.log('⏰ Time up! Auto submitting...');
      handleSubmit();
    }
  }, [timeLeft]);

  // 🔥 SOCKET LISTENERS
  useEffect(() => {
    if (!socket) return;

    const handleResult = (data: any) => {
      console.log('🔥 Received result:', data);

      if (data.output) {
        setOutput(data.output);
        
      }

      if (data.results) {
        setOutput(JSON.stringify(data.results, null, 2));
      }
    };

    const handleTest = (data: any) => {
      setOutput(data.status);
    };

    socket.on('execution-result', handleResult);
    socket.on('test-result', handleTest);

    socket.on('leaderboard', (data) => {
      console.log('Leaderboard:', data);
    });

    return () => {
      socket.off('execution-result', handleResult);
      socket.off('test-result', handleTest);
    };
  }, [socket]);

  // ▶️ RUN CODE
  const handleRun = async () => {
    setOutput('>> Running code...');

    try {
      await axios.post(
        `${base_url}/participant/runCode`,
        { code, roundId, language },
        { withCredentials: true },
      );
    } catch (error) {
      console.log(error);
      setOutput('❌ Error running code');
    }
  };

  // 🚀 SUBMIT CODE
  const handleSubmit = async () => {
    setOutput('>> Submitting code...');

    try {
      await axios.post(
        `${base_url}/participant/evaluateCode`,
        { code, roundId, language, competitionid },
        { withCredentials: true },
      );
    } catch (error) {
      console.log(error);
      setOutput('❌ Error submitting code');
    }
  };

  if (loading) {
    return <div className="p-6">Loading problem...</div>;
  }

  if (!round) {
    return <div className="p-6">Round not found</div>;
  }

  return (
    <div className="h-screen flex overflow-hidden">
      {/* LEFT PANEL */}
      <div className="w-1/2 border-r overflow-y-auto p-6 bg-gray-50">
        <h1 className="text-2xl font-bold mb-2">{round.title}</h1>

        {/* 🔥 TIMER */}
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-black text-green-400 px-3 py-1 rounded-md font-mono text-sm">
            ⏱ {formatTime(timeLeft)}
          </div>

          {timeLeft <= 60 && timeLeft > 0 && (
            <span className="text-red-500 text-xs font-semibold animate-pulse">
              Ending Soon
            </span>
          )}
        </div>

        {/* DESCRIPTION */}
        <div className="prose max-w-none text-sm">{round.description}</div>

        {/* IMAGES */}
        {round.pictures?.length > 0 && (
          <div className="mt-4 space-y-2">
            {round.pictures.map((pic, idx) => (
              <img
                key={idx}
                src={pic}
                className="w-100 h-100 object-cover rounded-lg border"
              />
            ))}
          </div>
        )}

        {/* SAMPLE CODE SELECTOR */}
        {round.sample?.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-2">Starter Code</h2>

            <div className="flex gap-2 flex-wrap">
              {round.sample.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setCode(s.code)}
                  className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
                >
                  {s.title || `Code ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TEST CASES */}
        {round.tests?.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-2">Sample Test Cases</h2>

            <div className="space-y-2 text-sm">
              {round.tests.map((t, idx) => (
                <div
                  key={idx}
                  className="border rounded p-2 bg-white font-mono"
                >
                  <p>
                    <strong>Input:</strong> {t.input}
                  </p>

                  <p>
                    <strong>Output:</strong> {t.output}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANEL */}
      <div className="w-1/2 flex flex-col">
        {/* HEADER */}
        <div className="flex justify-between items-center p-3 border-b bg-white">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="border px-2 py-1 rounded text-sm"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
          </select>

          <div className="flex gap-2">
            <button
              onClick={handleRun}
              className="bg-green-600 text-white px-3 py-1 rounded text-sm"
            >
              Run
            </button>

            <button
              onClick={handleSubmit}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
            >
              Submit
            </button>
          </div>
        </div>

        {/* CODE EDITOR */}
        <div className="flex-1">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            readOnly={false}
          />
        </div>

        {/* TERMINAL */}
        <div className="h-40 bg-black text-green-400 p-3 font-mono text-sm overflow-y-auto">
          <pre>{output}</pre>
        </div>
      </div>
    </div>
  );
};

export default PariticipantRound;
