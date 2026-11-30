import { useState, useEffect } from 'react';
//Εικονίδια που θα εμφανίζονται στα κουμπιά και τις κάρτες
import { Activity, LogOut, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api';

export default function Dashboard({ onLogout }) {
  //Λίστα των services που έρχονται από το backend
  const [services, setServices] = useState([]);
  //Πεδία φόρμας για προσθήκη νέου service
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  //States για το παράθυρο λεπτομερειών
  const [selectedService, setSelectedService] = useState(null); //Ποιο site πάτησε ο χρήστης
  const [serviceLogs, setServiceLogs] = useState([]); //Το ιστορικό ελέγχων (PingLogs) του επιλεγμένου site
  const [logsLoading, setLogsLoading] = useState(false); //Δείχνει αν φορτώνουν ακόμα τα logs του ιστορικού

  const openServiceLogs = async (service) => {
    setSelectedService(service); //Αποθηκεύει το site
    setLogsLoading(true); //Ανοίγει το μήνυμα φόρτωσης
    try {
      const data = await apiRequest(`/services/${service.id}/logs?limit=25`);
      setServiceLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
      setServiceLogs([]); //Αδειάζει τη λίστα
    } finally {
      setLogsLoading(false);
    }
  };
  //Αυτόματη ανανέωση των logs κάθε 15 δευτερόλεπτα όσο είναι ανοιχτό το παράθυρο ενός site
  useEffect(() => {
    if (!selectedService) return;

    //Επαναλαμβανόμενος έλεγχος κάθε 15 δευτερόλεπτα
    const interval = setInterval(async () => {
      try {
        const data = await apiRequest(
          `/services/${selectedService.id}/logs?limit=25`,
        );
        setServiceLogs(data);
      } catch (err) {
        console.error(err);
      }
    }, 15000);
    //Σταματάμε το χρονόμετρο
    return () => clearInterval(interval);
  }, [selectedService]);

  async function fetchServices() {
    try {
      setError('');
      //Ζητάει από τον server τα αποθηκευμένα sites και τα βάζει στο data
      const servicesList = await apiRequest('/services/');

      const enrichedServices = await Promise.all(
        servicesList.map(async (service) => {
          const [stats, logs] = await Promise.all([
            //Ζητάει στατιστικά και τον πιο πρόσφατο έλεγχο
            apiRequest(`/services/${service.id}/stats`),
            apiRequest(`/services/${service.id}/logs?limit=1`),
          ]);
          //Kολλάει πάνω δύο καινούργια πεδία
          return { ...service, stats, latestLog: logs[0] || null };
        }),
      );

      //Αποθηκεύει τη νέα λίστα στη μνήμη και δίνει εντολή στη React να ανανεώσει την οθόνη
      setServices(enrichedServices);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  //Τρέχει μία φορά μόλις ανοίξει το Dashboard
  useEffect(() => {
    fetchServices();

    //Βάζει χρονόμετρο να ανανεώνει αυτόματα τα δεδομένα κάθε 10 δευτερόλεπτα
    const interval = setInterval(fetchServices, 10000);
    //Σταματάει το χρονόμετρο όταν φύγουμε από τη σελίδα
    return () => clearInterval(interval);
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Bar */}
        <header className="flex items-center justify-between bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center gap-3">
            <Activity className="w-7 h-7 text-emerald-400" />
            <h1 className="text-xl font-bold">Service Watcher</h1>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium transition cursor-pointer"
          >
            Logout
          </button>
        </header>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Φόρμα προσθήκης νέου Service */}
        <form
          onSubmit={handleAddService}
          className="bg-slate-900 border border-slate-800 p-6 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Service Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="url"
            required
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Monitor
          </button>
        </form>

        {/* Λίστα Monitored Services */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-300">
            Monitored Services ({services.length})
          </h2>

          {loading ? (
            <p className="text-slate-400">Loading services...</p>
          ) : services.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
              You aren't tracking any URLs yet.
            </div>
          ) : (
            services.map((service) => {
              //Ελέγχει αν υπάρχει έστω και ένας έλεγχος στη βάση γι' αυτό το site.
              const hasLog = Boolean(service.latestLog);
              //Δείχνει αν το site είναι ζωντανό στον τελευταίο έλεγχο.
              const isUp = service.latestLog?.is_up;

              return (
                <div
                  key={service.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl"
                >
                  {/* Status κουκκίδα + Όνομα & URL */}
                  <div className="flex items-center gap-4">
                    <span
                      className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                        !hasLog
                          ? 'bg-slate-600'
                          : isUp
                            ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                            : 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-semibold">{service.name}</h3>
                        <span
                          className={`text-sm font-bold px-2 py-0.5 rounded-md ${
                            !hasLog
                              ? 'bg-slate-800 text-slate-400'
                              : isUp
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {!hasLog ? 'PENDING' : isUp ? 'UP' : 'DOWN'}
                        </span>
                      </div>
                      <a
                        href={service.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-slate-400 hover:text-emerald-400"
                      >
                        {service.url}
                      </a>
                    </div>
                  </div>

                  {/* Response time (ms), Uptime % και Delete */}
                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right text-sm">
                      <p className="font-mono text-lime-200">
                        {/* Χρόνος απόκρισης στρογγυλοποιημένος σε ms (ή '- ms' αν δεν υπάρχει μέτρηση) */}
                        {service.latestLog?.response_time_ms != null
                          ? `${Math.round(service.latestLog.response_time_ms)} ms`
                          : '- ms'}
                      </p>
                      <p className="text-sm text-slate-400">
                        {/* Συνολικό ποσοστό uptime (αν δεν υπάρχουν ακόμα στατιστικά, δείχνει 0%) */}
                        Uptime: {service.stats?.uptime_percentage ?? 0}%
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      title="Delete"
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
