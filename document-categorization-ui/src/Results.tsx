import React from 'react';
import { FiDownload, FiUpload, FiFolder, FiClock, FiFileText, FiArrowLeft } from 'react-icons/fi';

interface DocumentResult {
  status: string;
  summary: string;
  category: string;
  filename: string;
  file_size: number;
  upload_timestamp: string;
}

interface ResultsProps {
  result: DocumentResult;
  onNewUpload: () => void;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const Results: React.FC<ResultsProps> = ({ result, onNewUpload }) => {
  const handleDownload = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.split('.')[0]}_summary.${type.split('/')[1] || 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="results-container">
      <div className="results-header">
        <h2>Document Processed Successfully</h2>
        <button onClick={onNewUpload} className="new-upload-btn">
          <FiArrowLeft /> Upload New Document
        </button>
      </div>

      <div className="document-info">
        <div className="info-row">
          <div className="info-item">
            <FiFileText className="info-icon" />
            <div>
              <div className="info-label">Filename</div>
              <div className="info-value">{result.filename}</div>
            </div>
          </div>
          <div className="info-item">
            <FiFolder className="info-icon" />
            <div>
              <div className="info-label">Storage Location</div>
              <div className="info-value">/{result.category}/{result.filename}</div>
            </div>
          </div>
        </div>
        <div className="info-row">
          <div className="info-item">
            <FiClock className="info-icon" />
            <div>
              <div className="info-label">Processed On</div>
              <div className="info-value">{formatDate(result.upload_timestamp)}</div>
            </div>
          </div>
          <div className="info-item">
            <div className="category-badge">
              {result.category}
            </div>
          </div>
        </div>
      </div>

      <div className="summary-section">
        <div className="section-header">
          <h3>Document Summary</h3>
          <div className="action-buttons">
            <button 
              className="btn btn-outline"
              onClick={() => handleDownload(result.summary, result.filename, 'text/plain')}
            >
              <FiDownload /> Download as TXT
            </button>
          </div>
        </div>
        <div className="summary-content">
          {result.summary || 'No summary available.'}
        </div>
      </div>
    </div>
  );
};

export default Results;
