# Pravila projekta

## Projekt
- Naziv: GymPoints
- Zajednica: (Teretana "Samo Jako")
- Opis: (Aplikacija za korisnike teretane, članovima se omogućava da sakupljaju bodove vijernosti te te bodove mogu razmjenjivati za određene pogodnosti)

## Stack (koristi točno ove verzije)
- Frontend: Vue 3 (script setup), Pinia, Vite, u mapi frontend/
- Pametni ugovori (od T4): Solidity ^0.8.24, OpenZeppelin Contracts 5.x,
  Hardhat 3 (ESM, TypeScript), testovi: Mocha + ethers v6
- Mreža: Sepolia (chainId 11155111)

## Pravila rada
- Kad kažem koji zadatak (etapu) radimo, pročitaj u docs/UPUTE.md samo
  upute za taj zadatak.
- Prije pisanja koda predloži kratak plan i pričekaj potvrdu.
- Mijenjaj samo datoteke potrebne za zadatak.
- Ne dodaj nove biblioteke bez pitanja.
- Svaka nova funkcija ugovora mora imati test, uključujući neuspješan slučaj.
- Za slanje ETH-a koristi call s provjerom, nikad transfer.
- Poruke u require piši bez dijakritike.
- Nikad ne traži, ne ispisuj i ne spremaj privatne ključeve.
- Na kraju ukratko objasni što si promijenio i zašto.

## Greške koje je AI već radio u ovom projektu
- Ne pretpostavljaj slucajeve nego me prvo pitaj.
- Nemoj sam donositi odluke nego cekaj moju potvrdu.

## Pravila iz recenzije specifikacije

- Svaki kriterij prihvaćanja piše se u obliku Zadano / Kada / Tada s eksplicitnim
  početnim i završnim vrijednostima (npr. totalSupply_poslije == totalSupply_prije + 10).
- Svaka funkcija (F1–F15) mora imati barem jedan kriterij prihvaćanja; vodi se
  tablica sljedivosti.
- Za svaku funkciju s ulazima navesti nevaljane ulaze: nulta adresa, adresa
  ugovora, pozivatelj = primatelj, količina 0, količina iznad limita.
- Poruke grešaka su fiksni stringovi (konvencija velikog slova i dijakritika
  odlučena unaprijed); redoslijed provjera uvjeta eksplicitno je naveden.
- Svako vremensko pravilo (30 dana, 7 dana, dnevni limit, godišnja članarina)
  ima kriterije za granice (−1s, točno, +1s) i odluku o vremenskoj zoni.
- Pravila koja se ne mogu provjeriti na lancu (dolasci, Sybil adrese) označavaju
  se kao organizacijska pravila ili prihvaćeni rizik, a ne kao kriteriji ugovora.
- Svaka uloga koja može blokirati drugu (npr. prijenos vlasništva) mora imati
  definiran put oporavka i test za njega.
- Svaka izmjena stanja emitira događaj (OwnershipTransferStarted, PointsIssued
  itd.) kako bi se radnje mogle revidirati izvan lanca.
- Prije kodiranja riješiti sva "Otvorena pitanja"; kriterij koji ovisi o
  neriješenom pitanju ne ulazi u implementaciju.
