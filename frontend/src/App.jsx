import { useState, useEffect } from 'react';
import './App.css';
import Login from './Login';


function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [conflict, setConflict] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');


  const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
  const MAX_SIZE_BYTES = 5 * 1024 * 1024;

  useEffect(() => {
    if (token) {
      fetchFiles();
    }
  }, [token]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5001/api/files', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Failed to fetch files');
      }
      const data = await res.json();
      setFiles(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (customName = null) => {
    if (!selectedFile) {
      setUploadError('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (customName) {
      formData.append('customName', customName);
    }

    try {
      setUploading(true);
      setUploadError(null);

      const res = await fetch('http://localhost:5001/api/files/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();

      if (res.status === 409) {
        setConflict({ suggestedName: data.suggestedName });
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setSelectedFile(null);
      setConflict(null);
      await fetchFiles();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUploadError(null);

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError(`File type ${file.type} is not allowed`);
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setUploadError('File exceeds 5MB limit');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:5001/api/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Delete failed');
      }

      await fetchFiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange({ target: { files: [file] } });
    }
  };

  const handleDownload = async (id, originalName) => {
    try {
      const res = await fetch(`http://localhost:5001/api/files/${id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error('Download failed');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setFiles([]);
  };

  if (!token) {
    return <Login onLoginSuccess={(t) => setToken(t)} />;
  }

  if (loading) return <p>Loading files...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  const filteredFiles = files.filter((file) =>
    file.originalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-shell">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h1 className="app-title">My Files</h1>
        <span style={{ color: '#5B8C7B', cursor: 'pointer', fontSize: '13px' }} onClick={handleLogout}>
          Log out
        </span>
      </div>
      <p className="app-subtitle">Upload, browse, and manage your files</p>

      <input
        type="text"
        placeholder="Search files..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />

      <div
        className={`upload-zone ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <label htmlFor="file-input" className="btn-secondary">
          Choose File
        </label>
        <input
          id="file-input"
          type="file"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <span className="file-chosen-text">
          {selectedFile ? selectedFile.name : 'Drag a file here, or choose one'}
        </span>
        <button className="btn" onClick={() => handleUpload()} disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {uploadError && <div className="error-banner">{uploadError}</div>}

      {conflict && (
        <div className="error-banner">
          <p>A file named "{selectedFile?.name}" already exists.</p>
          <button className="btn-secondary" onClick={() => handleUpload(conflict.suggestedName)}>
            Keep both (save as "{conflict.suggestedName}")
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              const newName = prompt('Enter a new name:', selectedFile?.name);
              if (newName) handleUpload(newName);
            }}
          >
            Rename
          </button>
        </div>
      )}

      {filteredFiles.length === 0 ? (
        <div className="empty-state">
          {searchTerm ? 'No files match your search.' : 'No files yet, upload your first one above.'}
        </div>
      ) : (
        <ul className="file-list">
          {filteredFiles.map((file) => (
            <li key={file._id} className="file-row">
              <span className="file-name">{file.originalName}</span>
              <span className="file-meta">{formatFileSize(file.size)}</span>
              <button className="btn-delete" onClick={() => handleDownload(file._id, file.originalName)}>
                Download
              </button>
              <button className="btn-delete" onClick={() => handleDelete(file._id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;