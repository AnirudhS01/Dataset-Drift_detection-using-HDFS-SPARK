import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data
  const [datasets, setDatasets] = useState([]);
  const [driftJobs, setDriftJobs] = useState([]);

  const fetchDatasets = () => {
    fetch('/api/datasets')
      .then(res => res.json())
      .then(data => setDatasets(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchDatasets();
  }, [activeTab]);
  
  // State for LLM / Analytics tab
  const [reference, setReference] = useState('loan_data_2023.csv');
  const [target, setTarget] = useState('loan_data_2024.csv');
  const [llmBackend, setLlmBackend] = useState('gemini-2.5-flash');
  const [isComputing, setIsComputing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [driftMetrics, setDriftMetrics] = useState([]);
  const [lastScore, setLastScore] = useState(null);
  const [lastJobId, setLastJobId] = useState(null);
  
  // State for LLM Summary
  const [driftResultsList, setDriftResultsList] = useState([]);
  const [selectedResult, setSelectedResult] = useState('');
  const [llmReport, setLlmReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (activeTab === 'llm-summary') {
      fetch('/api/drift-results')
        .then(res => res.json())
        .then(data => {
            setDriftResultsList(data);
            if (data.length > 0 && !selectedResult) setSelectedResult(data[0]);
        })
        .catch(err => console.error(err));
    }
  }, [activeTab]);

  const generateReport = () => {
    if (!selectedResult) return;
    setIsGenerating(true);
    setLlmReport(null);
    fetch('/api/generate-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: selectedResult, model: llmBackend })
    })
    .then(res => res.json())
    .then(data => {
        setIsGenerating(false);
        if (data.error) alert("Error generating report: " + data.error);
        else setLlmReport(data.explanation);
    })
    .catch(err => {
        setIsGenerating(false);
        alert("Failed to communicate with API.");
    });
  };

  // State for Upload tab
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    fetch('/api/upload-dataset', {
      method: 'POST',
      body: formData
    })
    .then(res => res.json())
    .then(data => {
      setIsUploading(false);
      alert(data.message || "Dataset uploaded.");
      fetchDatasets();
    })
    .catch(err => {
      setIsUploading(false);
      alert("Error securely uploading to HDFS");
    });
  };

  const computeDrift = () => {
    setIsComputing(true);
    setShowResults(false);
    
    fetch('/api/compute-drift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference, target })
    })
    .then(res => res.json())
    .then(data => {
      setIsComputing(false);
      if (data.status === 'Failed') {
         alert("Job failed. Check backend logs.");
         return;
      }
      setDriftMetrics(data.metrics || []);
      setLastScore(data.score);
      setLastJobId(data.id);
      setDriftJobs(prev => [{
        id: data.id, ref: reference, target: target, score: data.score, status: data.status, time: 'Live', date: 'Just now'
      }, ...prev]);
      setShowResults(true);
    })
    .catch(err => {
       setIsComputing(false);
       alert("Error dispatching PySpark job.");
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Dataset Drift Detection Dashboard</h1>
                <p className="page-subtitle">Real-time overview of your datasets, model drift logs, and execution diagnostics.</p>
              </div>
              <button className="btn btn-outline" onClick={fetchDatasets} style={{ border: '1px solid var(--color-border)', backgroundColor: 'white' }}>
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                Refresh Data
              </button>
            </div>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-card-header">
                  <span>Available Datasets</span>
                  <svg width="16" height="16" fill="none" stroke="var(--color-primary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                </div>
                <div className="stat-value">{datasets.length}</div>
                <div className="stat-subline">Synchronized Datasets</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-card-header">
                  <span>Diagnostics Run</span>
                  <svg width="16" height="16" fill="none" stroke="var(--color-secondary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                </div>
                <div className="stat-value">{driftJobs.length}</div>
                <div className="stat-subline">PySpark Execution Logs</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-header">
                  <span>Anomalies Detected</span>
                  <svg width="16" height="16" fill="none" stroke="var(--color-tertiary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                </div>
                <div className="stat-value" style={{color: driftJobs.some(j => j.status === 'Anomalous') ? 'var(--color-accent)' : 'inherit'}}>{driftJobs.filter(j => j.status === 'Anomalous').length}</div>
                <div className="stat-subline">Flagged Drift Events</div>
              </div>
            </div>

            <div className="dashboard-layout">
              <div className="card full-width">
                <div className="card-title">
                  <div className="card-title-left">
                    <span className="card-title-icon"><svg fill="none" stroke="var(--color-secondary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg></span>
                    Recent Spark Drift Diagnostics
                  </div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Comparisons (Ref → Target)</th>
                      <th>Drift Score</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {driftJobs.length === 0 && (
                      <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)'}}>No drift diagnostics run yet. Configure a job in the PySpark Diagnostics tab.</td></tr>
                    )}
                    {driftJobs.map(job => (
                      <tr key={job.id}>
                        <td style={{fontFamily: 'monospace'}}>{job.id}</td>
                        <td>
                           <div style={{display: 'flex', flexDirection: 'column', gap: '2px'}}>
                             <span style={{fontSize: '0.75rem', color: 'var(--color-text-muted)'}}>{job.ref}</span>
                             <span>{job.target}</span>
                           </div>
                        </td>
                        <td>{job.score ? <strong style={{color: job.score > 0.3 ? 'var(--color-accent)' : 'var(--color-text-main)'}}>{job.score.toFixed(2)}</strong> : '-'}</td>
                        <td>{job.time}</td>
                        <td>
                          {job.status === 'Complete' && <span className="badge badge-success">Passed</span>}
                          {job.status === 'Anomalous' && <span className="badge badge-warning">Anomalous</span>}
                          {job.status === 'Failed' && <span className="badge badge-danger">Failed</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );

      case 'upload':
        return (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">HDFS Ingestion & Catalog</h1>
                <p className="page-subtitle">Add blobs and structural sets. Files automatically versioned upon upload.</p>
              </div>
            </div>

            <div className="dashboard-layout">
              <div className="card full-width" style={{display: 'flex', alignItems: 'center', gap: '2rem'}}>
                <div style={{ flex: 1 }}>
                  <label className="upload-area">
                    <div className="upload-icon">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                    </div>
                    <div className="upload-text">Drag CSV block here to ingest</div>
                    <div className="upload-subtext">Max payload: 2GB per transaction</div>
                    <input type="file" style={{ display: 'none' }} accept=".csv" onChange={handleUpload} />
                  </label>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '0.9rem', marginTop: 0, color: 'var(--color-text-muted)' }}>Distribution Target</h3>
                  <div style={{fontFamily: 'monospace', fontSize: '1rem', background: 'var(--color-bg-base)', padding: '0.75rem', borderRadius: '4px', marginBottom: '1.25rem'}}>
                     hdfs://namenode:9000/datasets/
                  </div>
                  <button className="btn btn-primary" onClick={handleUpload} disabled={isUploading} style={{width: '100%', padding: '0.75rem'}}>
                    {isUploading ? 'Streaming to nodes...' : 'Initialize Secure Upload'}
                  </button>
                </div>
              </div>

              <div className="card full-width">
                <div className="card-title">
                  <div className="card-title-left">
                    <span className="card-title-icon"><svg fill="none" stroke="var(--color-secondary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg></span>
                    Indexed Data Blocks
                  </div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>HDFS Path / Entity</th>
                      <th>Ingested Timestamp</th>
                      <th>Byte Size</th>
                      <th>Records Validated</th>
                      <th>State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datasets.map(d => (
                      <tr key={d.id}>
                        <td><span className="code-chunk">{d.name}</span></td>
                        <td>{d.date}</td>
                        <td>{d.size}</td>
                        <td>{d.records}</td>
                        <td>
                           {d.status === 'Indexed' ? <span className="badge badge-success">Available</span> : <span className="badge badge-warning">Processing</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );

      case 'llm':
        return (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">PySpark & Generative Analytics</h1>
                <p className="page-subtitle">Launch distributed map-reduce jobs and parse dense numerical outputs via LLM.</p>
              </div>
            </div>

            <div className="dashboard-layout">
              <div className="card" style={{gridColumn: '1 / 2'}}>
                <div className="card-title">Job Configuration Parameters</div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Reference Baseline (T0)</label>
                    <select className="form-select" value={reference} onChange={e => setReference(e.target.value)}>
                      {datasets.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Target Execution (T1)</label>
                    <select className="form-select" value={target} onChange={e => setTarget(e.target.value)}>
                      {datasets.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Analytics Strategy Pipeline</label>
                    <select className="form-select">
                      <option>Standard Distribution Drift</option>
                      <option>Fast Profile (Mean/Var only)</option>
                      <option>Deep Feature Correlation</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '1rem' }}>
                  <button className="btn btn-primary" onClick={computeDrift} disabled={isComputing}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    {isComputing ? 'Contextualizing Job via YARN...' : 'Dispatch PySpark Job'}
                  </button>
                </div>
              </div>

              <div className="card" style={{gridColumn: '2 / 3'}}>
                 <div className="card-title">
                   <div className="card-title-left">
                     <span className="card-title-icon"><svg fill="none" stroke="var(--color-primary)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></span>
                     Cluster Provisioning Details
                   </div>
                 </div>
                 <div style={{fontSize: '0.85rem', color: 'var(--color-text-main)'}}>
                    <div className="flex-between" style={{padding: '0.4rem 0', borderBottom: '1px solid var(--color-border)'}}><span>Cluster Master</span> <strong style={{fontFamily:'monospace'}}>local[*]</strong></div>
                    <div className="flex-between" style={{padding: '0.4rem 0', borderBottom: '1px solid var(--color-border)'}}><span>Driver Memory Allocation</span> <strong>2G</strong></div>
                    <div className="flex-between" style={{padding: '0.4rem 0'}}><span>Data Store</span> <strong style={{color: 'var(--color-primary)', fontFamily:'monospace'}}>hdfs://namenode:9000</strong></div>
                 </div>
              </div>

              {showResults && (
                <div className="card full-width" style={{marginTop: '0.5rem'}}>
                  <div className="card-title">
                    <div className="card-title-left">
                      Execution Report: <span className="code-chunk">{reference}</span> <span style={{margin:'0 0.25rem', color: 'var(--color-text-muted)'}}>↔</span> <span className="code-chunk">{target}</span>
                      {lastScore !== null && <span style={{marginLeft: '1rem', color: 'var(--color-text-main)'}}>Overall Score: <strong style={{color: lastScore > 0.3 ? 'var(--color-accent)' : 'var(--color-success)'}}>{lastScore.toFixed(3)}</strong></span>}
                    </div>
                     <button className="btn btn-outline" onClick={() => { setActiveTab('llm-summary'); if (!selectedResult && lastJobId) setSelectedResult(lastJobId); }} style={{ border: '1px solid var(--color-primary)', color: 'var(--color-primary)', backgroundColor: 'transparent', padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Summarize with LLM →</button>
                  </div>
                  
                  <div>
                    <h4 style={{marginTop: 0, marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em'}}>Feature Metric Deltas</h4>
                    <table className="data-table">
                       <thead>
                         <tr>
                           <th>Feature Vector</th>
                           <th>Mean Shift</th>
                           <th>Var Δ</th>
                           <th>Null Rate Δ</th>
                         </tr>
                       </thead>
                       <tbody>
                         {driftMetrics.map((m, idx) => (
                           <tr key={idx}>
                             <td><strong style={{color:'var(--color-text-main)'}}>{m.feature}</strong></td>
                             <td>{m.mean_shift}</td>
                             <td>{m.var_shift}</td>
                             <td style={{color:'var(--color-text-muted)'}}>{m.null_shift}</td>
                           </tr>
                         ))}
                       </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </>
        );

      case 'llm-summary':
        return (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">LLM Explanation Engine</h1>
                <p className="page-subtitle">AI-synthesized insights diagnosing detected dataset drift.</p>
              </div>
            </div>

            <div className="dashboard-layout">
              <div className="card">
                <div className="card-title">Job Result Selection</div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <select className="form-select" value={selectedResult} onChange={e => setSelectedResult(e.target.value)}>
                    {driftResultsList.length === 0 ? <option value="">No results found in /drift_results</option> : null}
                    {driftResultsList.map(item => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="card">
                <div className="card-title">LLM Inference Provider</div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <select className="form-select" value={llmBackend} onChange={e => setLlmBackend(e.target.value)}>
                    <option value="gemini-2.5-flash">Cloud: Google (Gemini 2.5 Flash)</option>
                    <option value="gemini-1.5-pro">Cloud: Google (Gemini 1.5 Pro)</option>
                  </select>
                </div>
                <button className="btn btn-primary" style={{width: '100%'}} onClick={generateReport} disabled={isGenerating || !selectedResult}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    {isGenerating ? 'Synthesizing Insight...' : 'Get Summary'}
                </button>
              </div>
            </div>

            <div className="card full-width" style={{marginTop: '0.5rem'}}>
                <div className="card-title">
                  <div className="card-title-left">AI Synthesized Explanation</div>
                </div>
                <div>
                  {llmReport ? (
                    <div className="llm-report markdown-content" style={{fontFamily: 'system-ui, sans-serif', lineHeight: '1.6'}}>
                      <ReactMarkdown>{llmReport}</ReactMarkdown>
                    </div>
                  ) : (
                    <div style={{textAlign: 'center', padding: '3rem 1rem', color: 'var(--color-text-muted)'}}>
                      {isGenerating ? 'Contacting Google Gemini via Backend Middleware...' : 'Select a job and click "Get Summary" to generate AI explanation.'}
                    </div>
                  )}
                </div>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon" style={{background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))'}}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          Vortex
        </div>
        <nav className="nav-menu">
          <div 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} 
            onClick={() => setActiveTab('dashboard')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
            Dashboard
          </div>
          <div 
            className={`nav-item ${activeTab === 'upload' ? 'active' : ''}`} 
            onClick={() => setActiveTab('upload')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
            HDFS Datasets
          </div>
          <div 
            className={`nav-item ${activeTab === 'llm' ? 'active' : ''}`} 
            onClick={() => setActiveTab('llm')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
            PySpark Diagnostics
          </div>
          <div 
            className={`nav-item ${activeTab === 'llm-summary' ? 'active' : ''}`} 
            onClick={() => setActiveTab('llm-summary')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            LLM Summary
          </div>
        </nav>
      </aside>

      {/* Main Content View */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
