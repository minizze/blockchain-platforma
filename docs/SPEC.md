# Specifikacija: GymPoints

## Opis

GymPoints je aplikacija za teretanu "Samo Jako". Članovi dobivaju bodove za dolaske u teretanu i mogu ih zamijeniti za nagrade (kava, proteinska čokoladica, besplatna mjesečna članarina). Bodovi su token zajednice (ERC-20) s nazivom Jacina i oznakom JCN. Aplikacija ima dva dijela: token JCN i modul nagradne trgovine.

Ugovor poznaje samo adrese novčanika, ne osobe. Svako pravilo "po članu" na lancu znači "po adresi".

## Korisnici i uloge

- **Član**: dobiva bodove dolaskom, zamjenjuje ih za nagrade i preuzima nagrade na recepciji.
- **Administrator**: djelatnik recepcije kojeg određuje vlasnik ("zamjenik" vlasnika). Izdaje bodove, označava preuzimanje nagrada, bilježi istek nepreuzetih kupnji, sudjeluje u prijenosu vlasništva. Administratori čine skup adresa; vlasnik ne može biti u tom skupu.
- **Vlasnik**: jedan novčanik. Izdaje bodove, dodaje i uklanja administratore, određuje nagrade, cijene i zalihe, bilježi istek nepreuzetih kupnji, može otkazati prijenos vlasništva.

## Odluke o tokenu

| Tema | Odluka |
|---|---|
| Naziv | Jacina |
| Oznaka | JCN |
| Decimale | 0 |
| Izdavanje | Vlasnik i administratori, isključivo za dolazak člana u teretanu (organizacijsko pravilo, ugovor ga ne provjerava). Član za dolazak dobiva točno 10 bodova, ni više ni manje. Za ništa drugo član ne dobiva bodove. Nitko ne smije izdati bodove sam sebi. Bodovi se ne mogu izdati na nultu adresu ni na adresu samog ugovora. Svako izdavanje emitira događaj s adresom izdavatelja, adresom člana i danom. |
| Dnevni limit izdavanja | Najviše jedno izdavanje od 10 bodova po članu na dan. Nema ograničenja po izdavatelju. |
| Ukupna količina | Bez gornje granice. Rast ograničava samo dnevni limit po članu. Razlog: član smije skupiti više bodova nego što košta pojedina nagrada pa u jednom danu može zamijeniti više nagrada (npr. članarinu, kavu i čokoladicu). |
| Prenosivost | Token nije prenosiv. Funkcije transfer, transferFrom i approve uvijek padaju, za sve uloge. Stanja, ukupna količina i dopuštenja pritom ostaju nepromijenjeni. |
| Trošenje | Bodovi se troše isključivo pri zamjeni za nagradu. Izravno spaljivanje bez nagrade nije moguće nikome. Zamjenu pokreće sam član, nad vlastitim bodovima. |
| Spaljivanje | Potrošeni bodovi spaljuju se trajno i nestaju iz ukupne količine. |
| Administratori | Samo vlasnik dodaje i uklanja administratore. Vlasnik ne može biti administrator. Administrator ne smije ukloniti vlasnika ni drugog administratora. |
| Gubitak ključa | Vlasništvo se može prenijeti na novi novčanik. Prijenos pokreće administrator, potrebna je suglasnost većine administratora (više od polovice) i prihvaćanje novog vlasnika, najranije 24 sata nakon pokretanja. |

### Pravilo o vremenu

Svaki rok istječe kada je trenutak veći ili jednak početku + trajanje roka. Vrijedi za rok prijenosa (7 dana), rok preuzimanja kupnje (30 dana), odgodu prihvaćanja prijenosa (24 sata) i razdoblje hlađenja (7 dana). Točan trenutak isteka već pripada "poslije" roka.

### Pravila prijenosa vlasništva

- Prijenos je "u tijeku" od pokretanja do prihvaćanja, otkazivanja ili isteka (7 dana od pokretanja).
- Dok je prijenos u tijeku, dodavanje i uklanjanje administratora (F4, F5) je blokirano. Izmjena nagrada (F6, F7) nije blokirana.
- Većina znači da je broj suglasnosti pomnožen s 2 veći od broja administratora. Skup administratora ne mijenja se tijekom prijenosa, pa je broj administratora isti od pokretanja do prihvaćanja.
- Novi vlasnik smije prihvatiti prijenos tek kada je prošlo 24 sata od pokretanja, a najkasnije do isteka roka od 7 dana.
- Stari vlasnik smije otkazati prijenos prije nego ga novi vlasnik prihvati.
- Istekao prijenos više nije "u tijeku": blokada dodavanja i uklanjanja administratora prestaje u trenutku isteka, a može se pokrenuti novi prijenos. Novi prijenos počinje bez ikakvih suglasnosti iz prethodnog prijenosa.
- Nakon otkazivanja prijenosa novi prijenos ne može se pokrenuti 7 dana (razdoblje hlađenja). Razlog: sprječava da administrator serijskim pokretanjem prijenosa trajno blokira vlasnika. Odmah nakon otkazivanja vlasnik smije dodavati i uklanjati administratore.
- Nakon uspješnog prihvaćanja prijenos više nije u tijeku, suglasnosti se brišu, a ako je novi vlasnik bio u skupu administratora, uklanja se iz njega.

## Odluke o modulu

