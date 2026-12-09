# AI dnevnik — GymPoints

| | |
|---|---|
| **Projekt** | GymPoints |
| **Zajednica** | Teretana "Samo Jako" |
| **Niša** | Teretana koja članovima dodjeljuje bodove za dolaske i omogućuje razmjenu za nagrade |
| **Modul** | Nagradna trgovina |

## Sadržaj

| Etapa | Zapisi |
|---|---|
| E1 — Priprema | [T1 — Postavljanje projekta](#t1) · [Prva transakcija](#t1-transakcija) |
| E2 — Specifikacija | [T2 — Specifikacija](#t2-spec) · [T2 — Kritika](#t2-kritika) · [T2 — Kriteriji v2](#t2-kriteriji) |
| E3 — Sučelje i token | [T3 — Sučelje](#t3-sucelje) · [T3 — Token: odgovori na otvorena pitanja](#t3-token) · [T3 — Token: provjera u Remixu](#t3-remix) |
| E4 — Modul i testovi | [T4 — Modul i testovi](#t4) · [Greška AI-ja 1](#t4-greska-1) · [Greška AI-ja 2](#t4-greska-2) · [Greška AI-ja 3](#t4-greska-3) |
| E5 — Sučelje i objava | [T5 — Sučelje i objava](#t5) |

---

## E1 — Priprema

<a id="t1"></a>
### T1 — Postavljanje projekta (2026-12-07)

#### Niša i modul

- **Niša:** teretana koja članovima dodjeljuje bodove za dolaske i omogućuje razmjenu za nagrade
- **Modul:** nagradna trgovina

#### Zapis

- **Cilj termina:** Postaviti okolinu i napraviti prvu transakciju i prvi ciklus sa AI, odrediti nišu: teretana i modul nagradna trgovina.
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  Ponašaj se kao poslovni analitičar za blockchain aplikacije. Gradim
  aplikaciju za: teretanu koja članovima dodjeljuje bodove za dolaske i omogućuje razmjenu za nagrade. Postavi mi pet pitanja, jedno po
  jedno, o tome tko su korisnici, što dobivaju i što se ne smije dogoditi. Ne
  predlaži funkcionalnosti koje nisam spomenuo. Kad završiš, ukratko sažmi što
  si razumio.
  ```

- **Što je AI napravio dobro:** AI mi je lijepo postavio pitanja o mojoj niši, gdje smo prošli intervju i dobili sažetak intervjua koji mislim da je odlična podloga za nastavak projekta
- **Što je AI napravio drugačije nego što sam očekivao:** Dodao mi je prijedloge koje nisam tražio, npr treneri imaju uvid u bodove, mislim da trenere treba izbaciti iz ove aplikacije jer nam trenutno ne trebaju za funkcionalnost bodova za dobijanje besplatne kave ili proteinske čokoladice, kasnije ih mogu dodati ako vlasnik odluči da će jedna od nagrada biti besplatni trening sa trenerom, recepcija može dodavati bodove neograničeno (savjetovao sam mu da je maksimum dodavanja bodova jednom u danu max 10 bodova za jedan dolazak)
- **Što sam dodao u AGENTS.md:** Trenutno sam u AGENTS.md dodao samo naziv projekta i opis
- **Provjera:** Provjerio sam na sepolia.etherscan.io transakciju koju sam poslao i sve je uredno prošlo
- **Naučio sam:** Naucio sam da AI dodaje funkcionalnosti i svoja pravila koja nisam trazio cak i kad mu kazem da to ne radi, zato ogranicenja moram izricito pisati u promptu, tocno onako kako trebaju biti npr 10 bodova, jednom dnevno itd. Na prvoj transakciji sam naucio da se naknada racuna tako da se pomnozi gas used i gas price, te da obican prijenos ETH na obicnu adresu uvijek potrosi 21000 gasa.
- **Commit:** `E1: Dnevnik i prvi ciklus s AI`

#### Odbijeni prijedlozi AI-ja

| # | Prijedlog AI-ja | Odluka | Razlog |
|---|---|---|---|
| 1 | Treneri imaju uvid u bodove | Odbijeno | Treneri mi ne trebaju sada, ako se kasnije odlucim ih ubaciti dodati cu ih |
| 2 | Recepcija dodaje bodove neograničeno | Odbijeno | Recepcija moze dodati samo 10 bodova clanu po danu |
| 3 | Clan moze kupiti samo jednu nagradu | Odbijeno | Clan moze kupiti koliko god nagrada zeli ako ima dovoljno bodova |

<a id="t1-transakcija"></a>
#### Prva transakcija

| Podatak | Vrijednost |
|---|---|
| Moja adresa | `0xBEA3D5a7a97C943ad033C3154A10bf5f8Bae710E` |
| Adresa primatelja | `0x554E9Cf602d8488207711abd58B73EC0F2432319` |
| Hash | [`0xa1e7958c1c2b7cf16d18bb2f9a793d0cb546a5d694e6b5f576232acfa6c34935`](https://sepolia.etherscan.io/tx/0xa1e7958c1c2b7cf16d18bb2f9a793d0cb546a5d694e6b5f576232acfa6c34935) |
| Blok | 12290730 |
| Nonce | 0 |
| Gas used | 21,000 |
| Gas price | 1.500010998 Gwei (0.000000001500010998 ETH) |
| Naknada | gas used × gas price = 21 000 × 1,500010998 Gwei = 31 500,230958 Gwei = **0,000031500230958 ETH** |

---

## E2 — Specifikacija

<a id="t2-spec"></a>
### T2 — Specifikacija (2026-12-07)

- **Cilj termina:** Razvijanje specifikacije pomocu AI agenta, on postavlja pitanja, ja odgovaram prema onome kako zelim funkcionalnosti
- **Najkorisniji prompt (kopiran u cijelosti):**

  <details>
  <summary>Prikaži prompt</summary>

  ```text
  Ponašaj se kao poslovni analitičar za blockchain aplikacije. Gradim: aplikaciju
  za teretanu "Samo Jako" koja članovima dodjeljuje bodove za dolaske i omogućuje
  razmjenu za nagrade.
  Aplikacija ima token zajednice (ERC-20) i modul: nagradna trgovina.
  Postavljaj mi pitanja jedno po jedno (najviše 12) dok ne dobiješ odgovor na
  svako pitanje iz popisa odluka u nastavku. Ne predlaži funkcionalnosti koje
  nisam spomenuo; ako misliš da nešto nedostaje, pitaj me.

  Odluke koje sam već donio: token ima 0 decimala; nije prenosiv među članovima;
  troši se samo pri zamjeni za nagradu; administrator je vlasnik; vlasnik određuje
  nagrade i cijene; bodovi se dobivaju samo dolaskom, max 10 bodova jednom dnevno
  po članu. Treneri su izvan opsega.

  Token zajednice:
  - Naziv, oznaka, decimale: kako se token zove i ima li decimale?
  - Izdavanje: tko smije izdati tokene i koliko najviše odjednom?
  - Ukupna količina: postoji li gornja granica? Ako ne, zašto?
  - Prenosivost: smiju li članovi slati tokene jedni drugima? Vrijedi li to i za
  transferFrom?
  - Trošenje: mogu li se tokeni potrošiti ili spaliti? Tko to pokreće?
  - Administratori: tko dodaje i uklanja administratore? Može li administrator
  ukloniti vlasnika?
  - Gubitak ključa: što ako vlasnik izgubi pristup novčaniku?

  Nagradna trgovina:
  - Tko dodaje nagrade i određuje cijenu? Ima li nagrada zalihu? Što se događa s
  potrošenim bodovima? Kako se nagrada preuzima izvan lanca? Može li se kupnja
  poništiti?

  Kad završimo, popuni docs/SPEC.md prema predlošku u toj datoteci. Kriterije
  prihvaćanja piši isključivo u obliku Zadano / Kada / Tada, s točnom porukom
  greške za neuspješne slučajeve. Poruke bez č, ć, ž, š, đ. Ne piši kod.

  [ovdje zalijepi predložak SPEC.md s 12 naslova]
  ```

  </details>

- **Što je AI napravio dobro:** Dobro je postavio pitanja koja sam ocekivao da ce postaviti, ocekivano je pokrio pocetne slucajeve cak mi je i postavio pitanje o prijenosu vlasnistva sto nisam inicijalno uracunao
- **Što je AI napravio drugačije nego što sam očekivao:** Predlozio mi je da bude ogranicenje na maksimalnu kolicinu tokena JCN, no objasnio sam mu da ne zelim maksimalnu kolicinu i objasnio da zelim sustav gdje clanovi mogu vise mjeseci ili godina "cuvati" bodove kako bi ih poslje mogli razmjenjivati za odredene nagrade s cim se on slozio.
- **Što sam dodao u AGENTS.md:**

  > - Ne pretpostavljaj slucajeve nego me prvo pitaj.
  > - Nemoj sam donositi odluke nego cekaj moju potvrdu.

- **Provjera:** Prosao sam kroz sve slucajeve i cine mi se okej
- **Naučio sam:** Naucio sam da kad stavim u prompt svoj popis odluka koje sam vec donio i popis pitanja na koja trebam odgovor, AI ce vecim dijelom ostati u okviru konteksta, nece izmisljati. No i dalje ce mi predlagati svoja rjesenja, kao sto je predlozio gornju granicu tokena sto nikad nisam spomenuo. Doduse u jednu ruku mi je to i korisno jer mi je predlozio nekakva pitanja o kojima nisam ni razmisljao kao npr. prijenos vlasnistva.
- **Commit:** `E2: specifikacija, prva verzija`

<a id="t2-kritika"></a>
### T2 — Kritika (2026-12-07)

- **Cilj termina:** Kritika AI u drugom chatu na specijikaciju koju sam napravio.
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  Ti si strogi recenzent specifikacija pametnih ugovora. Pročitaj specifikaciju
  u nastavku
  i pronađi:
  1. kontradikcije,
  2. rubne slučajeve koje nijedan kriterij prihvaćanja ne pokriva,
  3. načine na koje bi korisnik ili administrator mogao zloupotrijebiti
  pravila,
  4. kriterije koji nisu provjerljivi.
  Za svaki nalaz navedi točan odjeljak i predloži konkretan kriterij
  prihvaćanja.
  Ne prepravljaj specifikaciju i ne hvali je.
  ```

- **Što je AI napravio dobro:** Dobro je kritizirao cijelu specifikaciju, pronasao je 7 problema sa kontradikcijom, 26 rubnih slucajeva, 12 zlouporaba te 14 kriterija koji nisu provjerljivi. Pronašao je da F3 upućuje na pogrešnu funkciju (F9 umjesto F12), da K18 duplicira K17, te da je 3.3 (kod kao nositeljski token vidljiv na lancu) sigurnosni propust koji sam mogao predvidjeti

  Nalaz 3.3 (citat AI kritičara):

  > 3.3 [K] Krađa nagrade: kod je nositeljski (bearer)
  > F13. Kod pokazuje član na recepciji; tko god zna kod, preuzima nagradu. Na blockchainu je kod javno vidljiv u transakciji/stanju (ako
  > je pohranjen u čistom obliku), pa bilo tko, uključujući drugog člana ili zlonamjernog administratora, može vidjeti kodove tuđih kupnji
  > i preuzeti ih. Administrator može označiti tuđe kupnje preuzetima, a stvarno uručenje je izvan lanca, pa postoji nepoštena radnja bez
  > traga: administrator označi preuzeto, a nagradu zadrži (ili obrnuto, član tvrdi da nije dobio).
  >
  > KP: Zadano: kupnja pripada članu A. Kada: administrator unese kod. Tada: zapis bilježi administratora koji je označio preuzimanje (adresa
  > i vrijeme) i emitira događaj. Dodatno, odluka: kod se čuva kao hash, a član otkriva kod; ili preuzimanje zahtijeva i adresu člana kao ulaz.

- **Što je AI napravio drugačije nego što sam očekivao:** Nalazi 1.2, 1.3 i 1.4 nisu prave kontradikcije. I sam AI to priznaje ("nije kontradikcija nego rupa"), pa se kategorije djelomično preklapaju s rubnim slučajevima. Dio nalaza mi je dao kao gresku dok ja smatram da je to nekakva dodatna odluka koju moram donjeti npr u kojoj vremenskoj zoni ce se racunati dani, koji ce biti redosljed poruka itd...
- **Što sam dodao u AGENTS.md:** sekciju *Pravila iz recenzije specifikacije*:

  > - Svaki kriterij prihvaćanja piše se u obliku Zadano / Kada / Tada s eksplicitnim
  >   početnim i završnim vrijednostima (npr. totalSupply_poslije == totalSupply_prije + 10).
  > - Svaka funkcija (F1–F15) mora imati barem jedan kriterij prihvaćanja; vodi se
  >   tablica sljedivosti.
  > - Za svaku funkciju s ulazima navesti nevaljane ulaze: nulta adresa, adresa
  >   ugovora, pozivatelj = primatelj, količina 0, količina iznad limita.
  > - Poruke grešaka su fiksni stringovi (konvencija velikog slova i dijakritika
  >   odlučena unaprijed); redoslijed provjera uvjeta eksplicitno je naveden.
  > - Svako vremensko pravilo (30 dana, 7 dana, dnevni limit, godišnja članarina)
  >   ima kriterije za granice (−1s, točno, +1s) i odluku o vremenskoj zoni.
  > - Pravila koja se ne mogu provjeriti na lancu (dolasci, Sybil adrese) označavaju
  >   se kao organizacijska pravila ili prihvaćeni rizik, a ne kao kriteriji ugovora.
  > - Svaka uloga koja može blokirati drugu (npr. prijenos vlasništva) mora imati
  >   definiran put oporavka i test za njega.
  > - Svaka izmjena stanja emitira događaj (OwnershipTransferStarted, PointsIssued
  >   itd.) kako bi se radnje mogle revidirati izvan lanca.
  > - Prije kodiranja riješiti sva "Otvorena pitanja"; kriterij koji ovisi o
  >   neriješenom pitanju ne ulazi u implementaciju.

- **Provjera:**
- **Naučio sam:** Naucio sam da je dobro da recenzija bude u drugom chatu, tada nade vise problema nego kad u istom chatu pitam jer AI ima tendenciju braniti svoj rad. No ipak mislim da je vaznije da sam naucio da je na blockchainu sve javno pa tako potadak kao npr. kod kupnje ne smije biti jedini uvijet za izdavanje nagrade. Isto tako sam naucio da nije svaki nalaz koji mi AI da greska, neki nalazi su odluke koje sam moram odluciti i reci mu npr. dan je kalendarski dan po UTCu.
- **Commit:** `E2: kritika ucitana v1`, `E2: kritika ucitana v2`

#### Obrada nalaza AI kritičara

<!-- Obrazlozenje popuni sam, svojim rijecima: zasto si prihvatio ili odbio
     i sto si promijenio u SPEC-u (koji F ili K). -->

| # | Nalaz (odjeljak SPEC-a) | Odluka | Obrazloženje |
|---|---|---|---|
| 1 | F3 upućuje na pogrešnu funkciju (F9 umjesto F12 za zamjenu za nagradu) | ✅ Prihvaćeno | U prvoj verziji F3 funkcija je govorila kako se bodovi spaljuju samo unutar zamjene za nagradu, a F9 je suglasnost administratora za prijenos, trebalo je biti F12 koja je prava funkcija. |
| 2 | K18 duplicira K17 (stara numeracija kriterija) | ✅ Prihvaćeno | Duplicirani kriterij kojeg sam prihvatio jer Admin nije vlasnik pa nije potrebno 2 puta provjeravati. K17 i K18 su spojeni u sadasnji K22|
| 3 | F13: kod kupnje je nositeljski i vidljiv na lancu, pa nagradu može preuzeti bilo tko tko zna kod | ✅ Prihvaćeno | Prihvaceno radi dodatne zastite, kako je sve na blockchainu javno dodana je dodatna provjera kako netko nebi zlouporabio kod kupnje koji je clan dobio. F13 sada traži i adresu člana, novi kriterij K17 („Kod ne pripada navedenom clanu”) i događaj PurchaseCollected, koji bilježi koji je administrator označio preuzimanje. |
| 4 | Odluke o tokenu / F1: nije određeno što je "dan" ni u kojoj vremenskoj zoni se računa dnevni limit i kalendarska godina | ✅ Prihvaćeno | Rijeseno tako da sam odredio da se racuna na kalendarski dan, ako je clan kupio besplatnu clanarinu 31.12. moze ju ponovno kupiti 1.1. jer je to iduca godina, a sto se tice bodova, moze doci u teretanu u 22 sata u petak te onda u 6 ujutro u subotu i dobit ce bodove za oba dana bez obzira sto nije proslo 24 sata od posljednjeg dolaska, dan se računa po UTC-u (block.timestamp / 1 days) |
| 5 | Funkcije: nisu određene točne poruke grešaka i redoslijed provjera (npr. F4, F8, F9) | ✅ Prihvaćeno | Prihvaceno, popravio poruke i dodao one koje nisu imale nista. Funkcije sada imaju i redosljed provjera |
| 6 | F1: administrator ili vlasnik može izdati bodove sam sebi | ✅ Prihvaćeno | Prihvaceno iz razloga sto admin niti vlasnik ne smiju sami sebi izdavati bodove, nego to radi iskljucivo radnik na recepciji u trenutku kada su oni dosli trenirati, ako su na recepciji ne mogu u isto vrijeme i trenirati pa iz toga proizlazi i novo ogranicenje i poruka da se bodovi ne mogu izdati sami sebi |
| 7 | Gubitak ključa: suglasnost svih administratora znači da jedan administrator može trajno blokirati prijenos vlasništva | ✅ Prihvaćeno | Prihvaceno, da se nebi dogodilo da jedan admin blokira vlasnika za prijenos vlasnistva, od sada je potrebna vecina admina |
| 8 | F1: ograničiti broj članova kojima jedan administrator smije izdati bodove u jednom danu | ❌ Odbijeno | Odbijeno, prihvacam rizik da admin moze izdavati nasumicno bodove kome zeli ali ici cemo sa pretpostavkom da se bodovi izdaju iskljucivo kada clan dode na recepciju da se prijavi da je dosao u teretanu |

<a id="t2-kriteriji"></a>
### T2 — Kriteriji v2 (2026-12-08)

- **Cilj termina:** Ponoviti kriterij te rascistiti neka od ostalih nepoznanica koja su mi ostala
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  Molim te da mi ponovno napises datoketu, makni stavke koje spominju trenere, njih nisam spomenuo, makni stavke koje spominju da se clanu moze dodjeliti 1 ili 4 boda, clanu se moze dodjeliti iskljucivo 10 bodova za dolazak u teretanu i za nista vise ne dobiva bodove
  ```

- **Što je AI napravio dobro:** Napravio je dobro kritiku, postupao uglavnom po uputama koje sam mu zadao
- **Što je AI napravio drugačije nego što sam očekivao:** Dodao mi je trenere i sam je izmislio da se clanovima bodovi mogu dodjeljivati npr 4 ili 6 bodova, dok sam ja izricito mislio da clan dobije 10 bodova za dolazak i nikako drugacije ne moze dobiti bodove, ne moze dobiti npr 4 boda pa kasnije u danu jos 6 bodova.
- **Što sam dodao u AGENTS.md:** —
- **Provjera:** Procitao SPEC.md datoteku, za sada mi se funkcije i kriteriji cine okej, vrlo vjerovatno cu kasnije jos jednom pokrenuti kriticara no samo kako bi mi rascistio moda nekakve nedoumice koje su mi jos ostale ali za sada je ovako okej
- **Naučio sam:** Kada AI prepisuje cijeli kod, ponekad zna vratiti neke stvari koje sam prethodno izbacio, npr. treneri, djelomicni bodovi. Nakon svakog novog pisanja koda AIa moram provjeriti i procitati cijelu datototeku ne samo dio koji sam ga trazio da promjeni. Takve zabrane bi bilo pametno dodati u AGENTS.md radi daljnjeg drzanja tih pravila
- **Commit:** `E2: promjenjena SPEC.md, rijesena neka otvorena pitanja`

---

## E3 — Sučelje i token

<a id="t3-sucelje"></a>
### T3 — Sučelje (2026-12-08)

- **Cilj termina:** Postaviti sucelje, poslati ga na Remix i provjeriti dali je sve proslo bez gresaka
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  Iz docs/SPEC.md napiši dva Solidity sučelja (interface) u datoteci contracts/I[Naziv].sol za
  pragma solidity ^0.8.24. Jedno neka bude I[Naziv]Token (token, uloge i administracija), a drugo
  I[Naziv]Modul (modul po izboru). Uključi sve funkcije i događaje iz specifikacije, s točnim
  tipovima parametara, bez implementacije. Iznad svake funkcije napiši komentar s ulogom
  koja je smije pozvati i oznakama kriterija (npr. SPEC: K1, K3).
  Ako za neku funkciju moraš nešto pretpostaviti jer nije u specifikaciji, nemoj
  pretpostavljati, nego mi postavi pitanje.
  ```

- **Što je AI napravio dobro:** Dobro je generirao sucelja, prosla su mi na Remixu bez ikakvih gresaka
- **Što je AI napravio drugačije nego što sam očekivao:** Nije nista dodao niti krivo napravio kompajliranje je proslo
- **Što sam dodao u AGENTS.md:** —
- **Provjera:** Kopirao sucelje koje mi je poslao te provjerio na Remixu, compileao po Solidity 0.8.24 i sve je proslo uredno
- **Naučio sam:** Ako prvo dam AIu da mi napise sucelje, moze se provjeriti compileira li se i odgovara li na specifikaciju, i prije nego je implementirano. Oznake kriterija iznad funkcija pomazu mi da se snadem u kodu tako da lakse znam iz kojeg pravila dolaze.
- **Commit:** `E3: sucelje i sljedivost`

<a id="t3-token"></a>
### T3 — Token: odgovori na otvorena pitanja (2026-12-08)

- **Cilj termina:** Procesljati jos jednom sucelje kako bi mogao nastaviti na iduce zadatke za token. Poceti zadatke za token i ispraviti greske
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  Odgovori na pitanja:
  O1 staviti cemo da i vlasnik smije pokrenuti prijenos
  O2 moze racunamo ga da je automatski suglasan
  O3 postaje administrator
  O5 clan mora biti prethodno evidentiran
  O6 tako je razdoblje vrijedi samo nakon otkazivanja
  ```

- **Što je AI napravio dobro:** Ispravio je neke greske koje je prethodno predvidio, dao mi do znanja da ima jos nekih otvorenih pitanja koja ce biti rijesena u etapi 4.
- **Što je AI napravio drugačije nego što sam očekivao:** Dodao mi je neke stvari koje nisam zelio, npr kada sam mu u odgovorima dao da se clan prvo mora evidentirati da je aktivan clan teretane, dodao je stavku da clan to moze sam uciniti, ispravio sam ga i rekao da jedino admin ili vlasnik smiju clana evidentirati kao clana teretane
- **Što sam dodao u AGENTS.md:** —
- **Provjera:**
- **Naučio sam:** Naucio sam da odgovori na postavljena mi pitanja moraju biti potpuni. Ako ne kazsem tko smije pozvati funkciju, AI to sam pretpostavi, npr. kako mi je odlucio da se clan sam moze evidentirati. Kod svake ali bas svake odluke mu trebam sve objasniti pa tako i tko smije izvrsiti odluku.
- **Commit:** `E3: token, azurirana specifikacija i sucelje`

<a id="t3-remix"></a>
### T3 — Token: provjera u Remixu (2026-12-08)

| Postavka | Vrijednost |
|---|---|
| Compiler | Solidity 0.8.24 — bez grešaka i upozorenja |
| Environment | Remix VM |
| Ugovor | GymPoints |
| Vlasnik | Account 1 |
| Član | Account 2 |
| Račun bez ovlasti | Account 3 |

| Kriterij | Što sam kliknuo | Očekivano | Dobiveno (poruka iz konzole) | Snimka |
|---|---|---|---|---|
| K38 (uspješan) | Account 1 pozvao registerMember (address) na Account 2| Da je Account 2 dodan na popis clanova | ✅ Uspjeh — value: 0 wei, logs: 1, hash: 0xc1a...9c58 | ![K38](slike/Screenshot1%20K38%20prosao.png) |
| K3 (neuspješan, ovlast) | Sa Accounta 3 pokusao dodati bodove | Pada: "Samo vlasnik ili administrator smiju izdavati bodove" | ❌ The transaction has been reverted to the initial state.<br>Reason provided by the contract: "Samo vlasnik ili administrator smiju izdavati bodove". | ![K3](slike/Screenshot2%20K3%20pao.png) |
| K2 (po izboru) | Sa Accounta 1 ponovno pozvao dodjelu bodova za Account 2 | Pada: "Dnevni limit od 10 bodova je dosegnut", `balanceOf(clan)` ostaje 10 | ❌ The transaction has been reverted to the initial state.<br>Reason provided by the contract: "Dnevni limit od 10 bodova je dosegnut". | ![K2](slike/Screenshot3%20K2%20pao%20limit%20doesgnut.png) |

#### Nalazi (odstupanja očekivano / dobiveno)

- Nema odstupanja

- **Commit:** `E3: token`

---

## E4 — Modul i testovi

<a id="t4"></a>
### T4 — Modul i testovi (2026-12-08)

- **Cilj termina:** Razraditi etapu 4, postaviti hardhat3, napraviti modul, testove i proci sve testove
- **Najkorisniji prompt (kopiran u cijelosti):**

  ```text
  cekaj cekaj, jesmo li ovo dobro napravili, sve zadatke si izvrsio tocno?
  ```

- **Što je AI napravio dobro:** Dobro je odradio sve zadatke, predlozio mi izmjene, predlozio mi kako bi mogao rijesiti ostala otvorena pitanja kako bi etapa 4 uspjesno bila zavrsena.
- **Što je AI napravio drugačije nego što sam očekivao:** opisano u tri zapisa ispod ([Greška 1](#t4-greska-1), [Greška 2](#t4-greska-2), [Greška 3](#t4-greska-3)).
- **Što sam dodao u AGENTS.md:** Nisam jos nista razmisljam da dodam novu liniju koja objasnjava da za svaku odluku pita mene, ali ako je preskocio i prvu uputu ne znam dali bi imalo smisla ponovno pisati isto.
- **Provjera:** Provjerio testove u terminalu pomocu naredbe npx hardhat test, svi testovi uspjesno prolaze.
- **Naučio sam:** Naucio sam da jednim jednostavnim pitanjem kojim natjeram AI da pregleda ponovno sve sto je napravio uoci greske koje je sam napravio i cak mi i prizna da je radio protivno pravilima gdje je neke stvari odlucio umjesto mene bez pitanja bez icega. Takvo pitanje bi mozda bilo dobro postaviti nakon svakog malo veceg zadatka, ovo sam ga pitao u istom chatu, mozda bi rezultat ispao jos bolji kada bi ga pitao u drugom chatu.
- **Commit:** `E4: modul i testovi`

<a id="t4-greska-1"></a>
### T4 — Greška AI-ja 1: sam donio 5 odluka bez moje potvrde (2026-12-08)

- **Što je AI napravio krivo:** Ono sto me najvise iznenadilo, dovezujem se na pitanje o promptu, kada sam mu poslao dali je sve dobro napravio, provjerio je i na kraju mi je priznao da nije radio po uputama iz agents.md, 5 "sitnih" odluka je sam upisao bez prethodnog pitanja mene i moje potvrde:
  1. AI je sam odlučio da identifikator nagrade počinje od 0.
  2. getReward i getPurchase padaju za nepostojeću nagradu ili kod, s postojećim porukama „Nagrada ne postoji” i „Kod ne postoji”. Bez toga bi vratile prazan zapis s nulama.
  3. K46 sam proširio uspješnim slučajem: modul spali 10 bodova i stanje se smanji.
  4. Konstruktor modula ne provjerava adresu tokena, jer o tome nema odluke u SPEC-u.
  5. U .gitignore sam dodao types/ i ignition/deployments/, mape koje Hardhat sam stvara.
- **Provjerio i ispravio:** Na kraju sam se slozio sa promjenama jer po dodatnom objasnjenju ima smisla da je napravio tako kako je napravio.
- **Naučio sam:** Pravila u AGENTS.md mi ne jamce da ce ih se AI 100% drzati. Posebice kao u ovom primjeru sa sitnim odlukama koje mu se cine ocitima, ako je napisano da svaku odluku pita mene ocekujem da ce tako i napraviti. Umjesto da postavljam duplo pravilo mozda je najbolje nakon svakog veceg zadatka ga pitati i traziti popis svih pretpostavki koje je napravio. Tako opet imam kontrolu nad onime sto se radi te mogu odobriti i te "sitne" odluke.

<a id="t4-greska-2"></a>
### T4 — Greška AI-ja 2: test za 1. siječnja pao zbog staticCall (2026-12-08)

- **Što je AI napravio krivo:** Druga greska je greska u testu gdje je test za kupnju članarine 1. siječnja pao je iako je ugovor bio ispravan. Pomoćna funkcija koristila je staticCall, koji se izvršava s vremenom zadnjeg bloka (31. prosinca).
- **Provjerio i ispravio:** Ispravljeno je čitanjem koda kupnje iz događaja RewardRedeemed.
- **Naučio sam:** Naucio sam da staticCall simulira poziv nad stanjem i vremenom zadnjeg rudarenog bloka a ne bloka u kojem ce se transakcija izvrsiti. Kod logike koja ovisi o vremenu, upravo iz tog razloga mi moze dati drugaciji rezultat pa povratne vrijednosti transakcije sigurnije mi je citati iz eventa. Test koji padne ne znaci uvijek da je ugovor kriv, mozda je problem u testu.

<a id="t4-greska-3"></a>
### T4 — Greška AI-ja 3: token i modul opisani kao jedan ugovor (2026-12-08)

- **Što je AI napravio krivo:** Treca greska je greske u SPECU, u etapi 3 AI je opisao token i modul kao jedan ugovor, a upute za etapu 4 traže poseban modul.
- **Provjerio i ispravio:** Morao sam ga prepraviti i reci mu da cemo raditi poseban modul.
- **Naučio sam:** Naucio sam da greska u specifikaciji koja se prenese u sve iduce etape, je puno teze popravljiva nego da je odmah rijesena. Prije kodiranja trebam temeljitije provjeriti i samu arhitekturu a ne samo funkcije i kriterije. Takoder dobro bi bilo unaprijed procitati upute za sve etape cisto da znam sto me kasnije ceka pa se ovakve greske mogu puno lakse izbjeci.

---

## E5 — Sučelje i objava

<a id="t5"></a>
### T5 — Sučelje i objava (2026-12-09)

- **Cilj termina:** Napraviti etapu 5 projekta, sucelje i objaviti ugovore na Sepoliji
- **Najkorisniji prompt (kopiran u cijelosti):**
    Krenemo raditi etapu 5. Molim te za pocetak mi ispisi sto sve trebamo napraviti, nakon toga napravi mi intervju i pitaj me sva pitanja koja su ti bitna za ovu etapu. Na kraju slozi plan kako cemo implementirati etapu 5 u dosadasnji projekt
- **Što je AI napravio dobro:** Dobro je razradio plan, pitao me neka pitanja koja su mu trebala dodatno objasnjenje. Nakon toga je dobro slozio plan po kojem sam na kraju krajeva i radio.
- **Što je AI napravio drugačije nego što sam očekivao:** U ovoj etapi nije bilo losih strana AIa, sve sto sam od njega trazio to sam i dobio.
- **Što sam dodao u AGENTS.md:**
- **Provjera:** Provjera u localhostu, spojen na metamask i sve radi kao i ocekivano, vlasnik dodaje admine, admini mogu evidentirati clanove, dodati im bodove za dolazak, clanovi mogu razmjenjivati bodove za nagrade. Sve greske koje sam uspio triggerati su se ispisale na vrhu ekrana da je greska, isto tako sve transakcije koje su prosle pisale su unutar zelenog okvira te su na kraju imale poveznicu na transakciju.
- **Naučio sam:** Naucio sam kako kontrolirati AI, kako mu dati kontrole koje zapravo treba, naucio sam kako ugovore koji su u remixu spojiti sa metamaskom te na kraju krajeva kako cijeli proces ustvari izgleda.
- **Commit:**
