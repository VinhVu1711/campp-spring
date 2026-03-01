import React from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import Footer from "../components/Footer";
import "../styles/landing.css";

export default function LandingPage(props: { onStart: () => void }) {
  return (
    <div className="lp-page">
      <Navbar onStart={props.onStart} />
      <main className="lp-main">
        <Hero onStart={props.onStart} />
        <Features />
      </main>
      <Footer />
    </div>
  );
}
