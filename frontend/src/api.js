const API_URL = 'http://127.0.0.1:8000/api/v1';

//endpoint: ΠΟΥ πας(Η διαδρομή, π.χ. '/services')
//options: ΠΩΣ πας & ΤΙ στέλνεις(method: 'GET'|'POST'|'PATCH'|'DELETE', body: δεδομένα, headers: έξτρα ετικέτες)
export async function apiRequest(endpoint, options = {}) {
  //Ψάχνει στη μνήμη του browser αν υπάρχει αποθηκευμένο token από το login
  const token = localStorage.getItem('token');

  //Ξεπακετάρει έξτρα headers που δώσαμε κατά την κλήση
  const headers = {
    ...options.headers,
  };

  //Ορίζει τύπο δεδομένων JSON για όλες τις κλήσεις, ΕΚΤΟΣ αν στέλνουμε φόρμα login (URLSearchParams)
  if (!(options.body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
  }

  //Αν υπάρχει token, το προσθέτει στην επικεφαλίδα Authorization για ταυτοποίηση
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Something went wrong');
  }

  if (response.status === 204) return null;

  return response.json();
}
