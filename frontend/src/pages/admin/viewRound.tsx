import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CodeEditor from '../../components/editorComponent';
import axios from 'axios';
import { base_url } from '../../lib';

type RoundType = {
  id: string;
  title: string;
  description: string;
  pictures: string[];
  time: string;
  created_at: string;
  competition: {
    id: string;
    title: string;
  };
  sample: { title: string; code: string }[];
  tests: { input: string; output: string }[];
};

const ViewRound: React.FC = () => {
  const { competitionId, roundId } = useParams();

  const [round, setRound] = useState<RoundType | null>(null);
  const [code, setCode] = useState('// write your code here');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState('>> Output will appear here');

  const handleRun = async () => {
    console.log('running data');
    console.log('submitted code', code);
    console.log('round id', roundId);
    console.log('language', language);
    try {
      const res = await axios.post(
        `${base_url}/participant/runCode`,
        { code, roundId, language },
        { withCredentials: true },
      );
    } catch (error) {
      console.log(error);
    }
  };
  // 🔥 Fetch round details
  async function fetchRoundDetails() {
    try {
      const res = await axios.get(
        `${base_url}/admin/fetchRoundDetails/${roundId}`,
        { withCredentials: true },
      );

      const data = res.data.data;
      setRound(data);

      // 🧠 Load first sample code into editor
      if (data.sample?.length > 0) {
        setCode(data.sample[0].code);
      }
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetchRoundDetails();
  }, [roundId]);

  // ⏳ Loading state
  if (!round) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="h-screen flex overflow-hidden">
      {/* LEFT PANEL */}
      <div className="w-1/2 border-r overflow-y-auto p-6 bg-gray-50">
        <h1 className="text-2xl font-bold mb-2">{round.title}</h1>
        <p className="text-sm text-gray-500 mb-4">
          Created: {new Date(round.created_at).toLocaleString()}
        </p>
        <p className="text-sm text-blue-600 font-medium mb-4">⏱ {round.time}</p>
        {/* Description */}
        <div className="prose max-w-none text-sm">{round.description}</div>
        {/* Images */}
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
        {/* Sample Test Cases */}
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

        {/* Sample Codes List
        {round.sample?.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-2">Sample Codes</h2>
            <div className="space-y-2">
              {round.sample.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setCode(s.code)}
                  className="block w-full text-left px-3 py-2 border rounded hover:bg-gray-100 text-sm"
                >
                  {s.title || `Sample ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        )} */}
        {/* Metadata */}
        <div className="mt-6 text-xs text-gray-400">
          <p>ID: {round.id}</p>
          <p>Competition: {round.competition?.title}</p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-1/2 flex flex-col">
        {/* Editor Header */}
        <div className="flex justify-between items-center p-3 border-b bg-white">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="border px-2 py-1 rounded text-sm"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="json">JSON</option>
          </select>
        </div>

        {/* Monaco Editor */}
        <div className="flex-1">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            readOnly={true}
            height="800px"
          />
        </div>
      </div>
    </div>
  );
};

export default ViewRound;
