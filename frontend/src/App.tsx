import { useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/home';
import AdminRegister from './pages/admin/adminRegister';
import AdminSignIn from './pages/admin/adminSignIn';
import AdminDashboard from './pages/admin/adminDashboard';
import CompetitonDetails from './pages/admin/competitonDetails';
import CreateRounds from './pages/admin/createRounds';
import ViewRound from './pages/admin/viewRound';
import EditRound from './pages/admin/editRound';
import ParticipantRegister from './pages/student/participantRegister';
import ParticipantSignIn from './pages/student/participantSignin';
import ParticipantDashboard from './pages/student/participantDashboard';
import ParticipantcompetitionDetails from './pages/student/participantcompetitionDetails';
import PariticipantRound from './pages/student/pariticipantRound';
import Navbar from './components/navbar';
import Footer from './components/footer';
import ParticipantProfile from './pages/student/participantProfile';
import AdminProfile from './pages/admin/adminProfile';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen flex flex-col">
      {/* NAVBAR */}
      <Navbar />

      {/* MAIN CONTENT */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/admin">
            <Route path="signUp" element={<AdminRegister />} />
            <Route path="signIn" element={<AdminSignIn />} />
            <Route path="dashboard" element={<AdminDashboard />} />
          </Route>

          <Route
            path="admin/competitionDetails/:id"
            element={<CompetitonDetails />}
          />

          <Route
            path="admin/competitionDetails/:id/createRound"
            element={<CreateRounds />}
          />

          <Route
            path="admin/competitionDetails/:competitionId/viewRound/:roundId"
            element={<ViewRound />}
          />
          <Route path="admin/profile" element={<AdminProfile />} />
          <Route
            path="admin/competitionDetails/:competitionId/editRound/:roundId"
            element={<EditRound />}
          />

          <Route path="/participant">
            <Route path="signUp" element={<ParticipantRegister />} />

            <Route path="signIn" element={<ParticipantSignIn />} />

            <Route path="dashboard" element={<ParticipantDashboard />} />

            <Route path="profile" element={<ParticipantProfile />} />

            <Route
              path="competition/:competitionid"
              element={<ParticipantcompetitionDetails />}
            />

            <Route
              path=":competitionid/round/:roundId"
              element={<PariticipantRound />}
            />
          </Route>
        </Routes>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

export default App;
