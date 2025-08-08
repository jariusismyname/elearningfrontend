import React, { useState, useEffect } from 'react';
import supabase from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [quiz, setQuiz] = useState('');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (data?.user) setUser(data.user);
      else navigate('/');
    };
    getUser();
  }, [navigate]);

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
  };

  const handleUpload = async () => {
    if (!file) return alert('Please select a file.');
    const { data, error } = await supabase.storage
      .from('lessons')
      .upload(`${Date.now()}_${file.name}`, file);

    if (error) return alert('Upload failed.');

    // Read file content locally for now
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result;
      setContent(text);
      await generateSummary(text);
      await generateQuiz(text);
    };
    reader.readAsText(file);
  };

  const generateSummary = async (text) => {
    const res = await fetch('http://localhost:3001/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    setSummary(data.summary);
  };

  const generateQuiz = async (text) => {
    const res = await fetch('http://localhost:3001/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    setQuiz(data.quiz);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="dashboard">
      <h2>Welcome, {user?.email}</h2>
      <button className="logout" onClick={handleLogout}>Logout</button>

      <div className="upload-box">
        <input type="file" accept=".txt,.docx,.pdf" onChange={handleFileChange} />
        <button onClick={handleUpload}>Upload & Generate</button>
      </div>

      {content && (
        <>
          <h3>📘 Lesson Content</h3>
          <pre className="box">{content}</pre>

          <h3>📝 Summary</h3>
          <pre className="box">{summary}</pre>

          <h3>❓ Quiz</h3>
          <pre className="box">{quiz}</pre>
        </>
      )}
    </div>
  );
}