| Tema | Odluka |
|---|---|
| Tko određuje nagrade i cijene | Samo vlasnik |
| Izmjena nagrada | Vlasnik smije povećati i smanjiti cijenu, povećati zalihu (zadaje se količina koja se dodaje) te deaktivirati nagradu |
| Status nagrade | Aktivna ili deaktivirana. Status "uklonjena" ne postoji. |
| Deaktivirana nagrada | Ne može se kupiti. Postojeće kupnje te nagrade ostaju preuzimljive do isteka roka. Istek takve kupnje vraća zalihu nagradi neovisno o njenom statusu. |
| Primjena nove cijene | Samo na buduće kupnje |
| Zaliha | Svaka nagrada ima ograničenu količinu. Zaliha se smije samo povećati. |
| Besplatna mjesečna članarina | Adresa je smije zamijeniti najviše jednom u tekućoj kalendarskoj godini (ograničenje po adresi). Kupnja 31. prosinca ne sprječava kupnju 1. siječnja; to je izričito dopušteno. |
| Potrošeni bodovi | Trajno se spaljuju |
| Preuzimanje | Svaka kupnja dobiva jedinstveni kod. Član ga pokazuje na recepciji, a preuzimanje označava administrator tako da unese kod kupnje i adresu člana. Preuzimanje uspijeva samo ako adresa člana odgovara članu koji je izvršio kupnju. Označavanje emitira događaj s kodom, adresom člana i adresom administratora koji je označio preuzimanje. |
| Rok preuzimanja | 30 dana od kupnje. Nakon isteka roka preuzimanje više nije moguće, bez obzira je li istek već zapisan (F14). |
| Poništavanje | Kupnja se ne može poništiti |
| Istek nepreuzete kupnje | Bilježi ga vlasnik ili administrator (F14). Bodovi se ne vraćaju članu. Nagrada se vraća u zalihu. Za članarinu istekla kupnja i dalje se računa kao kupljena za tu kalendarsku godinu. |

## Funkcije

**F1. Izdavanje bodova**
- Tko: vlasnik ili administrator.
- Ulaz: adresa člana. Broj bodova nije ulaz, uvijek je točno 10.
- Radi: povećava stanje člana za 10 i ukupnu količinu za 10 te emitira događaj s izdavateljem, članom i danom. Član smije dobiti bodove najviše jednom dnevno.
- Redoslijed provjera: ovlast pozivatelja, adresa primatelja, samoizdavanje, dnevni limit.
- Pada:
  - pozivatelj nije vlasnik ni administrator: "Samo vlasnik ili administrator smiju izdavati bodove"
  - adresa primatelja je nulta adresa ili adresa ugovora: "Bodove nije moguce izdati na ovu adresu"
  - adresa primatelja jednaka je adresi pozivatelja: "Bodove nije dozvoljeno izdavati samome sebi"
  - član je danas već dobio bodove: "Dnevni limit od 10 bodova je dosegnut"

**F2. Prijenos bodova (transfer, transferFrom, approve)**
- Tko: nitko.
- Radi: ništa, uvijek pada.
- Pada: uvijek, s porukom "Bodove nije dozvoljeno prenositi na druge clanove".

**F3. Izravno spaljivanje bodova**
- Tko: nitko izvana.
- Ulaz: količina bodova; potpis je `burn(uint256 amount)`.
- Radi: ništa, uvijek pada, za bilo koju vrijednost ulaza. Bodovi se spaljuju samo unutar zamjene za nagradu (F12).
- Pada: uvijek, s porukom "Bodove nije moguce izravno potrositi".

**F4. Dodavanje administratora**
- Tko: samo vlasnik.
- Ulaz: adresa novog administratora.
- Radi: adresa postaje administrator.
- Redoslijed provjera: ovlast, blokada prijenosa, valjanost adrese, vlasnik, već administrator.
- Pada:
  - pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju"
  - prijenos vlasništva je u tijeku: "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku"
  - adresa je nulta ili adresa ugovora: "Adresa nije valjana za ovu radnju"
  - adresa je adresa vlasnika: "Vlasnik ne moze biti administrator"
  - adresa je već administrator: "Adresa je vec administrator"

**F5. Uklanjanje administratora**
- Tko: samo vlasnik.
- Ulaz: adresa administratora.
- Radi: adresa prestaje biti administrator.
- Redoslijed provjera: ovlast, blokada prijenosa, je li adresa administrator.
- Pada: iste poruke za ovlast i blokadu kao F4. Ako adresa nije administrator: "Adresa nije administrator". Administrator koji pokuša ukloniti vlasnika ili drugog administratora pada na prvoj provjeri (ovlast).

**F6. Dodavanje nagrade**
- Tko: samo vlasnik.
- Ulaz: naziv nagrade, cijena u bodovima, početna zaliha, oznaka je li to besplatna članarina (ograničenje jednom godišnje po adresi).
- Radi: stvara aktivnu nagradu.
- Redoslijed provjera: ovlast, naziv, cijena, zaliha.
- Pada:
  - pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju"
  - naziv je prazan: "Naziv nagrade ne smije biti prazan"
  - cijena je 0: "Cijena mora biti veca od nule"
  - početna zaliha je 0: "Pocetna zaliha mora biti veca od nule"

**F7. Izmjena nagrade**
- Tko: samo vlasnik.
- Ulaz: nagrada, nova cijena, količina koja se dodaje zalihi i oznaka deaktivacije. Sva tri ulaza uvijek se šalju; vrijednost 0 za cijenu, 0 za količinu i `false` za deaktivaciju znače "bez promjene".
- Radi: ako je nova cijena veća od 0, postavlja se kao cijena nagrade i vrijedi samo za buduće kupnje (cijena 0 znači da se cijena ne mijenja). Ako je količina veća od 0, dodaje se zalihi (zaliha se smije samo povećati). Ako je deaktivacija `true`, nagrada se deaktivira. Deaktivirana nagrada ne može se kupiti, a postojeće kupnje ostaju preuzimljive.
- Redoslijed provjera: ovlast, postojanje nagrade.
- Pada:
  - pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju"
  - nagrada ne postoji: "Nagrada ne postoji"

