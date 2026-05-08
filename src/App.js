import logo from './logo.svg';
import './App.css';
import { useEffect } from 'react';
import { Log } from 'logging-middleware';

function App() {
  useEffect(() => {
    Log('frontend', 'info', 'component', 'App component mounted');
    
    return () => {
      Log('frontend', 'info', 'component', 'App component unmounted');
    };
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <button onClick={() => Log('frontend', 'info', 'component', 'User clicked the Learn React link')}>
          <a
            className="App-link"
            href="https://reactjs.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn React
          </a>
        </button>
      </header>
    </div>
  );
}

export default App;
