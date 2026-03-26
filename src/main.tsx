import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Bỏ StrictMode để tránh Supabase lock conflict
createRoot(document.getElementById('root')!).render(<App />);