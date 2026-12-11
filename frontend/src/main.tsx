import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/App.tsx';

import './components/styles/tokens.css';
import './components/styles/global.css';
import './components/styles/login.css';
import './components/styles/app.css';
import './components/styles/ocorrencias.css';
import './components/styles/responsive.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
