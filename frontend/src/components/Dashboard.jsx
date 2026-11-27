import { useState, useEffect } from 'react';
//Εικονίδια που θα εμφανίζονται στα κουμπιά και τις κάρτες
import { Activity, LogOut, Plus, Trash2, Globe } from 'lucide-react';
import { apiRequest } from '../api';

export default function Dashboard({ onLogout }) {
  // Λίστα των services που έρχονται από το backend
  const [services, setServices] = useState([]);
  // Πεδία φόρμας για προσθήκη νέου service
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchServices() {
    try {
      setError('');
      //Ζητάει από τον server τα αποθηκευμένα sites και τα βάζει στο data
      const data = await apiRequest('/services/');
      //Αποθηκεύει τη νέα λίστα στη μνήμη και δίνει εντολή στη React να ανανεώσει την οθόνη
      setServices(data);
      setServices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  //Τρέχει μία φορά μόλις ανοίξει το Dashboard
  useEffect(() => {
    fetchServices();
  }, []);

  async function handleAddService(e) {
    e.preventDefault();
    setError('');

    try {
      const newService = await apiRequest('/services/', {
        method: 'POST',
        body: JSON.stringify({ name, url }),
      });

      setServices([...services, newService]);
      setName('');
      setUrl('');
    } catch (err) {
      setError(err.message);
    }
  }
}
