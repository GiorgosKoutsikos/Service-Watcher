import { useState } from 'react';
import { Activity } from 'lucide-react';
import { apiRequest } from '../api';

//Component σελίδας Σύνδεσης/Εγγραφής (δέχεται το onLoginSuccess για να ειδοποιήσει το App.jsx όταν μπει ο χρήστης)
export default function Login({ onloginSuccess }) {
  //Διακόπτης: false = φόρμα Σύνδεσης (Login), true = φόρμα Εγγραφής (Register)
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  //Δείχνει αν περιμένουμε απάντηση από τον server (ώστε να κλειδώσει προσωρινά το κουμπί)
  const [loading, setLoading] = useState(false);
}
