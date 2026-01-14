import * as React from 'react';
import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FileUpload from './components/FileUpload';
import Results from './components/Results';
import Dashboard from './components/Dashboard';
import Logo from './components/Logo';
import './styles/App.css';

interface DocumentResult {
  status: string;
  summary: string;
  category: string;
  filename: string;
  file_size: number;
  upload_timestamp: string;
  error?: string;
}

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DocumentResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [progress, setProgress] = useState(0);
  const [page, setPage] = useState<'dashboard' | 'upload' | 'documents'>('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  const handleFileUpload = async (file: File): Promise<DocumentResult> => {
    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);
    setShowResults(false);
    setResult(null);
    setProgress(10);

    try {
      // Check if backend is available first
      const healthCheck = await fetch('http://localhost:5000/', {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      }).catch(() => null);

      if (!healthCheck) {
        throw new Error('Backend server is not running. Please start the Flask server first.');
      }

      setTimeout(() => setProgress(40), 300);
      setTimeout(() => setProgress(70), 800);

      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
        signal: AbortSignal.timeout(120000) // 2 minute timeout for BART processing
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      setProgress(90);
      const data: DocumentResult = await response.json();
      setResult(data);
      setShowResults(true);
      setProgress(100);
      toast.success('Document processed successfully!');
      setDashboardRefreshKey(k => k + 1);
      return data;
    } catch (error: any) {
      setProgress(0);
      console.error('Upload error:', error);
      
      let errorMessage = 'Failed to process document';
      if (error.name === 'TimeoutError') {
        errorMessage = 'Request timed out. The BART model might still be loading.';
      } else if (error.message.includes('Backend server')) {
        errorMessage = 'Flask server not running. Please start: python app.py';
      } else {
        errorMessage = error.message || errorMessage;
      }
      
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
      setTimeout(() => setProgress(0), 1200);
    }
  };

  const handleNewUpload = () => {
    setShowResults(false);
    setResult(null);
    setProgress(0);
  };

  return (
    <div className={`app${darkMode ? ' dark' : ''}`}> 
      <aside className="sidebar">
        <div className="sidebar-header">
          <Logo size={40} />
          <span className="sidebar-title">DocuSort Pro</span>
          
        </div>
        <nav className="sidebar-nav">
          <button className="dark-toggle" onClick={() => setDarkMode(d => !d)}>{darkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}</button>
          <button className={page === 'dashboard' ? 'active' : ''} onClick={() => setPage('dashboard')}>Dashboard</button>
          <button className={page === 'upload' ? 'active' : ''} onClick={() => setPage('upload')}>Upload</button>
          <button className={page === 'documents' ? 'active' : ''} onClick={() => setPage('documents')}>Documents</button>
        </nav>
      </aside>
      <div className="main-content">
        {progress > 0 && (
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}
        <main className="app-main">
          {page === 'dashboard' && <Dashboard key={dashboardRefreshKey} />}
          {page === 'upload' && (!showResults ? (
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
          ) : (
            result && (
              <Results 
                result={result} 
                onNewUpload={handleNewUpload} 
              />
            )
          ))}
          {page === 'documents' && <Dashboard key={dashboardRefreshKey} documentsOnly />}
        </main>
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} DocuSort Pro</span>
        </footer>
        <ToastContainer position="top-right" autoClose={5000} />
      </div>
    </div>
  );
};

export default App;