**F8. Pokretanje prijenosa vlasništva**
- Tko: administrator (vlasnik: vidi Otvorena pitanja).
- Ulaz: adresa novog vlasnika.
- Radi: otvara prijenos s rokom od 7 dana i najranijim prihvaćanjem nakon 24 sata, bez ikakvih suglasnosti, te emitira događaj. Dok traje, F4 i F5 su blokirani. Može se pokrenuti i nakon isteka prethodnog prijenosa.
- Redoslijed provjera: ovlast, valjanost adrese, prijenos u tijeku, razdoblje hlađenja.
- Pada:
  - pozivatelj nije administrator: "Samo administrator smije pokrenuti prijenos vlasnistva"
  - adresa novog vlasnika je nulta ili adresa ugovora: "Adresa nije valjana za ovu radnju"
  - prijenos je već u tijeku: "Prijenos vlasnistva je vec u tijeku"
  - od otkazivanja prethodnog prijenosa nije prošlo 7 dana: "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja"

**F9. Suglasnost administratora za prijenos**
- Tko: svaki administrator.
- Radi: bilježi suglasnost tog administratora za tekući prijenos i emitira događaj. Ponovljena suglasnost istog administratora ne mijenja broj suglasnosti (ne pada).
- Redoslijed provjera: ovlast, prijenos u tijeku.
- Pada:
  - pozivatelj nije administrator: "Samo administrator smije dati suglasnost"
  - nema prijenosa u tijeku: "Nema prijenosa u tijeku"

**F10. Prihvaćanje prijenosa vlasništva**
- Tko: imenovani novi vlasnik.
- Radi: ako je prijenos u tijeku, prošlo je najmanje 24 sata od pokretanja, rok od 7 dana nije istekao i većina administratora je suglasna, novi vlasnik postaje vlasnik, prijenos završava, suglasnosti se brišu, a novi vlasnik uklanja se iz skupa administratora ako je u njemu bio. Emitira događaj.
- Redoslijed provjera: prijenos u tijeku, pozivatelj, odgoda od 24 sata, većina.
- Pada:
  - prijenos nije u tijeku, istekao je ili je otkazan: "Prijenos vlasnistva nije valjan ili je istekao"
  - pozivatelj nije imenovani novi vlasnik: "Samo imenovani novi vlasnik smije prihvatiti prijenos"
  - prošlo je manje od 24 sata od pokretanja: "Prijenos vlasnistva jos nije moguce prihvatiti"
  - većina administratora nije suglasna: "Prijenos vlasnistva nije valjan ili je istekao"

**F11. Otkazivanje prijenosa vlasništva**
- Tko: vlasnik, prije prihvaćanja.
- Radi: prijenos se poništava, F4 i F5 ponovno rade, a bilježi se vrijeme otkazivanja od kojeg teče razdoblje hlađenja od 7 dana (F8).
- Redoslijed provjera: ovlast, prijenos u tijeku.
- Pada:
  - pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju"
  - nema prijenosa u tijeku (nikad pokrenut, istekao, već otkazan ili prihvaćen): "Nema prijenosa u tijeku". Vrijeme zadnjeg otkazivanja pritom se ne mijenja.

**F12. Zamjena bodova za nagradu**
- Tko: član, nad vlastitim bodovima.
- Ulaz: nagrada.
- Radi: provjerava uvjete, trajno spaljuje cijenu nagrade iz stanja člana, smanjuje zalihu za 1 i stvara kupnju s jedinstvenim kodom i rokom od 30 dana. Za besplatnu članarinu bilježi kupnju za tekuću kalendarsku godinu. Vraća kod kupnje.
- Redoslijed provjera: postojanje nagrade, dostupnost, zaliha, godišnje ograničenje članarine, dovoljno bodova.
- Pada:
  - nagrada ne postoji: "Nagrada ne postoji"
  - nagrada deaktivirana: "Nagrada nije dostupna"
  - zaliha je 0: "Nagrade nema na zalihi"
  - druga članarina u istoj kalendarskoj godini: "Besplatna clanarina vec je iskoristena ove godine"
  - premalo bodova: "Nedovoljno bodova za ovu nagradu"

**F13. Označavanje preuzimanja nagrade**
- Tko: administrator (vlasnik: vidi Otvorena pitanja).
- Ulaz: kod kupnje i adresa člana.
- Radi: ako adresa člana odgovara članu kupnje, kupnja se označava kao preuzeta i emitira se događaj s kodom, članom i administratorom.
- Redoslijed provjera: ovlast, postojanje koda, status i rok, pripadnost članu.
- Pada:
  - pozivatelj nije administrator: "Samo administrator smije oznaciti preuzimanje"
  - kod ne postoji: "Kod ne postoji"
  - kupnja je preuzeta, istekla ili je prošlo 30 dana od kupnje (i kad istek još nije zapisan): "Kod je istekao ili je vec preuzet"
  - adresa člana ne odgovara članu kupnje: "Kod ne pripada navedenom clanu"

**F14. Zapis isteka nepreuzete kupnje**
- Tko: vlasnik ili administrator.
- Ulaz: kod kupnje.
- Radi: kupnja dobiva status istekla, nagrada se vraća u zalihu (neovisno o statusu nagrade), a bodovi se ne vraćaju. Za članarinu kupnja i dalje vrijedi za tu godinu.
- Redoslijed provjera: ovlast, postojanje koda, status i rok.
- Pada:
  - pozivatelj nije vlasnik ni administrator: "Samo vlasnik ili administrator smiju zabiljeziti istek"
  - kod ne postoji: "Kod ne postoji"
  - kupnja je preuzeta, već zapisana kao istekla ili rok od 30 dana još nije prošao: "Kupnja nije istekla ili je vec obradena"

**F15. Čitanje podataka**
- Tko: svi.
- Radi: stanje člana, ukupna količina, popis nagrada, status kupnje.

## Matrica ovlasti

