import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import './App.css';

function App() {
  const [topics, setTopics] = useState([]);
  const [activeTopic, setActiveTopic] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch buttons from port 5001
    axios.get('https://sanaafroze.pythonanywhere.com/api/topics')
      .then(res => setTopics(res.data))
      .catch(err => {
        console.error(err);
        setError("Could not connect to backend or database.");
      });
  }, []);

  const loadReport = async (topicName) => {
    setActiveTopic(topicName);
    setLoading(true);
    setReportData(null);
    setError(null);
    try {
      const res = await axios.post('https://sanaafroze.pythonanywhere.com/api/analyze', { topic: topicName });
      setReportData(typeof res.data === 'string' ? JSON.parse(res.data) : res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load report data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <header className="top-nav">
        <h1 className="logo">Media<span className="accent">Truth</span></h1>
        <div className="topic-buttons">
          {topics.length === 0 && !error && <span className="no-data-msg">No topics found in the database.</span>}
          {error && <span className="error-msg">{error}</span>}
          {topics.map((t, idx) => (
            <button 
              key={idx} 
              className={`nav-btn ${activeTopic === t ? 'active' : ''}`}
              onClick={() => loadReport(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="content-area">
        {!activeTopic && !loading && !error && (
          <div className="welcome-msg">Select a topic from the archive above to view the report.</div>
        )}

        {loading && <div className="loader">Loading Archive Data...</div>}

        {reportData && reportData.analysis && (
          <motion.div className="report-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            
            {/* Header Section */}
            <div className="report-header">
              <div className="header-left">
                <h2>Executive Summary: {reportData.metadata.topic}</h2>
                <div className="date-badge">
                  📅 {reportData.metadata.from_date || "N/A"} to {reportData.metadata.to_date || "N/A"}
                </div>
              </div>
              <button className="save-btn disabled" disabled>💾 Saved to Archive</button>
            </div>

            {/* Grid Section */}
            <div className="grid-2">
              <div className="card adv-col">
                <h3 className="green-text">Advantages</h3>
                {reportData.analysis.advantages.map((item, idx) => (
                  <div key={idx} className="point-item">
                    <h4>{item.heading}</h4>
                    <p>{item.context}</p>
                    <CitationList names={item.cited_sources} />
                  </div>
                ))}
              </div>
              
              <div className="card dis-col">
                <h3 className="red-text">Disadvantages</h3>
                {reportData.analysis.disadvantages.map((item, idx) => (
                  <div key={idx} className="point-item">
                    <h4>{item.heading}</h4>
                    <p>{item.context}</p>
                    <CitationList names={item.cited_sources} />
                  </div>
                ))}
              </div>
            </div>

            {/* Spectrum Section */}
            <div className="spectrum-section">
              <h2 className="section-title">Political Spectrum Analysis</h2>
              <div className="spectrum-list">
                <SpectrumRow label="Extreme Left" data={reportData.analysis.perspectives.extreme_left} />
                <SpectrumRow label="Left Leaning" data={reportData.analysis.perspectives.left_leaning} />
                <SpectrumRow label="Neutral" data={reportData.analysis.perspectives.neutral} />
                <SpectrumRow label="Right Leaning" data={reportData.analysis.perspectives.right_leaning} />
                <SpectrumRow label="Extreme Right" data={reportData.analysis.perspectives.extreme_right} />
              </div>
            </div>

          </motion.div>
        )}
      </main>
    </div>
  );
}

const CitationList = ({ names }) => {
    if (!names || names.length === 0) return null;
    return (
      <div className="citations-wrapper">
        {names.map((sourceObj, i) => {
          const nameStr = typeof sourceObj === 'object' ? sourceObj.name : sourceObj;
          const urlStr = typeof sourceObj === 'object' ? sourceObj.url : null;
          return (
            <span key={i} className="cite-tag">
                {urlStr ? <a href={urlStr} target="_blank" rel="noreferrer">{nameStr}</a> : nameStr}
            </span>
          );
        })}
      </div>
    );
};

const SpectrumRow = ({ label, data }) => {
  if (!data) return null;
  return (
    <div className="spec-row">
      <div className="spec-label">{label.toUpperCase()}</div>
      <div className="spec-content">
        <h4>{data.subheading}</h4>
        <p>{data.text}</p>
      </div>
    </div>
  );
};

export default App;