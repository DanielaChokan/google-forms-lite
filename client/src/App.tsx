import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import FormBuilder from "./pages/FormBuilder";
import FormFiller from "./pages/FormFiller";
import FormResponses from "./pages/FormResponses";
import Home from "./pages/Home";
import styles from "./App.module.css";

const App: React.FC = () => {
  return (
    <Router>
      <div className={styles.appShell}>
        <nav className={styles.topbar}>
          <div className={styles.brandRow}>
            <div className={styles.logo}>F</div>
            <span className={styles.brandName}>Forms Lite</span>
          </div>
          <div className={styles.navLinks}>
            <Link className={styles.navLink} to="/">
              Home
            </Link>
            <Link className={styles.navCta} to="/forms/new">
              Create Form
            </Link>
          </div>
        </nav>

        <main className={styles.pageWrap}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/forms/new" element={<FormBuilder />} />
            <Route path="/forms/:id/fill" element={<FormFiller />} />
            <Route path="/forms/:id/responses" element={<FormResponses />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;