| Radnja | Član | Administrator | Vlasnik |
|---|---|---|---|
| Izdati bodove (F1) | Ne | Da, ali ne sebi | Da, ali ne sebi |
| Prenijeti bodove (F2) | Ne | Ne | Ne |
| Izravno spaliti bodove (F3) | Ne | Ne | Ne |
| Dodati ili ukloniti administratora (F4, F5) | Ne | Ne | Da |
| Dodati ili izmijeniti nagradu (F6, F7) | Ne | Ne | Da |
| Pokrenuti prijenos vlasništva (F8) | Ne | Da | Otvoreno pitanje (O1) |
| Dati suglasnost za prijenos (F9) | Ne | Da | Ne |
| Prihvatiti prijenos (F10) | Samo imenovani novi vlasnik | Samo ako je imenovani novi vlasnik | Ne |
| Otkazati prijenos (F11) | Ne | Ne | Da |
| Zamijeniti bodove za nagradu (F12) | Da, samo svoje | Da, samo svoje | Da, samo svoje |
| Označiti preuzimanje (F13) | Ne | Da | Otvoreno pitanje (O1) |
| Zabilježiti istek kupnje (F14) | Ne | Da | Da |
| Čitati podatke (F15) | Da | Da | Da |

## Model podataka na lancu

- **Token**: naziv Jacina, oznaka JCN, decimale 0, stanja članova, ukupna količina.
- **Uloge**: adresa vlasnika, skup administratora.
- **Dnevno izdavanje**: po članu i danu, je li član tog dana već dobio bodove.
- **Nagrada**: identifikator, naziv, cijena, zaliha, status (aktivna ili deaktivirana), oznaka besplatne članarine.
- **Kupnja**: jedinstveni kod, član, nagrada, plaćena cijena, vrijeme kupnje, rok isteka (30 dana), status (kupljena, preuzeta, istekla).
- **Članarina po godini**: po adresi i kalendarskoj godini, je li besplatna članarina već kupljena.
- **Prijenos vlasništva** (najviše jedan aktivan): predloženi novi vlasnik, vrijeme pokretanja, najraniji trenutak prihvaćanja (pokretanje + 24 sata), rok isteka (pokretanje + 7 dana), suglasnosti administratora.
- **Zadnje otkazivanje prijenosa**: vrijeme zadnjeg otkazivanja, za razdoblje hlađenja od 7 dana.
- **Događaji**: izdavanje bodova (F1), pokretanje prijenosa (F8), suglasnost (F9), prihvaćanje prijenosa (F10), označavanje preuzimanja (F13).

## Sučelje ugovora

Jedan ugovor implementira oba sučelja u `contracts/IGymPoints.sol`: `IGymPointsToken` (token, uloge, administracija, prijenos vlasništva) i `IGymPointsModul` (nagradna trgovina). Zamjena za nagradu (F12) spaljuje bodove interno, pa u sučelju nema funkcije za spaljivanje koju bi modul pozivao izvana. Ovlasti se provjeravaju interno preko `owner()` i `isAdmin()`.

`IGymPointsToken` nasljeđuje OpenZeppelinov `IERC20Metadata`, pa standardni događaji `Transfer` (pri izdavanju i spaljivanju) i `Approval` postoje po standardu ERC-20.

### Imena i potpisi funkcija

| Funkcija | Sučelje | Potpis |
|---|---|---|
| F1 | Token | `issuePoints(address member)` |
| F2 | Token | `transfer(address to, uint256 value) returns (bool)`, `transferFrom(address from, address to, uint256 value) returns (bool)`, `approve(address spender, uint256 value) returns (bool)` |
| F3 | Token | `burn(uint256 amount)` |
| F4 | Token | `addAdmin(address admin)` |
| F5 | Token | `removeAdmin(address admin)` |
| F6 | Modul | `addReward(string name, uint256 price, uint256 initialStock, bool isMembership) returns (uint256 rewardId)` |
| F7 | Modul | `updateReward(uint256 rewardId, uint256 newPrice, uint256 stockToAdd, bool deactivate)` |
| F8 | Token | `initiateOwnershipTransfer(address newOwner)` |
| F9 | Token | `approveOwnershipTransfer()` |
| F10 | Token | `acceptOwnershipTransfer()` |
| F11 | Token | `cancelOwnershipTransfer()` |
| F12 | Modul | `redeem(uint256 rewardId) returns (uint256 code)` |
| F13 | Modul | `markCollected(uint256 code, address member)` |
| F14 | Modul | `recordExpiry(uint256 code)` |
| F15 | Token | `owner()`, `isAdmin(address account)`, te ERC-20: `balanceOf`, `totalSupply` |
| F15 | Modul | `getReward(uint256 rewardId)`, `rewardCount()`, `getPurchase(uint256 code)` |

### Tipovi

- Identifikator nagrade je `uint256`, kod kupnje je `uint256`.
- `Reward { string name; uint256 price; uint256 stock; bool active; bool isMembership; }`
- `Purchase { address member; uint256 rewardId; uint256 pricePaid; uint256 purchasedAt; uint256 expiresAt; PurchaseStatus status; }`
- `PurchaseStatus { Bought, Collected, Expired }` (kupljena, preuzeta, istekla)

### Događaji

Samo oni iz specifikacije (F1, F8, F9, F10, F13), uz standardne ERC-20 događaje:

| Događaj | Parametri |
|---|---|
| `PointsIssued` (F1) | `address indexed issuer`, `address indexed member`, `uint256 day` (UTC, `block.timestamp / 1 days`) |
| `OwnershipTransferInitiated` (F8) | `address indexed newOwner`, `address indexed initiator`, `uint256 initiatedAt` |
| `OwnershipTransferApproved` (F9) | `address indexed admin` |
| `OwnershipTransferAccepted` (F10) | `address indexed previousOwner`, `address indexed newOwner` |
| `PurchaseCollected` (F13) | `uint256 indexed code`, `address indexed member`, `address indexed admin` |

Za F4, F5, F6, F7, F11, F12 i F14 nema posebnih događaja.

## Što se NE sprema na blockchain

- Osobni podaci članova (ime, kontakt, podaci o članstvu).
- Identitet osobe iza adrese (ugovor razlikuje samo adrese).
- Evidencija dolazaka u teretanu (blockchain bilježi samo izdane bodove).
- Fizičko uručenje kave, čokoladice i članarine.
- Slike i opisi nagrada.

