import * as React from 'react';
import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FileUpload from './components/FileUpload';
import Results from './components/Results';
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

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);
    setShowResults(false);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process document');
      }

      const data: DocumentResult = await response.json();
      setResult(data);
      setShowResults(true);
      toast.success('Document processed successfully!');
      return data;
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to process document');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewUpload = () => {
    setShowResults(false);
    setResult(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Intelligent Document Categorization</h1>
        <p>Upload your document for automatic summarization and categorization</p>
      </header>

      <main className="app-main">
        {!showResults ? (
          <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
        ) : (
          result && (
            <Results 
              result={result} 
              onNewUpload={handleNewUpload} 
            />
          )
        )}
      </main>

      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

export default App;
