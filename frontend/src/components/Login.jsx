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
}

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