## Kriteriji prihvaćanja

**K1. Izdavanje bodova**
- Zadano: član nema bodova izdanih danas i izdaje administrator.
- Kada: administrator izda članu bodove za dolazak.
- Tada: stanje člana je 10 JCN, ukupna količina je veća za 10 i emitiran je događaj s izdavateljem, članom i danom.

**K2. Dnevni limit (jednom dnevno po članu)**
- Zadano: član je danas već dobio 10 bodova.
- Kada: vlasnik ili administrator pokuša ponovno izdati bodove istom članu istog dana.
- Tada: transakcija pada s porukom "Dnevni limit od 10 bodova je dosegnut", a stanje člana ostaje 10.

**K3. Izdavanje bez ovlasti**
- Zadano: pozivatelj nije vlasnik ni administrator.
- Kada: pozivatelj pokuša izdati bodove.
- Tada: transakcija pada s porukom "Samo vlasnik ili administrator smiju izdavati bodove".

**K4. Prijenos bodova**
- Zadano: član ima 10 bodova.
- Kada: bilo tko (član, administrator ili vlasnik) pozove transfer, transferFrom ili approve.
- Tada: transakcija pada s porukom "Bodove nije dozvoljeno prenositi na druge clanove", a stanja svih adresa, ukupna količina i dopuštenja ostaju nepromijenjeni.

**K5. Izravno spaljivanje**
- Zadano: član ima bodova.
- Kada: bilo tko pokuša izravno potrošiti ili spaliti bodove bez zamjene za nagradu.
- Tada: transakcija pada s porukom "Bodove nije moguce izravno potrositi".

**K6. Samoizdavanje je zabranjeno**
- Zadano: pozivatelj je administrator (ili vlasnik).
- Kada: pozivatelj pokuša izdati 10 bodova na vlastitu adresu.
- Tada: transakcija pada s porukom "Bodove nije dozvoljeno izdavati samome sebi", a stanje i ukupna količina ostaju nepromijenjeni.

**K7. Izdavanje na nevaljanu adresu**
- Zadano: pozivatelj je administrator.
- Kada: pokuša izdati bodove na nultu adresu ili na adresu samog ugovora.
- Tada: transakcija pada s porukom "Bodove nije moguce izdati na ovu adresu", a ukupna količina ostaje nepromijenjena.

**K8. Uspješna zamjena**
- Zadano: član ima 30 bodova, nagrada je aktivna, košta 20 bodova i ima zalihu 5.
- Kada: član zamijeni bodove za tu nagradu.
- Tada: stanje člana je 10 JCN, ukupna količina je manja za 20, zaliha je 4 i postoji kupnja s jedinstvenim kodom, statusom kupljena i rokom od 30 dana.

**K9. Premalo bodova**
- Zadano: član ima 10 bodova, a nagrada košta 20.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nedovoljno bodova za ovu nagradu".

**K10. Nema zalihe**
- Zadano: nagrada ima zalihu 0, član ima dovoljno bodova.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nagrade nema na zalihi".

**K11. Nagrada nije dostupna**
- Zadano: nagrada je deaktivirana.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nagrada nije dostupna".

**K12. Članarina jednom godišnje po adresi**
- Zadano: adresa je u tekućoj kalendarskoj godini već kupila besplatnu članarinu (neovisno o tome je li kupnja preuzeta, istekla ili čeka preuzimanje).
- Kada: ta adresa pokuša ponovno kupiti besplatnu članarinu u istoj kalendarskoj godini.
- Tada: transakcija pada s porukom "Besplatna clanarina vec je iskoristena ove godine".
- Zadano: adresa je kupila članarinu 31. prosinca.
- Kada: ista adresa kupi članarinu 1. siječnja iduće godine.
- Tada: kupnja uspijeva.

**K13. Više nagrada u jednom danu**
- Zadano: član ima dovoljno bodova za članarinu, kavu i proteinsku čokoladicu, sve su na zalihi i aktivne.
- Kada: član isti dan zamijeni bodove za sve tri nagrade.
- Tada: sve tri zamjene uspiju i bodovi se spale u zbroju njihovih cijena.

**K14. Uspješno preuzimanje**
- Zadano: kupnja ima status kupljena i rok od 30 dana nije istekao.
- Kada: administrator unese kod kupnje i adresu člana koji je izvršio kupnju.
- Tada: kupnja ima status preuzeta i emitiran je događaj s kodom, članom i administratorom.

**K15. Istekao ili već preuzet kod**
- Zadano: kupnja je istekla ili je već preuzeta.
- Kada: administrator unese kod kupnje i adresu člana kupnje.
- Tada: transakcija pada s porukom "Kod je istekao ili je vec preuzet".
- Zadano: kupnja je stara 31 dan, a F14 nije pozvan pa je status još kupljena.
- Kada: administrator unese ispravan kod i adresu člana.
- Tada: transakcija pada s porukom "Kod je istekao ili je vec preuzet", a status ostaje kupljena.

**K16. Preuzimanje bez ovlasti**
- Zadano: pozivatelj nije administrator.
- Kada: pozivatelj pokuša označiti preuzimanje.
- Tada: transakcija pada s porukom "Samo administrator smije oznaciti preuzimanje".

**K17. Preuzimanje s pogrešnom adresom člana**
- Zadano: kupnju s kodom X izvršio je član A, a status kupnje je kupljena i rok nije istekao.
- Kada: administrator unese kod X i adresu člana B (B ≠ A).
- Tada: transakcija pada s porukom "Kod ne pripada navedenom clanu", a kupnja ostaje u statusu kupljena.

