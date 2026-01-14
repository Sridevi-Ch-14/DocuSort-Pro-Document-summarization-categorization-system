import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { FiDatabase, FiFileText, FiFolder, FiFile } from 'react-icons/fi';
import { Pie, Line } from 'react-chartjs-2';
import 'chart.js/auto';
import '../styles/Dashboard.css';

interface StorageData {
  used: number;
  total: number;
}
interface StatData {
  totalFiles: number;
  totalCategories: number;
  fileTypeBreakdown: { label: string; value: number; color: string; icon: React.ReactNode }[];
}
interface ActivityItem {
  filename: string;
  action: string;
  time: string;
  category: string;
}
interface DocumentItem {
  filename: string;
  type: string;
  size: string;
  uploaded: string;
  category: string;
}

interface DashboardProps {
  documentsOnly?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ documentsOnly = false }) => {
  const [storage, setStorage] = useState<StorageData>({ used: 0, total: 1 });
  const [stats, setStats] = useState<StatData>({ totalFiles: 0, totalCategories: 0, fileTypeBreakdown: [] });
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [, setLoading] = useState(true);
  const [, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError('');
      try {
        const [storageRes, statsRes, activityRes, docsRes] = await Promise.all([
          axios.get('/api/storage'),
          axios.get('/api/stats'),
          axios.get('/api/activity'),
          axios.get('/api/documents'),
        ]);
        setStorage(storageRes.data);
        setStats(statsRes.data);
        setActivity(activityRes.data);
        setDocuments(docsRes.data);
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Refetch dashboard data after document upload/delete
  const refetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [storageRes, statsRes, activityRes, docsRes] = await Promise.all([
        axios.get('/api/storage'),
        axios.get('/api/stats'),
        axios.get('/api/activity'),
        axios.get('/api/documents'),
      ]);
      setStorage(storageRes.data);
      setStats(statsRes.data);
      setActivity(activityRes.data);
      setDocuments(docsRes.data);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetchDashboard();
    // eslint-disable-next-line
  }, []);

  // Pie chart for file type breakdown
  const pieData = {
    labels: stats.fileTypeBreakdown.map(t => t.label),
    datasets: [{
      data: stats.fileTypeBreakdown.map(t => t.value),
      backgroundColor: stats.fileTypeBreakdown.map(t => t.color),
      borderWidth: 0,
    }],
  };

  // Example line chart for uploads over time (replace with real data)
  const lineData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Uploads',
      data: [5, 8, 6, 10, 7, 12, 9],
      fill: false,
      borderColor: '#4361ee',
      tension: 0.3,
    }],
  };

  // Filtered documents
  const filteredDocs = filter === 'All' ? documents : documents.filter(doc => doc.type === filter);
  const fileTypes = ['All', ...Array.from(new Set(documents.map(d => d.type)))];

  // Group documents by category for Storage Unit
  const docsByCategory = documents.reduce((acc: Record<string, DocumentItem[]>, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {});

  const handleView = (doc: DocumentItem) => {
    // Open a modal or new tab to view the document (implement as needed)
    window.open(`/api/documents/${encodeURIComponent(doc.filename)}/view`, '_blank');
  };

  const handleDownload = (doc: DocumentItem) => {
    // Download the document
    window.open(`/api/documents/${encodeURIComponent(doc.filename)}/download`, '_blank');
  };

  const handleDelete = async (doc: DocumentItem) => {
    if (!window.confirm(`Are you sure you want to delete ${doc.filename}?`)) return;
    try {
      await axios.delete(`/api/documents/${encodeURIComponent(doc.filename)}`);
      await refetchDashboard();
    } catch (err) {
      alert('Failed to delete document.');
    }
  };

  return (
    <div>
      {!documentsOnly && (
        <>
          <h1 className="dashboard-main-title">Intelligent Document Categorization</h1>
          <div className="dashboard-grid">
            <div className="dashboard-card storage-card">
              <div className="card-title"><FiDatabase /> Storage Used</div>
              <div className="storage-amount">{storage.used} <span>GB</span></div>
              <div className="storage-bar">
                <div className="storage-bar-fill" style={{width: `${(storage.used/storage.total)*100}%`}} />
              </div>
              <div className="storage-desc">{storage.used} GB of {storage.total} GB used</div>
            </div>
            <div className="dashboard-card activity-card">
              <div className="card-title">Recent Activity <span className="view-all">View All</span></div>
              <ul className="activity-list">
                {activity.slice(0,2).map((item, idx) => (
                  <li key={idx}><span className="activity-icon">{item.action === 'upload' ? <FiFileText /> : <FiFile />}</span> {item.filename} <span className="activity-time">{item.time}</span></li>
                ))}
              </ul>
            </div>
            <div className="dashboard-card stats-card">
              <div className="card-title">Quick Stats</div>
              <div className="stats-row"><FiFileText /> <span className="stats-label">Total Files</span> <span className="stats-value">{stats.totalFiles}</span></div>
              <div className="stats-row"><FiFolder /> <span className="stats-label">Categories</span> <span className="stats-value">{stats.totalCategories}</span></div>
            </div>
            <div className="dashboard-card type-card">
              <div className="card-title">Storage by Type</div>
              {stats.fileTypeBreakdown.map((t, idx) => (
                <div className="type-row" key={t.label}>
                  <span className="type-icon" style={{color: t.color}}>{t.icon}</span>
                  <span className="type-label">{t.label}</span>
                  <div className="type-bar">
                    <div className="type-bar-fill" style={{width: `${t.value}%`, background: t.color}} />
                  </div>
                  <span className="type-value">{t.value}%</span>
                </div>
              ))}
            </div>
            <div className="dashboard-card chart-card">
              <div className="card-title">File Type Distribution</div>
              <Pie data={pieData} options={{ plugins: { legend: { display: false } } }} />
            </div>
            <div className="dashboard-card chart-card">
              <div className="card-title">Uploads Over Time</div>
              <Line data={lineData} options={{ plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </>
      )}
      <div className="dashboard-table-section">
        <div className="table-filters">
          <label>Filter by type:</label>
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            {fileTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
        <table className="uploads-table animate-fadein">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Size</th>
              <th>Uploaded</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.map((doc, idx) => (
              <tr key={idx}>
                <td>{doc.filename}</td>
                <td>{doc.type}</td>
                <td>{doc.size}</td>
                <td>{doc.uploaded}</td>
                <td>{doc.category}</td>
                <td>
                  <button className="table-action view" onClick={() => handleView(doc)}>View</button>
                  <button className="table-action download" onClick={() => handleDownload(doc)}>Download</button>
                  <button className="table-action delete" onClick={() => handleDelete(doc)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="storage-unit-section">
        <h2 className="storage-unit-title">Storage Unit</h2>
        <div className="storage-unit-grid">
          {Object.keys(docsByCategory).length === 0 ? (
            <div className="storage-unit-empty">No files found.</div>
          ) : (
            Object.entries(docsByCategory).map(([category, files]) => (
              <div className="storage-category-card" key={category}>
                <div className="storage-category-title">{category}</div>
                <ul className="storage-file-list">
                  {files.map((file, idx) => (
                    <li key={idx} className="storage-file-list-item">
                      <span>{file.filename}</span>
                      <span className="storage-file-actions">
                        <button className="table-action view" onClick={() => handleView(file)}>View</button>
                        <button className="table-action download" onClick={() => handleDownload(file)}>Download</button>
                        <button className="table-action delete" onClick={() => handleDelete(file)}>Delete</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
