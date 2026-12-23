// lavoratore.js - Esegue Python in un "Web Worker", un processo separato dalla pagina.
// Così un ciclo infinito non blocca lo schermo: la pagina può spegnere il worker.

import { loadPyodide } from './py/pyodide.mjs';

const MAX_USCITA = 50000; // caratteri: oltre, il resto non viene conservato

const avvio = loadPyodide({ indexURL: new URL('./py/', self.location.href).href });

avvio.then(
  (python) => postMessage({ tipo: 'pronto', versione: python.runPython('import sys; sys.version.split()[0]') }),
  (errore) => postMessage({ tipo: 'guasto', messaggio: String(errore) }),
);

self.onmessage = async ({ data }) => {
  const python = await avvio;
  const decodifica = new TextDecoder();
  let uscita = '';
  const raccogli = {
    write(byte) {
      if (uscita.length < MAX_USCITA) uscita += decodifica.decode(byte, { stream: true });
      return byte.length;
    },
  };
  python.setStdout(raccogli);
  python.setStderr(raccogli);
  python.setStdin({ stdin: () => null }); // M0 non gestisce input(): Python risponde con EOFError

  // Ogni esecuzione parte con un dizionario di variabili nuovo e vuoto.
  const variabili = python.toPy({ __name__: '__main__' });
  let errore = null;
  try {
    python.runPython(data.codice, { globals: variabili, filename: 'programma.py' });
  } catch (e) {
    // Toglie dal messaggio le righe interne di Pyodide: resta ciò che riguarda il programma.
    const righe = e.message.trimEnd().split('\n');
    const inizio = righe.findIndex((riga) => riga.includes('File "programma.py"'));
    errore = righe.slice(Math.max(inizio, 0)).join('\n');
  }
  python.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');
  variabili.destroy();
  postMessage({ tipo: 'esito', numero: data.numero, uscita, errore });
};
