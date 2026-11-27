import { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

function App() {
  //Ελέγχουμε στην αρχή αν υπάρχει ήδη αποθηκευμένο token
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('token')),
  );

  function handleLogout() {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  }

  //Αν δεν είναι συνδεδεμένος, δείξε το Login component
  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;
