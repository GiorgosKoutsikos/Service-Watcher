import { useState, useEffect } from 'react';
//Εικονίδια που θα εμφανίζονται στα κουμπιά και τις κάρτες
import { Activity, LogOut, Plus, Trash2, Globe } from 'lucide-react';
import { apiRequest } from '../api';

export default function Dashboard({ onLogout }) {
  //Λίστα των services που έρχονται από το backend
  const [services, setServices] = useState([]);
  //Πεδία φόρμας για προσθήκη νέου service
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
      //Στέλνει το όνομα και το URL στον server (POST) και παίρνει πίσω το νέο site (με το ID του)
      const newService = await apiRequest('/services/', {
        method: 'POST',
        body: JSON.stringify({ name, url }),
      });

      //Κρατάει τα παλιά sites (...services) και προσθέτει το καινούργιο (newService) στο τέλος της λίστας
      setServices([...services, newService]);
      setName('');
      setUrl('');
    } catch (err) {
      //Αν αποτύχει (π.χ. άκυρο URL), εμφανίζει το μήνυμα λάθους
      setError(err.message);
    }
  }

  async function handleDeleteService(id) {
    try {
      await apiRequest(`/services/${id}`, {
        method: 'DELETE',
      });
      //Φιλτράρει τη λίστα κρατώντας όλα τα sites ΕΚΤΟΣ από αυτό που διαγράψαμε, και ανανεώνει την οθόνη
      setServices(services.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }
}