**K18. Istek nepreuzete kupnje**
- Zadano: kupnja nije preuzeta, prošlo je 30 dana, a bodovi su bili spaljeni.
- Kada: vlasnik ili administrator pozove F14 za tu kupnju.
- Tada: status kupnje je istekla, zaliha nagrade veća je za 1, bodovi člana nisu vraćeni, a za članarinu adresa ne smije ponovno kupiti u istoj kalendarskoj godini.

**K19. Neispravan ili neovlašten poziv F14**
- Zadano: kupnja ima status preuzeta, zaliha nagrade je Z.
- Kada: vlasnik ili administrator pozove F14 za tu kupnju.
- Tada: transakcija pada s porukom "Kupnja nije istekla ili je vec obradena", a zaliha ostaje Z.
- Zadano: kupnja je već zapisana kao istekla.
- Kada: F14 se pozove ponovno.
- Tada: transakcija pada s istom porukom, a zaliha se ne mijenja.
- Zadano: nepreuzeta kupnja stara 29 dana.
- Kada: F14 se pozove.
- Tada: transakcija pada s istom porukom.
- Zadano: pozivatelj nije vlasnik ni administrator.
- Kada: pozove F14.
- Tada: transakcija pada s porukom "Samo vlasnik ili administrator smiju zabiljeziti istek".

**K20. Nova cijena samo za buduće kupnje**
- Zadano: član ima kupnju plaćenu po staroj cijeni.
- Kada: vlasnik promijeni cijenu nagrade.
- Tada: postojeća kupnja ostaje nepromijenjena, a nova cijena vrijedi samo za kupnje nakon promjene.

**K21. Deaktivirana nagrada i postojeće kupnje**
- Zadano: član ima kupnju sa statusom kupljena, a vlasnik je nakon toga deaktivirao nagradu.
- Kada: administrator unese ispravan kod i adresu člana prije isteka roka.
- Tada: preuzimanje uspijeva.
- Zadano: ista situacija, ali kupnja je istekla.
- Kada: vlasnik ili administrator pozove F14.
- Tada: zaliha deaktivirane nagrade veća je za 1.

**K22. Izmjena bez ovlasti**
- Zadano: pozivatelj nije vlasnik.
- Kada: pozivatelj pokuša dodati ili izmijeniti nagradu, ili dodati ili ukloniti administratora.
- Tada: transakcija pada s porukom "Samo vlasnik smije obaviti ovu radnju".
- Zadano: pozivatelj je administrator.
- Kada: pokuša ukloniti vlasnika ili drugog administratora.
- Tada: transakcija pada s istom porukom.

**K23. Blokada tijekom prijenosa**
- Zadano: prijenos vlasništva je u tijeku.
- Kada: vlasnik pokuša dodati ili ukloniti administratora.
- Tada: transakcija pada s porukom "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku".
- Kada: administrator (nije vlasnik) pokuša isto.
- Tada: transakcija pada s porukom "Samo vlasnik smije obaviti ovu radnju" (ovlast se provjerava prije blokade).
- Kada: vlasnik doda ili izmijeni nagradu (F6, F7).
- Tada: radnja uspijeva.

**K24. Valjanost administratora (F4, F5)**
- Zadano: prijenos nije u tijeku.
- Kada: vlasnik pozove F4 s nultom adresom ili adresom ugovora.
- Tada: transakcija pada s porukom "Adresa nije valjana za ovu radnju".
- Kada: vlasnik pozove F4 s adresom vlasnika.
- Tada: transakcija pada s porukom "Vlasnik ne moze biti administrator".
- Kada: vlasnik pozove F4 s adresom koja je već administrator.
- Tada: transakcija pada s porukom "Adresa je vec administrator".
- Kada: vlasnik pozove F5 s adresom koja nije administrator.
- Tada: transakcija pada s porukom "Adresa nije administrator".

**K25. Nevaljani ulazi (F6, F7, F8, F12, F13, F14)**
- Kada: vlasnik pozove F6 s praznim nazivom.
- Tada: pada s porukom "Naziv nagrade ne smije biti prazan".
- Kada: vlasnik pozove F6 s cijenom 0.
- Tada: pada s porukom "Cijena mora biti veca od nule".
- Kada: vlasnik pozove F7 s novom cijenom 0.
- Tada: poziv ne pada, a cijena nagrade ostaje nepromijenjena (0 znači "bez promjene cijene").
- Kada: vlasnik pozove F6 s početnom zalihom 0.
- Tada: pada s porukom "Pocetna zaliha mora biti veca od nule".
- Kada: vlasnik pozove F7 ili član pozove F12 s identifikatorom nagrade koji ne postoji.
- Tada: pada s porukom "Nagrada ne postoji".
- Kada: administrator pozove F13, ili vlasnik ili administrator pozove F14, s kodom koji ne postoji.
- Tada: pada s porukom "Kod ne postoji".
- Kada: administrator pozove F8 s nultom adresom ili adresom ugovora kao novim vlasnikom.
- Tada: pada s porukom "Adresa nije valjana za ovu radnju".

**K26. Uspješan prijenos vlasništva (većina)**
- Zadano: postoje 3 administratora (A1, A2, A3), A1 je pokrenuo prijenos na adresu N, A2 i A3 dali su suglasnost pozivom F9, A1 nije dao suglasnost, prošlo je najmanje 24 sata i manje od 7 dana.
- Kada: N prihvati prijenos.
- Tada: N je vlasnik, prijenos više nije u tijeku, suglasnosti su obrisane i emitiran je događaj.
- Zadano: ista situacija, ali je N bio u skupu administratora.
- Kada: N prihvati prijenos.
- Tada: N više nije administrator i sljedeći prijenos ne traži njegovu suglasnost.

**K27. Prijenos vlasništva nije valjan**
- Zadano: postoji 5 administratora, a samo jedan (A2) dao je suglasnost; prošlo je više od 24 sata i manje od 7 dana.
- Kada: novi vlasnik pokuša prihvatiti prijenos.
- Tada: transakcija pada s porukom "Prijenos vlasnistva nije valjan ili je istekao".
- Zadano: prošlo je 7 dana ili više, a većina je dala suglasnost.
- Kada: novi vlasnik pokuša prihvatiti prijenos.
- Tada: transakcija pada s istom porukom.

