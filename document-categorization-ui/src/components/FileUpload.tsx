import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFileText, FiLoader, FiAlertCircle, FiFolder, FiCheckCircle, FiXCircle, FiDownload } from 'react-icons/fi';
import axios from 'axios';
import './styles/FileUpload.css';

const acceptedTypes = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt']
};

interface FileUploadProps {
  onFileUpload: (file: File) => Promise<DocumentResult>;
  isLoading: boolean;
}

interface DocumentResult {
  status: string;
  summary: string;
  category: string;
  filename: string;
  file_size: number;
  upload_timestamp: string;
  error?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading }) => {
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState('');
  const [filePath, setFilePath] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const downloadText = (text: string, filename: string) => {
    const element = document.createElement('a');
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${filename.split('.')[0]}_summary.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFile(file);
    setError('');
    setSummary('');
    setCategory('');
    setFilePath('');

    try {
      const result = await onFileUpload(file);
      if (result) {
        setSummary(result.summary || '');
        setCategory(result.category || '');
        setFilePath(result.filename || '');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('Upload failed. Please try again.');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    maxFiles: 1,
    disabled: isLoading
  });

  return (
    <div className="file-upload-container">
      <div 
        {...getRootProps()} 
        className={`dropzone ${isDragActive ? 'active' : ''} ${isLoading ? 'loading' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="upload-content">
          {isLoading ? (
            <>
              <div className="spinner"></div>
              <FiLoader className="upload-icon loading" />
              <p className="upload-text">Processing your document...</p>
            </>
          ) : (
            <>
              <FiUpload className="upload-icon" />
              <h3 className="upload-title">Drag & drop your file here</h3>
              <p className="upload-subtitle">or click to browse files</p>
              <div className="file-types">
                Supports: PDF, DOCX, TXT (Max 100MB)
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <FiXCircle className="error-icon" />
          <span>{error}</span>
        </div>
      )}

      {(summary || category) && (
        <div className="upload-info">
          {summary && (
            <div className="info-section">
              <h3 className="info-section-title">Document Summary</h3>
              <div className="summary-box">
                <p>{summary}</p>
              </div>
            </div>
          )}

          <div className="info-grid">
            {category && (
              <div className="info-item">
                <FiFolder className="info-icon" />
                <div>
                  <div className="info-label">Category</div>
                  <div className="info-value">{category}</div>
                </div>
              </div>
            )}
            {filePath && (
              <div className="info-item">
                <FiFileText className="info-icon" />
                <div>
                  <div className="info-label">Storage Path</div>
                  <div className="info-value">{filePath}</div>
                </div>
              </div>
            )}
          </div>

          {summary && (
            <div className="action-buttons">
              <button
                onClick={() => downloadText(summary, filePath || 'document')}
                className="btn btn-primary"
                disabled={!summary}
              >
                <FiDownload className="btn-icon" />
                Download Summary
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function downloadText(text: string) {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'summary.txt';
  a.click();
  URL.revokeObjectURL(url);
}

export default FileUpload;
