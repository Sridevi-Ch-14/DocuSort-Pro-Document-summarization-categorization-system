import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFileText } from 'react-icons/fi';
import '../styles/FileUpload.css';

interface FileUploadProps {
  onFileUpload: (file: File) => Promise<{
    status: string;
    summary: string;
    category: string;
    filename: string;
    file_size: number;
    upload_timestamp: string;
    error?: string;
  }>;
  isLoading: boolean;
}

export default function FileUpload({ onFileUpload, isLoading }: FileUploadProps) {
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setSelectedFile(file);
    try {
      setError('');
      await onFileUpload(file);
    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error('Upload error:', err);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    disabled: isLoading
  });

  return (
    <div className="file-upload-container">
      <div className="dropzone" {...getRootProps()}>
        <input {...getInputProps()} />
        <div className="upload-content">
          <FiUpload className="upload-icon" />
          <h2>Drag & drop your file here</h2>
          <p className="supported-formats">Supported: PDF, DOCX, TXT</p>
          {selectedFile && (
            <div className="selected-file">
              <FiFileText /> {selectedFile.name}
            </div>
          )}
        </div>
        {isDragActive && <div className="dropzone-overlay">Drop the file here...</div>}
      </div>
      {error && <div className="error-message">{error}</div>}
      <button 
        className="upload-btn"
        onClick={() => selectedFile && onFileUpload(selectedFile)}
        disabled={isLoading || !selectedFile}
      >
        {isLoading ? (
          <span className="spinner" />
        ) : 'Upload File'}
      </button>
    </div>
  );
}