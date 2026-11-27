import { useState } from 'react';
import { Activity } from 'lucide-react';
import { apiRequest } from '../api';

//Component σελίδας Σύνδεσης/Εγγραφής (δέχεται το onLoginSuccess για να ειδοποιήσει το App.jsx όταν μπει ο χρήστης)
export default function Login({ onloginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
}