**K28. Prerano prihvaćanje i prihvaćanje s krive adrese**
- Zadano: većina administratora dala je suglasnost, a od pokretanja prijenosa nije prošlo 24 sata.
- Kada: imenovani novi vlasnik pokuša prihvatiti prijenos.
- Tada: transakcija pada s porukom "Prijenos vlasnistva jos nije moguce prihvatiti".
- Zadano: prijenos je valjan i prošlo je više od 24 sata.
- Kada: adresa koja nije imenovani novi vlasnik pokuša prihvatiti prijenos.
- Tada: transakcija pada s porukom "Samo imenovani novi vlasnik smije prihvatiti prijenos".

**K29. Otkazivanje prijenosa**
- Zadano: prijenos je u tijeku, a novi vlasnik ga nije prihvatio.
- Kada: vlasnik otkaže prijenos.
- Tada: prijenos više nije u tijeku i vlasnik može ponovno dodavati i uklanjati administratore.

**K30. Razdoblje hlađenja nakon otkazivanja**
- Zadano: vlasnik je otkazao prijenos u trenutku T.
- Kada: administrator pokuša pokrenuti novi prijenos u trenutku manjem od T + 7 dana.
- Tada: transakcija pada s porukom "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja".
- Kada: administrator pokrene novi prijenos u trenutku T + 7 dana ili kasnije.
- Tada: prijenos je uspješno pokrenut.

**K31. Uklanjanje administratora odmah nakon otkazivanja**
- Zadano: administrator A je pokrenuo prijenos, a vlasnik ga je otkazao.
- Kada: vlasnik u idućoj transakciji pozove F5 za administratora A.
- Tada: A više nije administrator, a A ne može pokrenuti novi prijenos (pada s porukom "Samo administrator smije pokrenuti prijenos vlasnistva").

**K32. Istekao prijenos ne blokira upravljanje administratorima**
- Zadano: prijenos je pokrenut prije 7 dana ili više i nije prihvaćen ni otkazan.
- Kada: vlasnik pozove F4 ili F5.
- Tada: radnja uspijeva.

**K33. Novi prijenos nakon isteka starog**
- Zadano: prijenos je istekao, a većina administratora bila je dala suglasnost za njega.
- Kada: administrator pokrene novi prijenos.
- Tada: prijenos je pokrenut bez ijedne suglasnosti, a novi vlasnik ga ne može prihvatiti dok većina administratora ponovno ne da suglasnost.

**K34. Neovlašteni i neispravni pozivi F8, F9, F11**
- Kada: pozivatelj koji nije administrator pozove F8.
- Tada: pada s porukom "Samo administrator smije pokrenuti prijenos vlasnistva".
- Zadano: prijenos je u tijeku.
- Kada: administrator pozove F8.
- Tada: pada s porukom "Prijenos vlasnistva je vec u tijeku".
- Kada: pozivatelj koji nije administrator pozove F9.
- Tada: pada s porukom "Samo administrator smije dati suglasnost".
- Zadano: administrator je već dao suglasnost.
- Kada: isti administrator ponovno pozove F9.
- Tada: poziv ne pada, a broj suglasnosti se ne mijenja.
- Kada: pozivatelj koji nije vlasnik pozove F11.
- Tada: pada s porukom "Samo vlasnik smije obaviti ovu radnju".

**K35. Granice rokova i otkazivanje bez prijenosa**
- Zadano: većina administratora suglasna je s prijenosom pokrenutim u trenutku S.
- Kada: novi vlasnik prihvati u S + 24 sata − 1 s.
- Tada: pada s porukom "Prijenos vlasnistva jos nije moguce prihvatiti".
- Kada: novi vlasnik prihvati u S + 24 sata.
- Tada: prihvaćanje uspijeva.
- Kada: novi vlasnik prihvati u S + 7 dana − 1 s.
- Tada: prihvaćanje uspijeva.
- Kada: novi vlasnik prihvati u S + 7 dana.
- Tada: pada s porukom "Prijenos vlasnistva nije valjan ili je istekao".
- Zadano: kupnja je izvršena u trenutku P, status kupljena.
- Kada: administrator označi preuzimanje u P + 30 dana − 1 s.
- Tada: preuzimanje uspijeva.
- Kada: administrator označi preuzimanje u P + 30 dana.
- Tada: pada s porukom "Kod je istekao ili je vec preuzet", a F14 u tom trenutku uspijeva.
- Zadano: prijenos je istekao ili nikad nije pokrenut.
- Kada: vlasnik pozove F11.
- Tada: pada s porukom "Nema prijenosa u tijeku", a vrijeme zadnjeg otkazivanja ostaje nepromijenjeno (razdoblje hlađenja se ne pokreće).

**K36. Čitanje podataka (F15)**
- Zadano: ugovor je upravo objavljen s adrese V.
- Kada: bilo tko pozove name, symbol, decimals, totalSupply, owner, isAdmin(V) i rewardCount.
- Tada: name == "Jacina", symbol == "JCN", decimals == 0, totalSupply == 0, owner == V, isAdmin(V) == false, rewardCount == 0.
- Zadano: vlasnik je dodao nagradu "Kava" s cijenom 20, zalihom 5 i isMembership false, a addReward je vratio identifikator R; član ima 30 bodova i zamijenio ih je za tu nagradu, a kupnja je dobila kod C.
- Kada: bilo tko pozove rewardCount, getReward(R) i getPurchase(C).
- Tada: rewardCount == 1; getReward(R) vraća naziv "Kava", cijenu 20, zalihu 4, active true i isMembership false; getPurchase(C) vraća člana, rewardId R, pricePaid 20, expiresAt == purchasedAt + 30 dana i status Bought.

## Izvan opsega

