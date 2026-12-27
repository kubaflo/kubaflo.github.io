# Studio admin

A private page. This folder holds only an empty shell (`index.html`, `app.js`, `theme.js`, `style.css`, `sw.js`, logo, icons, the Montserrat font under the SIL Open Font License) and three encrypted files. Nothing readable about the business is here, in the page or in the history of this repository.

## How the data is protected, and why this way

GitHub Pages is public and cannot check who is reading. There were two options: a sign-in with a database behind it, or files that are encrypted before they are uploaded. Encrypted files were chosen because they need no server, no extra account, no rules that somebody could loosen by mistake, and they stay unreadable even when copied.

- `a.bin` first screen, `b.bin` details, `m.bin` pictures.
- AES-256-GCM. Each file has a new random nonce, and its own name is authenticated, so files cannot be swapped or changed unnoticed.
- The key comes from a random passphrase of about 148 bits with PBKDF2-SHA-256, 1,000,000 rounds. The strength is in the random passphrase, the slow rounds are extra.
- Data is compressed and then filled up to a multiple of 8 KB, so the size says little.
- Layout: `FSA1` | salt (16 bytes) | nonce (12) | ciphertext and tag. Inside: length (4) | gzip JSON | zeros.
- The passphrase is not in this repository. With "Stay unlocked", the browser keeps a key that cannot be exported.
- `sw.js` keeps the shell and the encrypted files on the device for a start without internet. Only ciphertext is kept. It always asks the network first, so a new version arrives with the next online start.
- A strict Content Security Policy: only scripts from this folder, connections only to this site, pictures only from the two stores.

What a stranger can still see: that this page exists, when the files change, and their rough size.

If the passphrase ever leaks, a new one protects only new files. Old versions stay in the git history and can be opened with the old passphrase.

## Changing things

Edit the shell here, then raise `?v=` in `index.html` and in `sw.js`, and the cache name `studio-admin-v…` in `sw.js` and `app.js` (all to the same number). The `.bin` files are written by the collector on the studio Mac, whose own README explains the rest. Please do not edit other folders of this repository from here.
