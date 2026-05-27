import React, { useState, useEffect } from "react";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import EventDetailPage from "./pages/EventDetailPage";
import OrganizerDashboardPage from "./pages/OrganizerDashboardPage";
import OrganizerRoute from "./components/OrganizerRoute";
import MyTicketsPage from "./pages/MyTicketsPage";
import ManageEventPage from "./pages/ManageEventPage";
import CreateEventPage from "./pages/CreateEventPage";
import EditEventPage from "./pages/EditEventPage";
import Footer from "./components/footer";

function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/")
      .then((res) => res.text())
      .then((data) => setMessage(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <Router>
      <Navbar />
      <main style={{ padding: "2rem" }}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/event/:id" element={<EventDetailPage />} />

          {/* Protected Routes */}
          <Route
            path="/organizer-dashboard"
            element={<OrganizerDashboardPage />}
          />
          <Route path="/my-tickets" element={<MyTicketsPage />} />

          {/* Organizer protected Route */}
          <Route element={<OrganizerRoute/>}>
             <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />

             <Route path="/organizer/event/:eventId/manage" element={<ManageEventPage/>} />

             <Route path="/organizer/event/create" element={<CreateEventPage />} />

             <Route path="/organizer/event/:eventId/edit" element={<EditEventPage/>}/>

             <Route path="/organizer/event/:eventId/detail" element={<EventDetailPage />} />
          </Route>


        </Routes>
      </main>
      <Footer/>
    </Router>
  );
}

export default App;
