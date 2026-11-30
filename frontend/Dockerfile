FROM node:20-alpine

#Ορίζουμε τον φάκελο /app ως βασικό χώρο εργασίας μέσα στο container
WORKDIR /app

#Αντιγράφουμε πρώτα μόνο τα package.json / package-lock.json για να εκμεταλλευτούμε το Docker cache
COPY package*.json ./
#Εγκατάσταση όλων των βιβλιοθηκών της εφαρμογής (node_modules)
RUN npm install

#Αντιγράφουμε όλον τον υπόλοιπο κώδικα του frontend μέσα στο /app
COPY . .

EXPOSE 5173

#Ανοίγουμε τον σέρβερ
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
