import { useState } from 'react';
import { Activity } from 'lucide-react';
import { apiRequest } from '../api';

//Component σελίδας Σύνδεσης/Εγγραφής (δέχεται το onLoginSuccess για να ειδοποιήσει το App.jsx όταν μπει ο χρήστης)
export default function Login({ onLoginSuccess }) {
  //Διακόπτης: false = φόρμα Σύνδεσης (Login), true = φόρμα Εγγραφής (Register)
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  //Δείχνει αν περιμένουμε απάντηση από τον server (ώστε να κλειδώσει προσωρινά το κουμπί)
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    //Σταματάει τον browser από το να κάνει refresh τη σελίδα
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      //Αν ο χρήστης επέλεξε Εγγραφή, δημιουργεί πρώτα τον λογαριασμό στο backend
      if (isRegister) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
      }

      //Ετοιμάζει τα στοιχεία σε μορφή φόρμας (username & password) όπως τα ζητάει το /auth/login της FastAPI
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      //Στέλνει τα στοιχεία για σύνδεση και παίρνει πίσω την απάντηση με το access_token
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: formData,
      });

      //Αποθηκεύει το token στο "συρταράκι" μνήμης του browser για τις επόμενες κλήσεις
      localStorage.setItem('token', data.access_token);
      onLoginSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-8 h-8 text-emerald-400" />
          <h1 className="text-2xl font-bold">Service Watcher</h1>
        </div>

        <h2 className="text-lg font-semibold mb-4">
          {isRegister ? 'Create Account' : 'Log in'}
        </h2>

        {/* Μήνυμα λάθους αν αποτύχει το login/register */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Wait...' : isRegister ? 'Register' : 'Log in'}
          </button>
        </form>

        {/* Εναλλαγή μεταξύ Login και Register */}
        <p className="mt-6 text-center text-sm text-slate-400">
          {isRegister ? 'Already have an account?;' : 'No account;'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-emerald-400 hover:underline font-medium cursor-pointer"
          >
            {isRegister ? 'Log in' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}
