// memoria.js - Salva e rilegge dati nel database del browser (IndexedDB).
// Il database ha un solo "magazzino" di coppie chiave -> valore.

const apertura = new Promise((risolvi, rifiuta) => {
  const richiesta = indexedDB.open('palestra-m0', 1);
  richiesta.onupgradeneeded = () => richiesta.result.createObjectStore('dati');
  richiesta.onsuccess = () => risolvi(richiesta.result);
  richiesta.onerror = () => rifiuta(richiesta.error);
});

export async function leggi(chiave) {
  const db = await apertura;
  return new Promise((risolvi, rifiuta) => {
    const richiesta = db.transaction('dati').objectStore('dati').get(chiave);
    richiesta.onsuccess = () => risolvi(richiesta.result);
    richiesta.onerror = () => rifiuta(richiesta.error);
  });
}

// La promessa si risolve solo quando la scrittura è davvero conclusa (oncomplete).
export async function scrivi(chiave, valore) {
  const db = await apertura;
  return new Promise((risolvi, rifiuta) => {
    const operazione = db.transaction('dati', 'readwrite');
    operazione.objectStore('dati').put(valore, chiave);
    operazione.oncomplete = () => risolvi();
    operazione.onerror = operazione.onabort = () => rifiuta(operazione.error);
  });
}
