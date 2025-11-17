import React from "react";
import VolunteerForm from "./components/VolunteerForm";
import "./App.css";

export default function App() {
  return (
    <div className="app-container">
      <header className="header">
        <h1>Volunteer to Help Dogs 🐶</h1>
        <p>Fill out the form below — every bit of help counts.</p>
      </header>
      <VolunteerForm />
    </div>
  );
}