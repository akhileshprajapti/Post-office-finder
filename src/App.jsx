import React from "react";
import "./App.css";
import PincodeSearch from "./Components/PincodeSearch";

export default function App() {
  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Bharat Pincode Finder</h1>
          <p>Find any pincode or post office across India easily.</p>
        </header>
        <PincodeSearch />
      </div>
    </div>
  );
}
