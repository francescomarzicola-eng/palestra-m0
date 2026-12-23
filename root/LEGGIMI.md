# Root

Si incolla qualcosa e l'app dice che cos'è: link sospetto, testo codificato anche a più strati, token JWT, impronta, rete, permessi, ora Unix. In più sottoreti, permessi di Linux, password a caso e controllo dell'impronta di un file. Funziona senza rete, non invia e non salva niente.

- `arnesi.js`: tutti i calcoli. `app.js`: le pagine. `../comune/`: piccoli aiuti condivisi.
- Il controllo dei link guarda solo com'è scritto l'indirizzo: può dire che è strano, mai che è sicuro.
- Se modifichi un file, anche in `../comune/`, cambia `VERSIONE` in `sw.js`.

Logo: disegnato in `icona-scura.svg`, sul grigio delle icone di iPhone in modalità scura. Quello di prima è rimasto nella cartella: `icona.png`.