- Prijenos bodova među članovima.
- Izravno spaljivanje bodova bez nagrade.
- Poništavanje (storno) kupnje.
- Povrat bodova za isteklu kupnju.
- Bodovi za bilo što osim dolaska u teretanu.
- Provjera dolaska člana na lancu (dolasci se evidentiraju izvan lanca; ugovor ne može provjeriti da je član stvarno došao).
- Ograničenje broja članova kojima jedan administrator smije izdati bodove u jednom danu (odbijeno u recenziji kao proizvoljno; nadzor ide preko događaja iz F1).
- Sprječavanje da jedna osoba koristi više adresa (ugovor razlikuje samo adrese).
- Dodatne funkcije tokena osim onih navedenih u ovoj specifikaciji. Iznimka su standardne funkcije ERC-20 (`name`, `symbol`, `decimals`, `totalSupply`, `balanceOf`, `allowance`) te čitači `owner()` i `isAdmin(address)`, opisani u odjeljku "Sučelje ugovora".
- Poseban događaj za zamjenu bodova za nagradu (F12). Za sada se kod kupnje vraća samo kao povratna vrijednost funkcije, koja se izvan lanca ne vidi u transakciji.
- Bilo koje funkcionalnosti koje nisu navedene u ovoj specifikaciji.

## Otvorena pitanja

1. **(O1)** Smije li vlasnik pokrenuti prijenos vlasništva (F8) i označavati preuzimanje (F13)? Odlučeno je samo za administratora; do odluke vrijedi "ne".
2. **(O2)** Računa li se administrator koji je pokrenuo prijenos automatski kao suglasan?
3. **(O3)** Postaje li stari vlasnik nakon prijenosa administrator ili gubi sve uloge?
4. **(O4)** ~~Što znači "dan" i "kalendarska godina" (vremenska zona, npr. Zagreb ili UTC)?~~ **Riješeno:** UTC. Dan je `block.timestamp / 1 days`, a kalendarska godina računa se po UTC-u.
5. **(O5)** Mora li član biti prethodno evidentiran prije izdavanja bodova ili se bodovi mogu izdati bilo kojoj adresi (osim nulte adrese, adrese ugovora i adrese pozivatelja, što je određeno u F1)?
6. **(O6)** Primjenjuje li se razdoblje hlađenja od 7 dana samo nakon otkazivanja (kako je sada određeno) ili i nakon isteka prijenosa?
7. **(O7)** Ako nema nijednog administratora, nitko ne može pokrenuti prijenos (F8) pa nema oporavka od gubitka ključa. Prihvaća li se taj rizik ili vlasnik smije pokrenuti prijenos kad nema administratora (vezano uz O1)?
8. **(O8)** Ukradeni ključ vlasnika: napadač s vlasničkim ključem može otkazati svaki prijenos, a razdoblje hlađenja od 7 dana tada djeluje u njegovu korist. Treba li hlađenje moći preskočiti suglasnošću većine administratora ili ostaje izvan opsega?
9. **(O9)** Može li se deaktivirana nagrada ponovno aktivirati?
10. **(O10)** Što radi F7 kada su sva tri ulaza "bez promjene" (cijena 0, količina 0, deaktivacija `false`): pada ili ne radi ništa? Do odluke nije određeno.
11. **(O11)** Treba li dodati događaj za zamjenu bodova za nagradu (npr. `RewardRedeemed(member, code, rewardId)`) kako bi član izvan lanca mogao saznati kod kupnje? Za sada ne.

## Izmjene u odnosu na prethodnu verziju

- Dodan odjeljak "Sučelje ugovora": imena i potpisi funkcija, tipovi, parametri događaja, nasljeđivanje `IERC20Metadata`, jedan ugovor za token i modul.
- F3: određen potpis `burn(uint256 amount)`.
- F7: ulaz je uvijek cijena, količina i oznaka deaktivacije, a 0 / 0 / `false` znači "bez promjene". Uklonjena je provjera "nova cijena je 0" i poruka "Cijena mora biti veca od nule" za F7.
- K25: cijena 0 pada samo za F6; za F7 ne pada i znači "bez promjene cijene".
- F12: vraća kod kupnje.
- O4 riješeno (UTC). Dodana otvorena pitanja O10 i O11.
- Izvan opsega: dopušteni standardni ERC-20 čitači, `owner()` i `isAdmin()`; izričito isključen događaj za F12.
- Dodan K36 (čitanje podataka, F15, uključujući naziv, oznaku i decimale tokena) i popunjena tablica sljedivosti.

## Sljedivost

Izvor: komentari `SPEC:` u `contracts/IGymPoints.sol`. Svaki kriterij K1–K36 pojavljuje se barem jednom, a svaka funkcija F1–F15 ima barem jedan kriterij.

| Funkcija | Kriteriji |
|---|---|
| F1 `issuePoints` | K1, K2, K3, K6, K7 |
| F2 `transfer`, `transferFrom`, `approve` | K4 |
| F3 `burn` | K5 |
| F4 `addAdmin` | K22, K23, K24 |
| F5 `removeAdmin` | K22, K23, K24, K31, K32 |
| F6 `addReward` | K22, K23, K25 |
| F7 `updateReward` | K20, K21, K22, K23, K25 |
| F8 `initiateOwnershipTransfer` | K25, K30, K31, K33, K34 |
| F9 `approveOwnershipTransfer` | K26, K33, K34 |
| F10 `acceptOwnershipTransfer` | K26, K27, K28, K35 |
| F11 `cancelOwnershipTransfer` | K29, K30, K31, K34, K35 |
| F12 `redeem` | K8, K9, K10, K11, K12, K13, K25 |
| F13 `markCollected` | K14, K15, K16, K17, K21, K25, K35 |
| F14 `recordExpiry` | K18, K19, K21, K25, K35 |
| F15 `owner`, `isAdmin`, `getReward`, `rewardCount`, `getPurchase` (te ERC-20 čitači) | K36 |
