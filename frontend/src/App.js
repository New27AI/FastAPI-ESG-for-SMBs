
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

const API_BASE = process.env.NODE_ENV === 'production' 
  ? 'https://your-repl-name.replit.app' 
  : 'http://localhost:5000';

// API service
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Enhanced Header Component
const Header = ({ isAuthenticated, onLogout }) => (
  <header className="header">
    <div className="header-content">
      <div className="logo">
        <div className="logo-icon">🌱</div>
        <h1>ESG Tracker</h1>
      </div>
      <nav className="nav">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/assessment" className="nav-link">Assessment</Link>
            <Link to="/upload" className="nav-link">Upload CSV</Link>
            <Link to="/scraping" className="nav-link">Web Scraping</Link>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </nav>
    </div>
  </header>
);

// Enhanced Login Component
const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', formData);
      localStorage.setItem('token', response.data.access_token);
      onLogin();
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">🔐</div>
          <h2>Welcome Back</h2>
          <p>Sign in to your ESG Tracker account</p>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="form-input"
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="form-input"
              placeholder="Enter your password"
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

// Enhanced Register Component
const Register = ({ onRegister }) => {
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '', 
    confirmPassword: '',
    full_name: '', company_name: '', industry: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/register', {
        email: formData.email, full_name: formData.full_name, industry: formData.industry,
        password: formData.password,
        company_name: formData.company_name
      });
      localStorage.setItem('token', response.data.access_token);
      onRegister();
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">🚀</div>
          <h2>Get Started</h2>
          <p>Create your ESG Tracker account</p>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              required
              className="form-input"
              placeholder="Enter your full name"
            />
          </div>
          
            <label>Company Name</label>
            <input
              type="text"
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              required
              className="form-input"
              placeholder="Enter company name"
            />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="form-input"
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="form-input"
              placeholder="Create a password"
            />
          </div>
          
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
              className="form-input"
              placeholder="Confirm your password"
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

// Enhanced Dashboard Component
const Dashboard = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/esg/questions');
      // Handle the response format correctly
      const questionsData = response.data.questions || response.data || [];
      setQuestions(Array.isArray(questionsData) ? questionsData : []);
    } catch (err) {
      setError('Failed to load questions');
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your ESG dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-card">
          <div className="error-icon">⚠️</div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={fetchQuestions} className="retry-btn">Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>ESG Compliance Dashboard</h2>
        <p>Track your environmental, social, and governance performance</p>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Questions</h3>
            <p className="stat-number">{questions.length}</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Completed</h3>
            <p className="stat-number">0</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <h3>Score</h3>
            <p className="stat-number">0%</p>
          </div>
        </div>
      </div>
      
      <div className="questions-section">
        <h3>ESG Assessment Questions</h3>
        {questions.length > 0 ? (
          <div className="questions-grid">
            {questions.map((question, index) => (
              <div key={index} className="question-card">
                <div className="question-header">
                  <span className="question-number">Q{index + 1}</span>
                  <span className="question-category">{question.category || 'General'}</span>
                </div>
                <p className="question-text">{question.question || question.text || 'Question text not available'}</p>
                <div className="question-actions">
                  <button className="btn-primary">Answer</button>
                  <button className="btn-secondary">View Details</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h4>No questions available</h4>
            <p>ESG assessment questions will appear here once loaded.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Assessment Component
const Assessment = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const handleAnswer = (answer) => {
    setAnswers({ ...answers, [currentQuestion]: answer });
  };

  const submitAssessment = async () => {
    setLoading(true);
    try {
      await api.post('/esg/assessment', { answers });
      // Handle success
    } catch (err) {
      console.error('Assessment submission failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assessment-container">
      <div className="assessment-header">
        <h2>ESG Assessment</h2>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}
          ></div>
        </div>
        <p>Question {currentQuestion + 1} of 10</p>
      </div>
      
      <div className="question-container">
        <div className="question-card-large">
          <h3>Sample ESG Question</h3>
          <p>This is a placeholder question for the ESG assessment. The actual questions will be loaded from the backend.</p>
          
          <div className="answer-options">
            <button 
              className="answer-btn"
              onClick={() => handleAnswer('yes')}
            >
              Yes
            </button>
            <button 
              className="answer-btn"
              onClick={() => handleAnswer('no')}
            >
              No
            </button>
            <button 
              className="answer-btn"
              onClick={() => handleAnswer('partial')}
            >
              Partial
            </button>
          </div>
        </div>
      </div>
      
      <div className="assessment-navigation">
        <button 
          className="nav-btn"
          disabled={currentQuestion === 0}
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
        >
          Previous
        </button>
        
        {currentQuestion < 9 ? (
          <button 
            className="nav-btn primary"
            onClick={() => setCurrentQuestion(currentQuestion + 1)}
          >
            Next
          </button>
        ) : (
          <button 
            className="nav-btn primary"
            onClick={submitAssessment}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Assessment'}
          </button>
        )}
      </div>
    </div>
  );
};

// Enhanced CSV Upload Component
const CSVUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/csv/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('File uploaded successfully!');
      setFile(null);
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <div className="upload-header">
          <div className="upload-icon">📁</div>
          <h2>Upload CSV File</h2>
          <p>Upload your ESG data in CSV format for analysis</p>
        </div>
        
        <div className="upload-area">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="file-input"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="file-label">
            <div className="file-icon">📤</div>
            <span>{file ? file.name : 'Choose a CSV file'}</span>
          </label>
        </div>
        
        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
        
        <button 
          onClick={handleUpload} 
          className="upload-btn"
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </div>
    </div>
  );
};

// Enhanced Web Scraping Component
const WebScraping = () => {
  const [url, setUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [results, setResults] = useState(null);

  const handleScraping = async () => {
    if (!url) return;
    
    setScraping(true);
    try {
      const response = await api.post('/scraping/analyze', { url });
      setResults(response.data);
    } catch (err) {
      console.error('Scraping failed:', err);
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="scraping-container">
      <div className="scraping-card">
        <div className="scraping-header">
          <div className="scraping-icon">🕷️</div>
          <h2>Web Scraping Analysis</h2>
          <p>Analyze websites for ESG-related content</p>
        </div>
        
        <div className="scraping-form">
          <div className="form-group">
            <label>Website URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="form-input"
              placeholder="https://example.com"
            />
          </div>
          
          <button 
            onClick={handleScraping} 
            className="scraping-btn"
            disabled={!url || scraping}
          >
            {scraping ? 'Analyzing...' : 'Analyze Website'}
          </button>
        </div>
        
        {results && (
          <div className="results-section">
            <h3>Analysis Results</h3>
            <pre className="results-json">{JSON.stringify(results, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <div className="app">
        <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <div className="home-container">
                <div className="hero-section">
                  <h1>ESG Compliance Tracker</h1>
                  <p>Track, analyze, and improve your Environmental, Social, and Governance performance</p>
                  {!isAuthenticated && (
                    <div className="hero-buttons">
                      <Link to="/login" className="btn-primary">Get Started</Link>
                      <Link to="/register" className="btn-secondary">Learn More</Link>
                    </div>
                  )}
                </div>
              </div>
            } />
            
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register onRegister={handleLogin} />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Login onLogin={handleLogin} />} />
            <Route path="/assessment" element={isAuthenticated ? <Assessment /> : <Login onLogin={handleLogin} />} />
            <Route path="/upload" element={isAuthenticated ? <CSVUpload /> : <Login onLogin={handleLogin} />} />
            <Route path="/scraping" element={isAuthenticated ? <WebScraping /> : <Login onLogin={handleLogin} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
