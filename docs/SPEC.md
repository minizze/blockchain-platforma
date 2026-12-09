# Specifikacija: GymPoints

## Opis

GymPoints je aplikacija za teretanu "Samo Jako". Članovi dobivaju bodove za dolaske u teretanu i mogu ih zamijeniti za nagrade (kava, proteinska čokoladica, besplatna mjesečna članarina). Bodovi su token zajednice (ERC-20) s nazivom Jacina i oznakom JCN. Aplikacija ima dva dijela: token JCN i modul nagradne trgovine.

Ugovor poznaje samo adrese novčanika, ne osobe. Svako pravilo "po članu" na lancu znači "po adresi".

---

## Korisnici i uloge

- **Član**: adresa koju je vlasnik ili administrator evidentirao (F16). Dobiva bodove dolaskom, zamjenjuje ih za nagrade i preuzima nagrade na recepciji. I vlasnik i administratori smiju biti evidentirani kao članovi (i oni treniraju u teretani), ali nitko ne smije evidentirati sam sebe.
- **Administrator**: djelatnik recepcije kojeg određuje vlasnik ("zamjenik" vlasnika). Evidentira članove, izdaje bodove, označava preuzimanje nagrada, bilježi istek nepreuzetih kupnji, pokreće i odobrava prijenos vlasništva. Administratori čine skup adresa; vlasnik ne može biti u tom skupu.
- **Vlasnik**: jedan novčanik. Evidentira članove, izdaje bodove, dodaje i uklanja administratore, određuje nagrade, cijene i zalihe, označava preuzimanje nagrada, bilježi istek nepreuzetih kupnji, može pokrenuti i otkazati prijenos vlasništva, jednom postavlja adresu modula u tokenu.

---

## Odluke o tokenu

| Tema | Odluka |
|---|---|
| Naziv | Jacina |
| Oznaka | JCN |
| Decimale | 0 |
| Izdavanje | Vlasnik i administratori, isključivo za dolazak člana u teretanu (organizacijsko pravilo, ugovor ga ne provjerava). Član za dolazak dobiva točno 10 bodova, ni više ni manje. Za ništa drugo član ne dobiva bodove. Bodovi se izdaju samo evidentiranim članovima (F16). Nitko ne smije izdati bodove sam sebi. Bodovi se ne mogu izdati na nultu adresu ni na adresu samog ugovora. Svako izdavanje emitira događaj s adresom izdavatelja, adresom člana i danom. |
| Dnevni limit izdavanja | Najviše jedno izdavanje od 10 bodova po članu na dan. Nema ograničenja po izdavatelju. |
| Ukupna količina | Bez gornje granice. Rast ograničava samo dnevni limit po članu. Razlog: član smije skupiti više bodova nego što košta pojedina nagrada pa u jednom danu može zamijeniti više nagrada (npr. članarinu, kavu i čokoladicu). |
| Prenosivost | Token nije prenosiv. Funkcije transfer, transferFrom i approve uvijek padaju, za sve uloge. Stanja, ukupna količina i dopuštenja pritom ostaju nepromijenjeni. |
| Trošenje | Bodovi se troše isključivo pri zamjeni za nagradu. Izravno spaljivanje bez nagrade nije moguće nikome. Zamjenu pokreće sam član, nad vlastitim bodovima. Bodove spaljuje samo ugovor modula (F19), i to samo unutar zamjene (F12). |
| Modul | Modul nagradne trgovine je poseban ugovor. Vlasnik tokena postavlja adresu modula u tokenu samo jednom (F18); nakon toga se ne može promijeniti. Razlog: vlasnik ne može naknadno podmetnuti drugi modul koji bi spaljivao tuđe bodove bez nagrade. |
| Spaljivanje | Potrošeni bodovi spaljuju se trajno i nestaju iz ukupne količine. |
| Administratori | Samo vlasnik dodaje i uklanja administratore. Vlasnik ne može biti administrator. Administrator ne smije ukloniti vlasnika ni drugog administratora. |
| Evidencija članova | Vlasnik i administratori evidentiraju članove (F16). Evidencija se ne može poništiti. Bodovi se ne mogu izdati adresi koja nije evidentirana. |
| Gubitak ključa | Vlasništvo se može prenijeti na novi novčanik. Prijenos pokreće vlasnik ili administrator, potrebna je suglasnost većine administratora (više od polovice) i prihvaćanje novog vlasnika, najranije 24 sata nakon pokretanja. Ako nema nijednog administratora, suglasnost nije potrebna. |
| Izravna promjena vlasništva | OpenZeppelinove funkcije `transferOwnership` i `renounceOwnership` uvijek padaju (F17). Vlasništvo se mijenja samo kroz F8–F10. |

### Pravilo o vremenu

Svaki rok istječe kada je trenutak veći ili jednak početku + trajanje roka. Vrijedi za rok prijenosa (7 dana), rok preuzimanja kupnje (30 dana), odgodu prihvaćanja prijenosa (24 sata) i razdoblje hlađenja (7 dana). Točan trenutak isteka već pripada "poslije" roka.

### Pravila prijenosa vlasništva

- Prijenos je "u tijeku" od pokretanja do prihvaćanja, otkazivanja ili isteka (7 dana od pokretanja).
- Dok je prijenos u tijeku, dodavanje i uklanjanje administratora (F4, F5) je blokirano. Izmjena nagrada (F6, F7) nije blokirana.
- Većina znači da je broj suglasnosti pomnožen s 2 veći od broja administratora. Skup administratora ne mijenja se tijekom prijenosa, pa je broj administratora isti od pokretanja do prihvaćanja. Ako je broj administratora 0, većina nije potrebna.
- Administrator koji pokrene prijenos automatski je suglasan (njegova suglasnost bilježi se pri pokretanju). Kad prijenos pokrene vlasnik, to se ne računa kao suglasnost jer vlasnik nije administrator.
- Novi vlasnik ne smije biti trenutni vlasnik ni adresa koja pokreće prijenos (administrator ne smije predložiti sam sebe).
- Novi vlasnik smije prihvatiti prijenos tek kada je prošlo 24 sata od pokretanja, a najkasnije do isteka roka od 7 dana.
- Stari vlasnik smije otkazati prijenos prije nego ga novi vlasnik prihvati.
- Istekao prijenos više nije "u tijeku": blokada dodavanja i uklanjanja administratora prestaje u trenutku isteka, a može se pokrenuti novi prijenos. Novi prijenos počinje bez ikakvih suglasnosti iz prethodnog prijenosa.
- Nakon otkazivanja prijenosa novi prijenos ne može se pokrenuti 7 dana (razdoblje hlađenja). Razlog: sprječava da administrator serijskim pokretanjem prijenosa trajno blokira vlasnika. Odmah nakon otkazivanja vlasnik smije dodavati i uklanjati administratore.
- Nakon uspješnog prihvaćanja prijenos više nije u tijeku, suglasnosti se brišu, a ako je novi vlasnik bio u skupu administratora, uklanja se iz njega. Stari vlasnik postaje administrator.

---

## Odluke o modulu

| Tema | Odluka |
|---|---|
| Tko određuje nagrade i cijene | Samo vlasnik |
| Tko označava preuzimanje | Vlasnik ili administrator (vlasnik ponekad i sam radi na recepciji) |
| Izmjena nagrada | Vlasnik smije povećati i smanjiti cijenu, povećati zalihu (zadaje se količina koja se dodaje) te deaktivirati i ponovno aktivirati nagradu |
| Status nagrade | Aktivna ili deaktivirana. Status "uklonjena" ne postoji. Deaktiviranu nagradu vlasnik smije ponovno aktivirati (npr. kad nabavi novu zalihu). Aktivacija je uvijek izričita odluka vlasnika; dodavanje zalihe ne aktivira nagradu samo od sebe. |
| Deaktivirana nagrada | Ne može se kupiti. Postojeće kupnje te nagrade ostaju preuzimljive do isteka roka. Istek takve kupnje vraća zalihu nagradi neovisno o njenom statusu. |
| Primjena nove cijene | Samo na buduće kupnje |
| Zaliha | Svaka nagrada ima ograničenu količinu. Zaliha se smije samo povećati. |
| Besplatna mjesečna članarina | Adresa je smije zamijeniti najviše jednom u tekućoj kalendarskoj godini (ograničenje po adresi). Kupnja 31. prosinca ne sprječava kupnju 1. siječnja; to je izričito dopušteno. |
| Potrošeni bodovi | Trajno se spaljuju |
| Preuzimanje | Svaka kupnja dobiva jedinstveni kod (redni broj kupnje, od 1). Kod se emitira u događaju `RewardRedeemed`, pa ga član vidi u sučelju. Član ga pokazuje na recepciji, a preuzimanje označava administrator tako da unese kod kupnje i adresu člana. Preuzimanje uspijeva samo ako adresa člana odgovara članu koji je izvršio kupnju. Označavanje emitira događaj s kodom, adresom člana i adresom administratora koji je označio preuzimanje. |
| Rok preuzimanja | 30 dana od kupnje. Nakon isteka roka preuzimanje više nije moguće, bez obzira je li istek već zapisan (F14). |
| Poništavanje | Kupnja se ne može poništiti |
| Istek nepreuzete kupnje | Bilježi ga vlasnik ili administrator (F14). Bodovi se ne vraćaju članu. Nagrada se vraća u zalihu. Za članarinu istekla kupnja i dalje se računa kao kupljena za tu kalendarsku godinu. |

---

## Funkcije

### F1. Izdavanje bodova
- **Tko:** vlasnik ili administrator.
- **Ulaz:** adresa člana. Broj bodova nije ulaz, uvijek je točno 10.
- **Radi:** povećava stanje člana za 10 i ukupnu količinu za 10 te emitira događaj s izdavateljem, članom i danom. Član smije dobiti bodove najviše jednom dnevno.
- **Redoslijed provjera:** ovlast pozivatelja, adresa primatelja, samoizdavanje, evidencija člana, dnevni limit.
- **Pada:**
  - pozivatelj nije vlasnik ni administrator: `"Samo vlasnik ili administrator smiju izdavati bodove"`
  - adresa primatelja je nulta adresa ili adresa ugovora: `"Bodove nije moguce izdati na ovu adresu"`
  - adresa primatelja jednaka je adresi pozivatelja: `"Bodove nije dozvoljeno izdavati samome sebi"`
  - adresa primatelja nije evidentirana kao član: `"Clan nije evidentiran"`
  - član je danas već dobio bodove: `"Dnevni limit od 10 bodova je dosegnut"`

### F2. Prijenos bodova (transfer, transferFrom, approve)
- **Tko:** nitko.
- **Radi:** ništa, uvijek pada.
- **Pada:** uvijek, s porukom `"Bodove nije dozvoljeno prenositi na druge clanove"`.

### F3. Izravno spaljivanje bodova
- **Tko:** nitko izvana.
- **Ulaz:** količina bodova; potpis je `burn(uint256 amount)`.
- **Radi:** ništa, uvijek pada, za bilo koju vrijednost ulaza. Bodovi se spaljuju samo unutar zamjene za nagradu (F12).
- **Pada:** uvijek, s porukom `"Bodove nije moguce izravno potrositi"`.

### F4. Dodavanje administratora
- **Tko:** samo vlasnik.
- **Ulaz:** adresa novog administratora.
- **Radi:** adresa postaje administrator i emitira se događaj `AdminAdded`.
- **Redoslijed provjera:** ovlast, blokada prijenosa, valjanost adrese, vlasnik, već administrator.
- **Pada:**
  - pozivatelj nije vlasnik: `"Samo vlasnik smije obaviti ovu radnju"`
  - prijenos vlasništva je u tijeku: `"ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku"`
  - adresa je nulta ili adresa ugovora: `"Adresa nije valjana za ovu radnju"`
  - adresa je adresa vlasnika: `"Vlasnik ne moze biti administrator"`
  - adresa je već administrator: `"Adresa je vec administrator"`

### F5. Uklanjanje administratora
- **Tko:** samo vlasnik.
- **Ulaz:** adresa administratora.
- **Radi:** adresa prestaje biti administrator i emitira se događaj `AdminRemoved`.
- **Redoslijed provjera:** ovlast, blokada prijenosa, je li adresa administrator.
- **Pada:** iste poruke za ovlast i blokadu kao F4. Ako adresa nije administrator: `"Adresa nije administrator"`. Administrator koji pokuša ukloniti vlasnika ili drugog administratora pada na prvoj provjeri (ovlast).

### F6. Dodavanje nagrade
- **Tko:** samo vlasnik.
- **Ulaz:** naziv nagrade, cijena u bodovima, početna zaliha, oznaka je li to besplatna članarina (ograničenje jednom godišnje po adresi).
- **Radi:** stvara aktivnu nagradu, emitira događaj `RewardAdded` i vraća identifikator nagrade (redni broj od 0).
- **Redoslijed provjera:** ovlast, naziv, cijena, zaliha.
- **Pada:**
  - pozivatelj nije vlasnik: `"Samo vlasnik smije obaviti ovu radnju"`
  - naziv je prazan: `"Naziv nagrade ne smije biti prazan"`
  - cijena je 0: `"Cijena mora biti veca od nule"`
  - početna zaliha je 0: `"Pocetna zaliha mora biti veca od nule"`

### F7. Izmjena nagrade
- **Tko:** samo vlasnik.
- **Ulaz:** nagrada, nova cijena, količina koja se dodaje zalihi i promjena statusa (0 = bez promjene, 1 = aktiviraj, 2 = deaktiviraj). Sva tri ulaza uvijek se šalju; vrijednost 0 za cijenu, 0 za količinu i 0 za status znače "bez promjene".
- **Radi:** ako je nova cijena veća od 0, postavlja se kao cijena nagrade i vrijedi samo za buduće kupnje (cijena 0 znači da se cijena ne mijenja). Ako je količina veća od 0, dodaje se zalihi (zaliha se smije samo povećati). Status 1 aktivira nagradu, status 2 je deaktivira; aktiviranje već aktivne (ili deaktiviranje već deaktivirane) nagrade ne pada i ne mijenja status. Deaktivirana nagrada ne može se kupiti, a postojeće kupnje ostaju preuzimljive. Emitira događaj `RewardUpdated` s novim vrijednostima (cijena, zaliha, aktivna).
- **Redoslijed provjera:** ovlast, postojanje nagrade, valjanost promjene statusa, postoji li promjena.
- **Pada:**
  - pozivatelj nije vlasnik: `"Samo vlasnik smije obaviti ovu radnju"`
  - nagrada ne postoji: `"Nagrada ne postoji"`
  - promjena statusa je veća od 2: `"Nevaljana promjena statusa"`
  - sva tri ulaza su "bez promjene" (0, 0, 0): `"Nema promjene za nagradu"`

### F8. Pokretanje prijenosa vlasništva
- **Tko:** vlasnik ili administrator.
- **Ulaz:** adresa novog vlasnika.
- **Radi:** otvara prijenos s rokom od 7 dana i najranijim prihvaćanjem nakon 24 sata, bez suglasnosti iz prethodnih prijenosa, te emitira događaj `OwnershipTransferInitiated`. Ako je pozivatelj administrator, odmah se bilježi njegova suglasnost (broj suglasnosti je 1) i emitira se `OwnershipTransferApproved`. Ako je pozivatelj vlasnik, broj suglasnosti je 0. Dok traje, F4 i F5 su blokirani. Može se pokrenuti i nakon isteka prethodnog prijenosa.
- **Redoslijed provjera:** ovlast, valjanost adrese, novi vlasnik je trenutni vlasnik, novi vlasnik je pozivatelj, prijenos u tijeku, razdoblje hlađenja.
- **Pada:**
  - pozivatelj nije vlasnik ni administrator: `"Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva"`
  - adresa novog vlasnika je nulta ili adresa ugovora: `"Adresa nije valjana za ovu radnju"`
  - adresa novog vlasnika jednaka je adresi trenutnog vlasnika: `"Novi vlasnik ne moze biti trenutni vlasnik"`
  - adresa novog vlasnika jednaka je adresi pozivatelja (administrator predlaže sam sebe): `"Novi vlasnik ne moze biti pozivatelj"`
  - prijenos je već u tijeku: `"Prijenos vlasnistva je vec u tijeku"`
  - od otkazivanja prethodnog prijenosa nije prošlo 7 dana: `"Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja"`

### F9. Suglasnost administratora za prijenos
- **Tko:** svaki administrator.
- **Radi:** bilježi suglasnost tog administratora za tekući prijenos i emitira događaj. Ponovljena suglasnost istog administratora ne mijenja broj suglasnosti (ne pada).
- **Redoslijed provjera:** ovlast, prijenos u tijeku.
- **Pada:**
  - pozivatelj nije administrator: `"Samo administrator smije dati suglasnost"`
  - nema prijenosa u tijeku: `"Nema prijenosa u tijeku"`

### F10. Prihvaćanje prijenosa vlasništva
- **Tko:** imenovani novi vlasnik.
- **Radi:** ako je prijenos u tijeku, prošlo je najmanje 24 sata od pokretanja, rok od 7 dana nije istekao i većina administratora je suglasna (ili nema nijednog administratora), novi vlasnik postaje vlasnik, prijenos završava, suglasnosti se brišu, novi vlasnik uklanja se iz skupa administratora ako je u njemu bio (događaj `AdminRemoved`), a stari vlasnik postaje administrator (događaj `AdminAdded`). Emitira događaj `OwnershipTransferAccepted` (i OpenZeppelinov `OwnershipTransferred`).
- **Redoslijed provjera:** prijenos u tijeku, pozivatelj, odgoda od 24 sata, većina.
- **Pada:**
  - prijenos nije u tijeku, istekao je ili je otkazan: `"Prijenos vlasnistva nije valjan ili je istekao"`
  - pozivatelj nije imenovani novi vlasnik: `"Samo imenovani novi vlasnik smije prihvatiti prijenos"`
  - prošlo je manje od 24 sata od pokretanja: `"Prijenos vlasnistva jos nije moguce prihvatiti"`
  - većina administratora nije suglasna: `"Prijenos vlasnistva nije valjan ili je istekao"`

### F11. Otkazivanje prijenosa vlasništva
- **Tko:** vlasnik, prije prihvaćanja.
- **Radi:** prijenos se poništava, F4 i F5 ponovno rade, bilježi se vrijeme otkazivanja od kojeg teče razdoblje hlađenja od 7 dana (F8) i emitira se događaj `OwnershipTransferCancelled`.
- **Redoslijed provjera:** ovlast, prijenos u tijeku.
- **Pada:**
  - pozivatelj nije vlasnik: `"Samo vlasnik smije obaviti ovu radnju"`
  - nema prijenosa u tijeku (nikad pokrenut, istekao, već otkazan ili prihvaćen): `"Nema prijenosa u tijeku"`. Vrijeme zadnjeg otkazivanja pritom se ne mijenja.

### F12. Zamjena bodova za nagradu
- **Tko:** član, nad vlastitim bodovima.
- **Ulaz:** nagrada.
- **Radi:** provjerava uvjete, smanjuje zalihu za 1, stvara kupnju s jedinstvenim kodom (redni broj od 1) i rokom od 30 dana, a cijenu nagrade trajno spaljuje iz stanja člana pozivom tokena (F19). Za besplatnu članarinu bilježi kupnju za tekuću kalendarsku godinu (UTC). Emitira događaj `RewardRedeemed` s članom, kodom i nagradom te vraća kod kupnje.
- **Redoslijed provjera:** postojanje nagrade, dostupnost, zaliha, godišnje ograničenje članarine, dovoljno bodova.
- **Pada:**
  - nagrada ne postoji: `"Nagrada ne postoji"`
  - nagrada deaktivirana: `"Nagrada nije dostupna"`
  - zaliha je 0: `"Nagrade nema na zalihi"`
  - druga članarina u istoj kalendarskoj godini: `"Besplatna clanarina vec je iskoristena ove godine"`
  - premalo bodova: `"Nedovoljno bodova za ovu nagradu"`

### F13. Označavanje preuzimanja nagrade
- **Tko:** vlasnik ili administrator.
- **Ulaz:** kod kupnje i adresa člana.
- **Radi:** ako adresa člana odgovara članu kupnje, kupnja se označava kao preuzeta i emitira se događaj s kodom, članom i adresom koja je označila preuzimanje.
- **Redoslijed provjera:** ovlast, postojanje koda, status i rok, pripadnost članu.
- **Pada:**
  - pozivatelj nije vlasnik ni administrator: `"Samo vlasnik ili administrator smiju oznaciti preuzimanje"`
  - kod ne postoji: `"Kod ne postoji"`
  - kupnja je preuzeta, istekla ili je prošlo 30 dana od kupnje (i kad istek još nije zapisan): `"Kod je istekao ili je vec preuzet"`
  - adresa člana ne odgovara članu kupnje: `"Kod ne pripada navedenom clanu"`

### F14. Zapis isteka nepreuzete kupnje
- **Tko:** vlasnik ili administrator.
- **Ulaz:** kod kupnje.
- **Radi:** kupnja dobiva status istekla, nagrada se vraća u zalihu (neovisno o statusu nagrade), a bodovi se ne vraćaju. Za članarinu kupnja i dalje vrijedi za tu godinu. Emitira događaj `PurchaseExpired` s kodom, članom i adresom koja je zabilježila istek.
- **Redoslijed provjera:** ovlast, postojanje koda, status i rok.
- **Pada:**
  - pozivatelj nije vlasnik ni administrator: `"Samo vlasnik ili administrator smiju zabiljeziti istek"`
  - kod ne postoji: `"Kod ne postoji"`
  - kupnja je preuzeta, već zapisana kao istekla ili rok od 30 dana još nije prošao: `"Kupnja nije istekla ili je vec obradena"`

### F15. Čitanje podataka
- **Tko:** svi.
- **Radi:** stanje člana, ukupna količina, popis nagrada, status kupnje, je li adresa evidentirani član, adresa modula (u tokenu) i adresa tokena (u modulu).
- **Pada:** čitanje nagrade koja ne postoji: `"Nagrada ne postoji"`; čitanje kupnje čiji kod ne postoji: `"Kod ne postoji"`.

### F16. Evidencija člana
- **Tko:** vlasnik ili administrator.
- **Ulaz:** adresa člana. Smije biti i adresa vlasnika ili drugog administratora, ali ne adresa samog pozivatelja (nitko se ne evidentira sam; vlasnika ili administratora evidentira netko drugi od njih).
- **Radi:** adresa postaje evidentirani član i emitira se događaj `MemberRegistered` s adresom člana i adresom pozivatelja. Evidencija se ne može poništiti.
- **Redoslijed provjera:** ovlast, valjanost adrese, samoevidencija, već evidentiran.
- **Pada:**
  - pozivatelj nije vlasnik ni administrator: `"Samo vlasnik ili administrator smiju evidentirati clanove"`
  - adresa je nulta ili adresa ugovora: `"Adresa nije valjana za ovu radnju"`
  - adresa je jednaka adresi pozivatelja: `"Nije dozvoljeno evidentirati samoga sebe"`
  - adresa je već evidentirana: `"Clan je vec evidentiran"`

### F17. Izravna promjena vlasništva (transferOwnership, renounceOwnership)
- **Tko:** nitko (ni vlasnik).
- **Radi:** ništa, uvijek pada. Ove funkcije dolaze iz OpenZeppelinovog `Ownable` i nadjačane su kako se ne bi zaobišao prijenos uz suglasnost (F8–F10).
- **Pada:** uvijek, s porukom `"Vlasnistvo se prenosi samo preko prijenosa vlasnistva"`. Vlasnik ostaje nepromijenjen.

### F18. Postavljanje modula
- **Tko:** samo vlasnik, samo jednom.
- **Ulaz:** adresa ugovora modula.
- **Radi:** sprema adresu modula u token i emitira događaj `ModuleSet`. Nakon toga adresa modula ne može se promijeniti.
- **Redoslijed provjera:** ovlast, valjanost adrese, modul već postavljen.
- **Pada:**
  - pozivatelj nije vlasnik: `"Samo vlasnik smije obaviti ovu radnju"`
  - adresa je nulta ili adresa samog tokena: `"Adresa nije valjana za ovu radnju"`
  - modul je već postavljen: `"Modul je vec postavljen"`

### F19. Spaljivanje bodova pri zamjeni
- **Tko:** samo postavljeni modul (poziva ga iz F12).
- **Ulaz:** adresa člana i količina bodova.
- **Radi:** trajno spaljuje količinu iz stanja člana; ukupna količina smanjuje se za istu količinu. Emitira standardni ERC-20 događaj `Transfer(clan, 0x0, kolicina)`.
- **Redoslijed provjera:** pozivatelj je modul, količina, stanje.
- **Pada:**
  - pozivatelj nije postavljeni modul (ili modul nije postavljen): `"Samo modul smije trositi bodove"`
  - količina je 0: `"Kolicina mora biti veca od nule"`
  - član ima manje bodova od količine: `"Nedovoljno bodova za ovu nagradu"`

---

## Matrica ovlasti

| Radnja | Član | Administrator | Vlasnik |
|---|---|---|---|
| Izdati bodove (F1) | Ne | Da, ali ne sebi | Da, ali ne sebi |
| Prenijeti bodove (F2) | Ne | Ne | Ne |
| Izravno spaliti bodove (F3) | Ne | Ne | Ne |
| Dodati ili ukloniti administratora (F4, F5) | Ne | Ne | Da |
| Dodati ili izmijeniti nagradu (F6, F7) | Ne | Ne | Da |
| Pokrenuti prijenos vlasništva (F8) | Ne | Da (automatski suglasan) | Da (ne računa se kao suglasnost) |
| Dati suglasnost za prijenos (F9) | Ne | Da | Ne |
| Prihvatiti prijenos (F10) | Samo imenovani novi vlasnik | Samo ako je imenovani novi vlasnik | Ne |
| Otkazati prijenos (F11) | Ne | Ne | Da |
| Zamijeniti bodove za nagradu (F12) | Da, samo svoje | Da, samo svoje | Da, samo svoje |
| Označiti preuzimanje (F13) | Ne | Da | Da |
| Zabilježiti istek kupnje (F14) | Ne | Da | Da |
| Čitati podatke (F15) | Da | Da | Da |
| Evidentirati člana (F16) | Ne | Da | Da |
| Izravno promijeniti vlasništvo (F17) | Ne | Ne | Ne |
| Postaviti modul (F18) | Ne | Ne | Da, samo jednom |
| Spaliti bodove pri zamjeni (F19) | Ne | Ne | Ne (samo ugovor modula) |

---

## Model podataka na lancu

- **Token**: naziv Jacina, oznaka JCN, decimale 0, stanja članova, ukupna količina.
- **Uloge**: adresa vlasnika, skup administratora, broj administratora.
- **Modul** (u tokenu): adresa ugovora modula (0 dok nije postavljen). **Token** (u modulu): adresa tokena, zadana u konstruktoru.
- **Evidencija članova**: po adresi, je li adresa evidentirani član.
- **Dnevno izdavanje**: po članu i danu, je li član tog dana već dobio bodove.
- **Nagrada**: identifikator, naziv, cijena, zaliha, status (aktivna ili deaktivirana), oznaka besplatne članarine.
- **Kupnja**: jedinstveni kod, član, nagrada, plaćena cijena, vrijeme kupnje, rok isteka (30 dana), status (kupljena, preuzeta, istekla).
- **Članarina po godini**: po adresi i kalendarskoj godini, je li besplatna članarina već kupljena.
- **Prijenos vlasništva** (najviše jedan aktivan): predloženi novi vlasnik, vrijeme pokretanja, najraniji trenutak prihvaćanja (pokretanje + 24 sata), rok isteka (pokretanje + 7 dana), suglasnosti administratora.
- **Zadnje otkazivanje prijenosa**: vrijeme zadnjeg otkazivanja, za razdoblje hlađenja od 7 dana.
- **Događaji**: izdavanje bodova (F1), dodavanje i uklanjanje administratora (F4, F5, F10), dodavanje i izmjena nagrade (F6, F7), pokretanje prijenosa (F8), suglasnost (F8, F9), prihvaćanje prijenosa (F10), otkazivanje prijenosa (F11), zamjena za nagradu (F12), označavanje preuzimanja (F13), zapis isteka (F14), evidencija člana (F16), postavljanje modula (F18), spaljivanje (F19, ERC-20 `Transfer`).

---

## Sučelje ugovora

Dva ugovora implementiraju dva sučelja iz `contracts/IGymPoints.sol`: `GymPoints` implementira `IGymPointsToken` (token, uloge, administracija, prijenos vlasništva), a `GymPointsModul` implementira `IGymPointsModul` (nagradna trgovina). Modul s tokenom komunicira samo kroz sučelje `IGymPointsToken`; adresa tokena predaje se konstruktoru modula. Modul provjerava ovlasti pozivom `owner()` i `isAdmin()` tokena, a bodove spaljuje pozivom `burnForReward` (F19), koji token dopušta samo adresi postavljenoj kroz `setModule` (F18).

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
| F7 | Modul | `updateReward(uint256 rewardId, uint256 newPrice, uint256 stockToAdd, uint8 statusChange)` |
| F8 | Token | `initiateOwnershipTransfer(address newOwner)` |
| F9 | Token | `approveOwnershipTransfer()` |
| F10 | Token | `acceptOwnershipTransfer()` |
| F11 | Token | `cancelOwnershipTransfer()` |
| F12 | Modul | `redeem(uint256 rewardId) returns (uint256 code)` |
| F13 | Modul | `markCollected(uint256 code, address member)` |
| F14 | Modul | `recordExpiry(uint256 code)` |
| F15 | Token | `owner()`, `isAdmin(address account)`, `isMember(address account)`, `module()`, te ERC-20: `balanceOf`, `totalSupply` |
| F15 | Modul | `getReward(uint256 rewardId)`, `rewardCount()`, `getPurchase(uint256 code)`, `token()` |
| F16 | Token | `registerMember(address member)` |
| F17 | Ugovor (iz `Ownable`, nije u sučelju) | `transferOwnership(address newOwner)`, `renounceOwnership()` |
| F18 | Token | `setModule(address moduleAddress)` |
| F19 | Token | `burnForReward(address member, uint256 amount)` |

### Tipovi

- Identifikator nagrade je `uint256`, kod kupnje je `uint256`.
- `Reward { string name; uint256 price; uint256 stock; bool active; bool isMembership; }`
- `Purchase { address member; uint256 rewardId; uint256 pricePaid; uint256 purchasedAt; uint256 expiresAt; PurchaseStatus status; }`
- `PurchaseStatus { Bought, Collected, Expired }` (kupljena, preuzeta, istekla)

### Događaji

Samo oni iz specifikacije, uz standardne ERC-20 događaje i OpenZeppelinov `OwnershipTransferred`:

| Događaj | Parametri |
|---|---|
| `PointsIssued` (F1) | `address indexed issuer`, `address indexed member`, `uint256 day` (UTC, `block.timestamp / 1 days`) |
| `AdminAdded` (F4, F10) | `address indexed admin` |
| `AdminRemoved` (F5, F10) | `address indexed admin` |
| `OwnershipTransferInitiated` (F8) | `address indexed newOwner`, `address indexed initiator`, `uint256 initiatedAt` |
| `OwnershipTransferApproved` (F8, F9) | `address indexed admin` |
| `OwnershipTransferAccepted` (F10) | `address indexed previousOwner`, `address indexed newOwner` |
| `OwnershipTransferCancelled` (F11) | `address indexed newOwner`, `uint256 cancelledAt` |
| `PurchaseCollected` (F13) | `uint256 indexed code`, `address indexed member`, `address indexed admin` |
| `MemberRegistered` (F16) | `address indexed member`, `address indexed registeredBy` |
| `ModuleSet` (F18) | `address indexed moduleAddress` |
| `RewardAdded` (F6) | `uint256 indexed rewardId`, `string name`, `uint256 price`, `uint256 stock`, `bool isMembership` |
| `RewardUpdated` (F7) | `uint256 indexed rewardId`, `uint256 price`, `uint256 stock`, `bool active` (nove vrijednosti) |
| `RewardRedeemed` (F12) | `address indexed member`, `uint256 indexed code`, `uint256 indexed rewardId` |
| `PurchaseExpired` (F14) | `uint256 indexed code`, `address indexed member`, `address indexed recordedBy` |

`PurchaseCollected` i `PurchaseExpired` bilježe adresu vlasnika ili administratora koji je obavio radnju. Ponovljena suglasnost u F9 ne mijenja stanje pa ne emitira događaj.

---

## Što se NE sprema na blockchain

- Osobni podaci članova (ime, kontakt, podaci o članstvu).
- Identitet osobe iza adrese (ugovor razlikuje samo adrese).
- Evidencija dolazaka u teretanu (blockchain bilježi samo izdane bodove).
- Fizičko uručenje kave, čokoladice i članarine.
- Slike i opisi nagrada.

---

## Kriteriji prihvaćanja

### K1. Izdavanje bodova
- **Zadano:** član je evidentiran (F16), nema bodova izdanih danas i izdaje administrator.
- **Kada:** administrator izda članu bodove za dolazak.
- **Tada:** stanje člana je 10 JCN, ukupna količina je veća za 10 i emitiran je događaj s izdavateljem, članom i danom.

### K2. Dnevni limit (jednom dnevno po članu)
- **Zadano:** član je danas već dobio 10 bodova.
- **Kada:** vlasnik ili administrator pokuša ponovno izdati bodove istom članu istog dana.
- **Tada:** transakcija pada s porukom `"Dnevni limit od 10 bodova je dosegnut"`, a stanje člana ostaje 10.
- **Zadano:** član je dobio 10 bodova u dan D (UTC), stanje je 10.
- **Kada:** vlasnik ili administrator pokuša izdati bodove u D 23:59:59 UTC.
- **Tada:** transakcija pada s porukom `"Dnevni limit od 10 bodova je dosegnut"`, a stanje ostaje 10.
- **Kada:** vlasnik ili administrator izda bodove u D + 1 00:00:00 UTC.
- **Tada:** izdavanje uspijeva, a stanje je 20.

### K3. Izdavanje bez ovlasti
- **Zadano:** pozivatelj nije vlasnik ni administrator.
- **Kada:** pozivatelj pokuša izdati bodove.
- **Tada:** transakcija pada s porukom `"Samo vlasnik ili administrator smiju izdavati bodove"`.

### K4. Prijenos bodova
- **Zadano:** član ima 10 bodova.
- **Kada:** bilo tko (član, administrator ili vlasnik) pozove transfer, transferFrom ili approve.
- **Tada:** transakcija pada s porukom `"Bodove nije dozvoljeno prenositi na druge clanove"`, a stanja svih adresa, ukupna količina i dopuštenja ostaju nepromijenjeni.

### K5. Izravno spaljivanje
- **Zadano:** član ima bodova.
- **Kada:** bilo tko pokuša izravno potrošiti ili spaliti bodove bez zamjene za nagradu.
- **Tada:** transakcija pada s porukom `"Bodove nije moguce izravno potrositi"`.

### K6. Samoizdavanje je zabranjeno
- **Zadano:** pozivatelj je administrator (ili vlasnik).
- **Kada:** pozivatelj pokuša izdati 10 bodova na vlastitu adresu.
- **Tada:** transakcija pada s porukom `"Bodove nije dozvoljeno izdavati samome sebi"`, a stanje i ukupna količina ostaju nepromijenjeni.

### K7. Izdavanje na nevaljanu adresu
- **Zadano:** pozivatelj je administrator.
- **Kada:** pokuša izdati bodove na nultu adresu ili na adresu samog ugovora.
- **Tada:** transakcija pada s porukom `"Bodove nije moguce izdati na ovu adresu"`, a ukupna količina ostaje nepromijenjena.

### K8. Uspješna zamjena
- **Zadano:** član ima 30 bodova, nagrada je aktivna, košta 20 bodova i ima zalihu 5.
- **Kada:** član zamijeni bodove za tu nagradu.
- **Tada:** stanje člana je 10 JCN, ukupna količina je manja za 20, zaliha je 4 i postoji kupnja s jedinstvenim kodom, statusom kupljena i rokom od 30 dana.

### K9. Premalo bodova
- **Zadano:** član ima 10 bodova, a nagrada košta 20.
- **Kada:** član pokuša zamijeniti bodove za tu nagradu.
- **Tada:** transakcija pada s porukom `"Nedovoljno bodova za ovu nagradu"`.

### K10. Nema zalihe
- **Zadano:** nagrada ima zalihu 0, član ima dovoljno bodova.
- **Kada:** član pokuša zamijeniti bodove za tu nagradu.
- **Tada:** transakcija pada s porukom `"Nagrade nema na zalihi"`.

### K11. Nagrada nije dostupna
- **Zadano:** nagrada je deaktivirana.
- **Kada:** član pokuša zamijeniti bodove za tu nagradu.
- **Tada:** transakcija pada s porukom `"Nagrada nije dostupna"`.

### K12. Članarina jednom godišnje po adresi
- **Zadano:** adresa je u tekućoj kalendarskoj godini već kupila besplatnu članarinu (neovisno o tome je li kupnja preuzeta, istekla ili čeka preuzimanje).
- **Kada:** ta adresa pokuša ponovno kupiti besplatnu članarinu u istoj kalendarskoj godini.
- **Tada:** transakcija pada s porukom `"Besplatna clanarina vec je iskoristena ove godine"`.
- **Zadano:** adresa je kupila članarinu 31. prosinca.
- **Kada:** ista adresa kupi članarinu 1. siječnja iduće godine.
- **Tada:** kupnja uspijeva.

### K13. Više nagrada u jednom danu
- **Zadano:** član ima dovoljno bodova za članarinu, kavu i proteinsku čokoladicu, sve su na zalihi i aktivne.
- **Kada:** član isti dan zamijeni bodove za sve tri nagrade.
- **Tada:** sve tri zamjene uspiju i bodovi se spale u zbroju njihovih cijena.

### K14. Uspješno preuzimanje
- **Zadano:** kupnja ima status kupljena i rok od 30 dana nije istekao.
- **Kada:** administrator unese kod kupnje i adresu člana koji je izvršio kupnju.
- **Tada:** kupnja ima status preuzeta i emitiran je događaj s kodom, članom i administratorom.
- **Kada:** vlasnik (umjesto administratora) unese kod i adresu člana druge takve kupnje.
- **Tada:** kupnja ima status preuzeta i emitiran je događaj s kodom, članom i adresom vlasnika.

### K15. Istekao ili već preuzet kod
- **Zadano:** kupnja je istekla ili je već preuzeta.
- **Kada:** administrator unese kod kupnje i adresu člana kupnje.
- **Tada:** transakcija pada s porukom `"Kod je istekao ili je vec preuzet"`.
- **Zadano:** kupnja je stara 31 dan, a F14 nije pozvan pa je status još kupljena.
- **Kada:** administrator unese ispravan kod i adresu člana.
- **Tada:** transakcija pada s porukom `"Kod je istekao ili je vec preuzet"`, a status ostaje kupljena.

### K16. Preuzimanje bez ovlasti
- **Zadano:** pozivatelj nije vlasnik ni administrator, kupnja ima status kupljena.
- **Kada:** pozivatelj pokuša označiti preuzimanje.
- **Tada:** transakcija pada s porukom `"Samo vlasnik ili administrator smiju oznaciti preuzimanje"`, a status ostaje kupljena.

### K17. Preuzimanje s pogrešnom adresom člana
- **Zadano:** kupnju s kodom X izvršio je član A, a status kupnje je kupljena i rok nije istekao.
- **Kada:** administrator unese kod X i adresu člana B (B ≠ A).
- **Tada:** transakcija pada s porukom `"Kod ne pripada navedenom clanu"`, a kupnja ostaje u statusu kupljena.

### K18. Istek nepreuzete kupnje
- **Zadano:** kupnja nije preuzeta, prošlo je 30 dana, a bodovi su bili spaljeni.
- **Kada:** vlasnik ili administrator pozove F14 za tu kupnju.
- **Tada:** status kupnje je istekla, zaliha nagrade veća je za 1, bodovi člana nisu vraćeni, a za članarinu adresa ne smije ponovno kupiti u istoj kalendarskoj godini.

### K19. Neispravan ili neovlašten poziv F14
- **Zadano:** kupnja ima status preuzeta, zaliha nagrade je Z.
- **Kada:** vlasnik ili administrator pozove F14 za tu kupnju.
- **Tada:** transakcija pada s porukom `"Kupnja nije istekla ili je vec obradena"`, a zaliha ostaje Z.
- **Zadano:** kupnja je već zapisana kao istekla.
- **Kada:** F14 se pozove ponovno.
- **Tada:** transakcija pada s istom porukom, a zaliha se ne mijenja.
- **Zadano:** nepreuzeta kupnja stara 29 dana.
- **Kada:** F14 se pozove.
- **Tada:** transakcija pada s istom porukom.
- **Zadano:** pozivatelj nije vlasnik ni administrator.
- **Kada:** pozove F14.
- **Tada:** transakcija pada s porukom `"Samo vlasnik ili administrator smiju zabiljeziti istek"`.

### K20. Nova cijena samo za buduće kupnje
- **Zadano:** član ima kupnju plaćenu po staroj cijeni.
- **Kada:** vlasnik promijeni cijenu nagrade.
- **Tada:** postojeća kupnja ostaje nepromijenjena, a nova cijena vrijedi samo za kupnje nakon promjene.

### K21. Deaktivirana nagrada i postojeće kupnje
- **Zadano:** član ima kupnju sa statusom kupljena, a vlasnik je nakon toga deaktivirao nagradu.
- **Kada:** administrator unese ispravan kod i adresu člana prije isteka roka.
- **Tada:** preuzimanje uspijeva.
- **Zadano:** ista situacija, ali kupnja je istekla.
- **Kada:** vlasnik ili administrator pozove F14.
- **Tada:** zaliha deaktivirane nagrade veća je za 1.

### K22. Izmjena bez ovlasti
- **Zadano:** pozivatelj nije vlasnik.
- **Kada:** pozivatelj pokuša dodati ili izmijeniti nagradu, ili dodati ili ukloniti administratora.
- **Tada:** transakcija pada s porukom `"Samo vlasnik smije obaviti ovu radnju"`.
- **Zadano:** pozivatelj je administrator.
- **Kada:** pokuša ukloniti vlasnika ili drugog administratora.
- **Tada:** transakcija pada s istom porukom.

### K23. Blokada tijekom prijenosa
- **Zadano:** prijenos vlasništva je u tijeku.
- **Kada:** vlasnik pokuša dodati ili ukloniti administratora.
- **Tada:** transakcija pada s porukom `"ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku"`.
- **Kada:** administrator (nije vlasnik) pokuša isto.
- **Tada:** transakcija pada s porukom `"Samo vlasnik smije obaviti ovu radnju"` (ovlast se provjerava prije blokade).
- **Kada:** vlasnik doda ili izmijeni nagradu (F6, F7).
- **Tada:** radnja uspijeva.

### K24. Valjanost administratora (F4, F5)
- **Zadano:** prijenos nije u tijeku.
- **Kada:** vlasnik pozove F4 s nultom adresom ili adresom ugovora.
- **Tada:** transakcija pada s porukom `"Adresa nije valjana za ovu radnju"`.
- **Kada:** vlasnik pozove F4 s adresom vlasnika.
- **Tada:** transakcija pada s porukom `"Vlasnik ne moze biti administrator"`.
- **Kada:** vlasnik pozove F4 s adresom koja je već administrator.
- **Tada:** transakcija pada s porukom `"Adresa je vec administrator"`.
- **Kada:** vlasnik pozove F5 s adresom koja nije administrator.
- **Tada:** transakcija pada s porukom `"Adresa nije administrator"`.

### K25. Nevaljani ulazi (F6, F7, F8, F12, F13, F14)
- **Zadano:** pozivatelj je vlasnik.
- **Kada:** vlasnik pozove F6 s praznim nazivom.
- **Tada:** pada s porukom `"Naziv nagrade ne smije biti prazan"`.
- **Kada:** vlasnik pozove F6 s cijenom 0.
- **Tada:** pada s porukom `"Cijena mora biti veca od nule"`.
- **Kada:** vlasnik pozove F6 s početnom zalihom 0.
- **Tada:** pada s porukom `"Pocetna zaliha mora biti veca od nule"`.
- **Zadano:** nagrada R postoji, cijena P, zaliha Z.
- **Kada:** vlasnik pozove F7 s novom cijenom 0 i količinom 5 (status 0).
- **Tada:** poziv ne pada, cijena nagrade ostaje P (0 znači "bez promjene cijene"), a zaliha je Z + 5.
- **Zadano:** nagrada s tim identifikatorom ne postoji.
- **Kada:** vlasnik pozove F7 ili član pozove F12 s tim identifikatorom.
- **Tada:** pada s porukom `"Nagrada ne postoji"`.
- **Zadano:** kupnja s tim kodom ne postoji.
- **Kada:** administrator pozove F13, ili vlasnik ili administrator pozove F14, s tim kodom.
- **Tada:** pada s porukom `"Kod ne postoji"`.
- **Zadano:** pozivatelj je administrator, prijenos vlasništva nije u tijeku.
- **Kada:** administrator pozove F8 s nultom adresom ili adresom ugovora kao novim vlasnikom.
- **Tada:** pada s porukom `"Adresa nije valjana za ovu radnju"`.

### K26. Uspješan prijenos vlasništva (većina)
- **Zadano:** vlasnik je V, postoje 3 administratora (A1, A2, A3), A1 je pokrenuo prijenos na adresu N (time je automatski suglasan, broj suglasnosti je 1), A2 je dao suglasnost pozivom F9 (broj suglasnosti je 2), prošlo je najmanje 24 sata i manje od 7 dana.
- **Kada:** N prihvati prijenos.
- **Tada:** owner == N, prijenos više nije u tijeku (N odmah smije dodati administratora), isAdmin(V), isAdmin(A1), isAdmin(A2) i isAdmin(A3) su true (4 administratora) i emitiran je događaj `OwnershipTransferAccepted(V, N)`. Suglasnosti su obrisane: kad N pokrene novi prijenos, A2 ponovno daje suglasnost i emitira se `OwnershipTransferApproved(A2)`.
- **Zadano:** ista situacija, ali je N bio u skupu administratora (4 administratora: A1, A2, A3, N; suglasni A1, A2, A3).
- **Kada:** N prihvati prijenos.
- **Tada:** isAdmin(N) == false, emitiran je `AdminRemoved(N)`, isAdmin(V), isAdmin(A1), isAdmin(A2) i isAdmin(A3) su true (4 administratora), a sljedeći prijenos ne traži suglasnost od N: kad N pokrene novi prijenos, poziv F9 s adrese N pada s porukom `"Samo administrator smije dati suglasnost"`.

### K27. Prijenos vlasništva nije valjan
- **Zadano:** postoji 5 administratora, A1 je pokrenuo prijenos (automatski suglasan), a od ostalih je samo A2 dao suglasnost (broj suglasnosti je 2, a 2 × 2 = 4 nije veće od 5); prošlo je više od 24 sata i manje od 7 dana.
- **Kada:** novi vlasnik pokuša prihvatiti prijenos.
- **Tada:** transakcija pada s porukom `"Prijenos vlasnistva nije valjan ili je istekao"`.
- **Zadano:** prošlo je 7 dana ili više, a većina je dala suglasnost.
- **Kada:** novi vlasnik pokuša prihvatiti prijenos.
- **Tada:** transakcija pada s istom porukom.

### K28. Prerano prihvaćanje i prihvaćanje s krive adrese
- **Zadano:** većina administratora dala je suglasnost, a od pokretanja prijenosa nije prošlo 24 sata.
- **Kada:** imenovani novi vlasnik pokuša prihvatiti prijenos.
- **Tada:** transakcija pada s porukom `"Prijenos vlasnistva jos nije moguce prihvatiti"`.
- **Zadano:** prijenos je valjan i prošlo je više od 24 sata.
- **Kada:** adresa koja nije imenovani novi vlasnik pokuša prihvatiti prijenos.
- **Tada:** transakcija pada s porukom `"Samo imenovani novi vlasnik smije prihvatiti prijenos"`.

### K29. Otkazivanje prijenosa
- **Zadano:** prijenos je u tijeku, a novi vlasnik ga nije prihvatio.
- **Kada:** vlasnik otkaže prijenos.
- **Tada:** prijenos više nije u tijeku i vlasnik može ponovno dodavati i uklanjati administratore.

### K30. Razdoblje hlađenja nakon otkazivanja
- **Zadano:** vlasnik je otkazao prijenos u trenutku T.
- **Kada:** administrator pokuša pokrenuti novi prijenos u trenutku manjem od T + 7 dana.
- **Tada:** transakcija pada s porukom `"Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja"`.
- **Kada:** administrator pokrene novi prijenos u trenutku T + 7 dana ili kasnije.
- **Tada:** prijenos je uspješno pokrenut.

### K31. Uklanjanje administratora odmah nakon otkazivanja
- **Zadano:** administrator A je pokrenuo prijenos, a vlasnik ga je otkazao.
- **Kada:** vlasnik u idućoj transakciji pozove F5 za administratora A.
- **Tada:** A više nije administrator, a A ne može pokrenuti novi prijenos (pada s porukom `"Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva"`).

### K32. Istekao prijenos ne blokira upravljanje administratorima
- **Zadano:** prijenos je pokrenut prije 7 dana ili više i nije prihvaćen ni otkazan.
- **Kada:** vlasnik pozove F4 ili F5.
- **Tada:** radnja uspijeva.

### K33. Novi prijenos nakon isteka starog
- **Zadano:** prijenos je istekao, a većina administratora bila je dala suglasnost za njega.
- **Kada:** administrator pokrene novi prijenos.
- **Tada:** prijenos je pokrenut bez ijedne suglasnosti iz starog prijenosa (broj suglasnosti je 1, samo administrator koji je pokrenuo novi prijenos), a novi vlasnik ga ne može prihvatiti dok većina administratora ponovno ne da suglasnost.

### K34. Neovlašteni i neispravni pozivi F8, F9, F11
- **Zadano:** pozivatelj nije vlasnik ni administrator.
- **Kada:** pozivatelj koji nije vlasnik ni administrator pozove F8.
- **Tada:** pada s porukom `"Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva"`.
- **Zadano:** prijenos je u tijeku.
- **Kada:** administrator pozove F8.
- **Tada:** pada s porukom `"Prijenos vlasnistva je vec u tijeku"`.
- **Kada:** pozivatelj koji nije administrator pozove F9.
- **Tada:** pada s porukom `"Samo administrator smije dati suglasnost"`.
- **Zadano:** administrator je već dao suglasnost.
- **Kada:** isti administrator ponovno pozove F9.
- **Tada:** poziv ne pada, a broj suglasnosti se ne mijenja.
- **Kada:** pozivatelj koji nije vlasnik pozove F11.
- **Tada:** pada s porukom `"Samo vlasnik smije obaviti ovu radnju"`.

### K35. Granice rokova i otkazivanje bez prijenosa
- **Zadano:** većina administratora suglasna je s prijenosom pokrenutim u trenutku S.
- **Kada:** novi vlasnik prihvati u S + 24 sata − 1 s.
- **Tada:** pada s porukom `"Prijenos vlasnistva jos nije moguce prihvatiti"`.
- **Kada:** novi vlasnik prihvati u S + 24 sata.
- **Tada:** prihvaćanje uspijeva.
- **Kada:** novi vlasnik prihvati u S + 7 dana − 1 s.
- **Tada:** prihvaćanje uspijeva.
- **Kada:** novi vlasnik prihvati u S + 7 dana.
- **Tada:** pada s porukom `"Prijenos vlasnistva nije valjan ili je istekao"`.
- **Zadano:** kupnja je izvršena u trenutku P, status kupljena.
- **Kada:** administrator označi preuzimanje u P + 30 dana − 1 s.
- **Tada:** preuzimanje uspijeva.
- **Kada:** administrator označi preuzimanje u P + 30 dana.
- **Tada:** pada s porukom `"Kod je istekao ili je vec preuzet"`, a F14 u tom trenutku uspijeva.
- **Zadano:** prijenos je istekao ili nikad nije pokrenut.
- **Kada:** vlasnik pozove F11.
- **Tada:** pada s porukom `"Nema prijenosa u tijeku"`, a vrijeme zadnjeg otkazivanja ostaje nepromijenjeno (razdoblje hlađenja se ne pokreće).

### K36. Čitanje podataka (F15)
- **Zadano:** token je upravo objavljen s adrese V.
- **Kada:** bilo tko pozove name, symbol, decimals, totalSupply, owner, isAdmin(V) i module.
- **Tada:** name == "Jacina", symbol == "JCN", decimals == 0, totalSupply == 0, owner == V, isAdmin(V) == false, module == 0x0.
- **Zadano:** modul je upravo objavljen s adresom tokena T.
- **Kada:** bilo tko pozove token i rewardCount.
- **Tada:** token == T, rewardCount == 0.
- **Kada:** bilo tko pozove getReward(0) ili getPurchase(1).
- **Tada:** pada s porukom `"Nagrada ne postoji"`, odnosno `"Kod ne postoji"`.
- **Zadano:** vlasnik je dodao nagradu "Kava" s cijenom 20, zalihom 5 i isMembership false, a addReward je vratio identifikator R; član ima 30 bodova i zamijenio ih je za tu nagradu, a kupnja je dobila kod C.
- **Kada:** bilo tko pozove rewardCount, getReward(R) i getPurchase(C).
- **Tada:** rewardCount == 1; getReward(R) vraća naziv "Kava", cijenu 20, zalihu 4, active true i isMembership false; getPurchase(C) vraća člana, rewardId R, pricePaid 20, expiresAt == purchasedAt + 30 dana i status Bought.

### K37. Izravna promjena vlasništva je zabranjena (F17)
- **Zadano:** vlasnik je V.
- **Kada:** V pozove `transferOwnership(N)` ili `renounceOwnership()`.
- **Tada:** transakcija pada s porukom `"Vlasnistvo se prenosi samo preko prijenosa vlasnistva"`, a owner == V.
- **Kada:** adresa koja nije vlasnik pozove iste funkcije.
- **Tada:** transakcija pada s istom porukom, a owner == V.

### K38. Uspješna evidencija člana (F16)
- **Zadano:** adresa C nije evidentirana (isMember(C) == false).
- **Kada:** vlasnik ili administrator pozove `registerMember(C)`.
- **Tada:** isMember(C) == true i emitiran je događaj `MemberRegistered(C, pozivatelj)`.
- **Zadano:** administrator A nije evidentiran.
- **Kada:** vlasnik ili drugi administrator pozove `registerMember(A)`.
- **Tada:** isMember(A) == true (administrator smije biti član).

### K39. Neuspješna evidencija člana (F16)
- **Zadano:** pozivatelj nije vlasnik ni administrator.
- **Kada:** pozove `registerMember(C)`.
- **Tada:** pada s porukom `"Samo vlasnik ili administrator smiju evidentirati clanove"`, a isMember(C) == false.
- **Kada:** administrator pozove `registerMember` s nultom adresom ili adresom ugovora.
- **Tada:** pada s porukom `"Adresa nije valjana za ovu radnju"`.
- **Zadano:** administrator A (ili vlasnik) nije evidentiran.
- **Kada:** A pozove `registerMember(A)`.
- **Tada:** pada s porukom `"Nije dozvoljeno evidentirati samoga sebe"`, a isMember(A) == false.
- **Zadano:** C je već evidentiran.
- **Kada:** administrator ponovno pozove `registerMember(C)`.
- **Tada:** pada s porukom `"Clan je vec evidentiran"`, a isMember(C) == true.

### K40. Izdavanje bodova neevidentiranoj adresi
- **Zadano:** adresa C nije evidentirana, balanceOf(C) == 0, totalSupply == T.
- **Kada:** administrator pozove `issuePoints(C)`.
- **Tada:** pada s porukom `"Clan nije evidentiran"`, balanceOf(C) == 0 i totalSupply == T.

### K41. Vlasnik pokreće prijenos (F8)
- **Zadano:** vlasnik je V, postoje 2 administratora, prijenos nije u tijeku i nije u razdoblju hlađenja.
- **Kada:** V pozove `initiateOwnershipTransfer(N)`.
- **Tada:** prijenos je u tijeku, broj suglasnosti je 0 i emitiran je događaj `OwnershipTransferInitiated(N, V, trenutak)`.
- **Kada:** V pozove `initiateOwnershipTransfer(V)`.
- **Tada:** pada s porukom `"Novi vlasnik ne moze biti trenutni vlasnik"`, a prijenos nije pokrenut.
- **Zadano:** administrator A pokrene prijenos na N.
- **Kada:** odmah nakon pokretanja.
- **Tada:** broj suglasnosti je 1 (A je automatski suglasan) i emitiran je `OwnershipTransferApproved(A)`.

### K42. Prijenos kad nema administratora
- **Zadano:** broj administratora je 0, vlasnik V pokrenuo je prijenos na N u trenutku S.
- **Kada:** N prihvati prijenos u S + 24 sata.
- **Tada:** prihvaćanje uspijeva bez ijedne suglasnosti, owner == N i isAdmin(V) == true (V je jedini administrator).
- **Kada:** N pokrene novi prijenos na adresu M i M ga pokuša prihvatiti nakon 24 sata bez suglasnosti V.
- **Tada:** pada s porukom `"Prijenos vlasnistva nije valjan ili je istekao"` (0 × 2 nije veće od 1).
- **Kada:** V da suglasnost (F9), a M ponovno pokuša prihvatiti.
- **Tada:** prihvaćanje uspijeva i owner == M (1 × 2 je veće od 1).

### K43. Događaji administracije (F4, F5, F11)
- **Zadano:** A nije administrator, prijenos vlasništva nije u tijeku.
- **Kada:** vlasnik doda administratora A.
- **Tada:** emitiran je događaj `AdminAdded(A)` i isAdmin(A) == true.
- **Kada:** vlasnik ukloni administratora A.
- **Tada:** emitiran je događaj `AdminRemoved(A)` i isAdmin(A) == false.
- **Zadano:** prijenos na N je u tijeku.
- **Kada:** vlasnik otkaže prijenos u trenutku T.
- **Tada:** emitiran je događaj `OwnershipTransferCancelled(N, T)`.

### K44. Postavljanje modula (F18)
- **Zadano:** token je objavljen s adrese V, module == 0x0.
- **Kada:** V pozove `setModule(M)`.
- **Tada:** module == M i emitiran je događaj `ModuleSet(M)`.

### K45. Neuspješno postavljanje modula (F18)
- **Zadano:** module == 0x0.
- **Kada:** adresa koja nije vlasnik (npr. administrator) pozove `setModule(M)`.
- **Tada:** pada s porukom `"Samo vlasnik smije obaviti ovu radnju"`, a module == 0x0.
- **Kada:** vlasnik pozove `setModule` s nultom adresom ili adresom samog tokena.
- **Tada:** pada s porukom `"Adresa nije valjana za ovu radnju"`, a module == 0x0.
- **Zadano:** module == M.
- **Kada:** vlasnik pozove `setModule(M2)`.
- **Tada:** pada s porukom `"Modul je vec postavljen"`, a module == M.

### K46. Spaljivanje bodova smije samo modul (F19)
- **Zadano:** modul je M, član C ima 20 bodova, totalSupply == T.
- **Kada:** M pozove `burnForReward(C, 10)`.
- **Tada:** balanceOf(C) == 10, totalSupply == T − 10.
- **Kada:** vlasnik, administrator ili član pozove `burnForReward(C, 10)`.
- **Tada:** pada s porukom `"Samo modul smije trositi bodove"`, a balanceOf(C) i totalSupply ostaju nepromijenjeni.
- **Zadano:** modul nije postavljen.
- **Kada:** bilo tko pozove `burnForReward(C, 10)`.
- **Tada:** pada s porukom `"Samo modul smije trositi bodove"`.
- **Kada:** M pozove `burnForReward(C, 0)`.
- **Tada:** pada s porukom `"Kolicina mora biti veca od nule"`.
- **Kada:** M pozove `burnForReward(C, 30)` dok C ima 20 bodova.
- **Tada:** pada s porukom `"Nedovoljno bodova za ovu nagradu"`, a balanceOf(C) == 20.

### K47. Ponovna aktivacija nagrade (F7)
- **Zadano:** nagrada R je deaktivirana, ima zalihu, a član ima dovoljno bodova.
- **Kada:** vlasnik pozove `updateReward(R, 0, 0, 1)`.
- **Tada:** getReward(R).active == true, a zamjena (F12) za R uspijeva.
- **Zadano:** nagrada R je deaktivirana.
- **Kada:** vlasnik pozove `updateReward(R, 0, 50, 0)` (samo doda zalihu).
- **Tada:** zaliha je veća za 50, a getReward(R).active == false (dodavanje zalihe ne aktivira nagradu).

### K48. Nevaljane izmjene nagrade (F7)
- **Zadano:** nagrada R postoji, cijena P, zaliha Z, aktivna.
- **Kada:** vlasnik pozove `updateReward(R, 0, 0, 0)`.
- **Tada:** pada s porukom `"Nema promjene za nagradu"`, a cijena, zaliha i status ostaju P, Z, aktivna.
- **Kada:** vlasnik pozove `updateReward(R, 0, 0, 3)`.
- **Tada:** pada s porukom `"Nevaljana promjena statusa"`.
- **Kada:** vlasnik pozove `updateReward(R, 0, 0, 1)` za već aktivnu nagradu.
- **Tada:** poziv ne pada, a nagrada ostaje aktivna s cijenom P i zalihom Z.

### K49. Administrator ne smije predložiti sam sebe za vlasnika (F8)
- **Zadano:** A je administrator, prijenos nije u tijeku.
- **Kada:** A pozove `initiateOwnershipTransfer(A)`.
- **Tada:** pada s porukom `"Novi vlasnik ne moze biti pozivatelj"`, a prijenos nije pokrenut (vlasnik i dalje smije dodavati administratore).

### K50. Događaji modula (F6, F7, F12, F14)
- **Zadano:** modul je upravo objavljen, rewardCount == 0.
- **Kada:** vlasnik doda nagradu "Kava" s cijenom 20, zalihom 5, isMembership false.
- **Tada:** emitiran je `RewardAdded(0, "Kava", 20, 5, false)`.
- **Kada:** vlasnik pozove `updateReward(0, 15, 2, 2)`.
- **Tada:** emitiran je `RewardUpdated(0, 15, 7, false)`.
- **Zadano:** još nema nijedne kupnje, nagrada R je aktivna i na zalihi, a član C ima dovoljno bodova za nju.
- **Kada:** član C zamijeni bodove za nagradu R i dobije kod 1.
- **Tada:** emitiran je `RewardRedeemed(C, 1, R)`.
- **Zadano:** kupnja s kodom 1 ima status kupljena i od kupnje je prošlo 30 dana.
- **Kada:** administrator A zabilježi istek kupnje s kodom 1.
- **Tada:** emitiran je `PurchaseExpired(1, C, A)`.

---

## Izvan opsega

- Prijenos bodova među članovima.
- Izravno spaljivanje bodova bez nagrade.
- Poništavanje (storno) kupnje.
- Povrat bodova za isteklu kupnju.
- Bodovi za bilo što osim dolaska u teretanu.
- Provjera dolaska člana na lancu (dolasci se evidentiraju izvan lanca; ugovor ne može provjeriti da je član stvarno došao).
- Ograničenje broja članova kojima jedan administrator smije izdati bodove u jednom danu (odbijeno u recenziji kao proizvoljno; nadzor ide preko događaja iz F1).
- Sprječavanje da jedna osoba koristi više adresa (ugovor razlikuje samo adrese).
- Poništavanje evidencije člana (uklanjanje člana).
- Preskakanje razdoblja hlađenja suglasnošću administratora. Prihvaćeni rizik: napadač s ukradenim ključem vlasnika može otkazivati prijenose, a razdoblje hlađenja tada djeluje u njegovu korist (O8).
- Dodatne funkcije tokena osim onih navedenih u ovoj specifikaciji. Iznimka su standardne funkcije ERC-20 (`name`, `symbol`, `decimals`, `totalSupply`, `balanceOf`, `allowance`) te čitači `owner()` i `isAdmin(address)`, opisani u odjeljku "Sučelje ugovora".
- Zamjena modula nakon postavljanja (F18). Prihvaćeni rizik: ako se u objavljenom modulu nađe greška, put oporavka je objava novog tokena i novog modula; stanja bodova sa starog tokena ne prenose se automatski.
- Provjera adrese tokena u konstruktoru modula. Prihvaćeni rizik: modul objavljen s pogrešnom adresom tokena ne radi i objavljuje se ponovno.
- Bilo koje funkcionalnosti koje nisu navedene u ovoj specifikaciji.

---

## Otvorena pitanja

1. **(O1)** ~~Smije li vlasnik pokrenuti prijenos vlasništva (F8) i označavati preuzimanje (F13)?~~ **Riješeno:** vlasnik smije pokrenuti prijenos (F8) i označavati preuzimanje (F13), jer ponekad i sam radi na recepciji.
2. **(O2)** ~~Računa li se administrator koji je pokrenuo prijenos automatski kao suglasan?~~ **Riješeno:** da. Vlasnikovo pokretanje ne računa se kao suglasnost.
3. **(O3)** ~~Postaje li stari vlasnik nakon prijenosa administrator ili gubi sve uloge?~~ **Riješeno:** stari vlasnik postaje administrator.
4. **(O4)** ~~Što znači "dan" i "kalendarska godina" (vremenska zona, npr. Zagreb ili UTC)?~~ **Riješeno:** UTC. Dan je `block.timestamp / 1 days`, a kalendarska godina računa se po UTC-u.
5. **(O5)** ~~Mora li član biti prethodno evidentiran prije izdavanja bodova?~~ **Riješeno:** da. Evidentiraju isključivo vlasnik i administratori (F16); nitko ne smije evidentirati sam sebe; vlasnik i administratori smiju biti evidentirani kao članovi (evidentira ih netko drugi); evidencija se ne može poništiti.
6. **(O6)** ~~Primjenjuje li se razdoblje hlađenja samo nakon otkazivanja ili i nakon isteka?~~ **Riješeno:** samo nakon otkazivanja.
7. **(O7)** ~~Ako nema nijednog administratora, nema oporavka od gubitka ključa?~~ **Riješeno:** vlasnik smije pokrenuti prijenos (O1), a kad nema nijednog administratora, suglasnost nije potrebna (K42).
8. **(O8)** ~~Treba li hlađenje moći preskočiti suglasnošću većine administratora?~~ **Riješeno:** ne, ostaje izvan opsega kao prihvaćeni rizik.
9. **(O9)** ~~Može li se deaktivirana nagrada ponovno aktivirati?~~ **Riješeno:** da, samo izričito, vlasnik kroz F7 (status 1). Dodavanje zalihe ne aktivira nagradu.
10. **(O10)** ~~Što radi F7 kada su sva tri ulaza "bez promjene"?~~ **Riješeno:** pada s porukom "Nema promjene za nagradu".
11. **(O11)** ~~Treba li dodati događaj za zamjenu bodova za nagradu?~~ **Riješeno:** da, `RewardRedeemed(member, code, rewardId)`. Dodani su i događaji `RewardAdded`, `RewardUpdated`, `PurchaseExpired` i `ModuleSet`.
12. **(O12)** ~~Smije li administrator pokrenuti prijenos vlasništva na vlastitu adresu?~~ **Riješeno:** ne, "Novi vlasnik ne moze biti pozivatelj" (K49).
13. **(O13)** ~~Je li modul dio ugovora tokena ili poseban ugovor?~~ **Riješeno:** poseban ugovor, prema uputama kolegija; vlasnik ga u tokenu postavlja samo jednom (F18), a samo modul smije spaljivati bodove (F19).

---

## Izmjene u odnosu na prethodnu verziju

- Dodan odjeljak "Sučelje ugovora": imena i potpisi funkcija, tipovi, parametri događaja, nasljeđivanje `IERC20Metadata`, jedan ugovor za token i modul. *(Zamijenjeno u etapi 4, O13: modul je poseban ugovor `GymPointsModul`.)*
- F3: određen potpis `burn(uint256 amount)`.
- F7: ulaz je uvijek cijena, količina i oznaka deaktivacije, a 0 / 0 / `false` znači "bez promjene". Uklonjena je provjera "nova cijena je 0" i poruka "Cijena mora biti veca od nule" za F7. *(Zamijenjeno u etapi 4: oznaka deaktivacije postala je `uint8 statusChange` (0 bez promjene, 1 aktiviraj, 2 deaktiviraj), a "bez promjene" je 0 / 0 / 0.)*
- K25: cijena 0 pada samo za F6; za F7 ne pada i znači "bez promjene cijene".
- F12: vraća kod kupnje.
- O4 riješeno (UTC). Dodana otvorena pitanja O10 i O11.
- Izvan opsega: dopušteni standardni ERC-20 čitači, `owner()` i `isAdmin()`; izričito isključen događaj za F12. *(Zamijenjeno, O11: F12 emitira događaj `RewardRedeemed`.)*
- Dodan K36 (čitanje podataka, F15, uključujući naziv, oznaku i decimale tokena) i popunjena tablica sljedivosti.

### Etapa 3, token (odluke O1, O2, O3, O5, O6, O7, O8)

- F16 (nova): evidencija člana `registerMember` (samoevidencija zabranjena: "Nije dozvoljeno evidentirati samoga sebe"), čitač `isMember`, događaj `MemberRegistered`. F1 dobiva provjeru "Clan nije evidentiran" prije dnevnog limita.
- F8: pokreće vlasnik ili administrator; nova poruka "Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva"; administrator koji pokrene automatski je suglasan; nova provjera "Novi vlasnik ne moze biti trenutni vlasnik".
- F10: stari vlasnik postaje administrator; kad nema administratora, suglasnost nije potrebna.
- F17 (nova): `transferOwnership` i `renounceOwnership` iz `Ownable` uvijek padaju.
- Novi događaji `AdminAdded`, `AdminRemoved`, `OwnershipTransferCancelled` (svaka izmjena stanja tokena emitira događaj).
- Izmijenjeni K1, K26, K27, K31, K33, K34; dodani K37–K43.

### Etapa 4, modul (odluke O1, O9–O13)

- Modul je poseban ugovor `GymPointsModul`; token dobiva F18 `setModule` (samo vlasnik, samo jednom, događaj `ModuleSet`) i F19 `burnForReward` (samo modul), te čitač `module()`. Modul dobiva čitač `token()`.
- F7: zadnji ulaz je `uint8 statusChange` (0 bez promjene, 1 aktiviraj, 2 deaktiviraj); nove poruke "Nevaljana promjena statusa" i "Nema promjene za nagradu".
- F8: nova provjera "Novi vlasnik ne moze biti pozivatelj".
- F13: smije i vlasnik; poruka je sada "Samo vlasnik ili administrator smiju oznaciti preuzimanje".
- Novi događaji `RewardAdded`, `RewardUpdated`, `RewardRedeemed`, `PurchaseExpired`.
- Kod kupnje je redni broj od 1, identifikator nagrade redni broj od 0.
- F15: `getReward` i `getPurchase` padaju za nepostojeću nagradu ili kod ("Nagrada ne postoji", "Kod ne postoji").
- Izvan opsega: zamjena modula i provjera adrese tokena u konstruktoru modula zapisane su kao prihvaćeni rizik.
- Izmijenjeni K14, K16, K25, K36; dodani K44–K50.

---

## Sljedivost

Izvor: komentari `SPEC:` u `contracts/IGymPoints.sol` i oznake kriterija u `contracts/GymPoints.sol` i `contracts/GymPointsModul.sol`. Svaki kriterij K1–K50 pojavljuje se barem jednom, a svaka funkcija F1–F19 ima barem jedan kriterij.

| Funkcija | Kriteriji |
|---|---|
| F1 `issuePoints` | K1, K2, K3, K6, K7, K40 |
| F2 `transfer`, `transferFrom`, `approve` | K4 |
| F3 `burn` | K5 |
| F4 `addAdmin` | K22, K23, K24, K43 |
| F5 `removeAdmin` | K22, K23, K24, K31, K32, K43 |
| F6 `addReward` | K22, K23, K25, K50 |
| F7 `updateReward` | K20, K21, K22, K23, K25, K47, K48, K50 |
| F8 `initiateOwnershipTransfer` | K25, K30, K31, K33, K34, K41, K49 |
| F9 `approveOwnershipTransfer` | K26, K33, K34 |
| F10 `acceptOwnershipTransfer` | K26, K27, K28, K35, K42 |
| F11 `cancelOwnershipTransfer` | K29, K30, K31, K34, K35, K43 |
| F12 `redeem` | K8, K9, K10, K11, K12, K13, K25, K47, K50 |
| F13 `markCollected` | K14, K15, K16, K17, K21, K25, K35 |
| F14 `recordExpiry` | K18, K19, K21, K25, K35, K50 |
| F15 `owner`, `isAdmin`, `isMember`, `module`, `getReward`, `rewardCount`, `getPurchase`, `token` (te ERC-20 čitači) | K36, K38, K44 |
| F16 `registerMember` | K38, K39 |
| F17 `transferOwnership`, `renounceOwnership` (u ugovoru, iz `Ownable`) | K37 |
| F18 `setModule` | K44, K45 |
| F19 `burnForReward` | K8, K46 |

### Kriterij → test

Testovi su u mapi `test/`; ime svakog testa počinje oznakom kriterija. Pokretanje: `npx hardhat test`.

| Kriterij | Test(ovi) |
|---|---|
| K1 | `GymPoints.ts` → K1: administrator izda clanu bodove, stanje je 10, totalSupply +10, emitiran PointsIssued |
| K2 | `GymPoints.ts` → K2: drugo izdavanje istom clanu istog dana pada, stanje ostaje 10<br>`GymPoints.ts` → K2: idući dan (UTC) izdavanje opet uspijeva<br>`GymPoints.ts` → K2: granica dana u ponoc UTC (23:59:59 pada, 00:00:00 uspijeva) |
| K3 | `GymPoints.ts` → K3: racun bez ovlasti ne moze izdati bodove |
| K4 | `GymPoints.ts` → K4: transfer, transferFrom i approve uvijek padaju, stanja ostaju ista |
| K5 | `GymPoints.ts` → K5: izravno spaljivanje (burn) uvijek pada |
| K6 | `GymPoints.ts` → K6: administrator i vlasnik ne mogu izdati bodove sami sebi |
| K7 | `GymPoints.ts` → K7: izdavanje na nultu adresu ili adresu ugovora pada |
| K8 | `GymPointsModul.ts` → K8: uspjesna zamjena (30 bodova, cijena 20, zaliha 5) |
| K9 | `GymPointsModul.ts` → K9: premalo bodova (10 bodova, cijena 20) |
| K10 | `GymPointsModul.ts` → K10: nema zalihe |
| K11 | `GymPointsModul.ts` → K11: deaktivirana nagrada nije dostupna |
| K12 | `GymPointsModul.ts` → K12: druga clanarina u istoj kalendarskoj godini pada<br>`GymPointsModul.ts` → K12: kupnja 31. prosinca ne sprjecava kupnju 1. sijecnja |
| K13 | `GymPointsModul.ts` → K13: vise nagrada istog dana, spaljuje se zbroj cijena |
| K14 | `GymPointsModul.ts` → K14: administrator oznaci preuzimanje, status preuzeta, emitiran PurchaseCollected<br>`GymPointsModul.ts` → K14: vlasnik oznaci preuzimanje |
| K15 | `GymPointsModul.ts` → K15: vec preuzet kod pada<br>`GymPointsModul.ts` → K15: kod zapisan kao istekao pada<br>`GymPointsModul.ts` → K15: kupnja stara 31 dan bez zapisa isteka pada, status ostaje kupljena |
| K16 | `GymPointsModul.ts` → K16: racun bez ovlasti ne moze oznaciti preuzimanje |
| K17 | `GymPointsModul.ts` → K17: kod ne pripada navedenom clanu |
| K18 | `GymPointsModul.ts` → K18: istek vraca zalihu, bodovi se ne vracaju, clanarina ostaje iskoristena |
| K19 | `GymPointsModul.ts` → K19: neispravni i neovlasteni pozivi F14, zaliha se ne mijenja |
| K20 | `GymPointsModul.ts` → K20: nova cijena vrijedi samo za buduce kupnje |
| K21 | `GymPointsModul.ts` → K21: kupnja deaktivirane nagrade ostaje preuzimljiva<br>`GymPointsModul.ts` → K21: istek kupnje deaktivirane nagrade vraca zalihu |
| K22 | `GymPoints.ts` → K22: administrator ne moze dodati ni ukloniti administratora ni vlasnika<br>`GymPointsModul.ts` → K22: samo vlasnik dodaje i mijenja nagrade |
| K23 | `GymPoints.ts` → K23: dok je prijenos u tijeku, F4 i F5 su blokirani (ovlast se provjerava prva)<br>`GymPointsModul.ts` → K23: izmjena nagrada nije blokirana tijekom prijenosa vlasnistva |
| K24 | `GymPoints.ts` → K24: nevaljani ulazi za F4 i F5 |
| K25 | `GymPoints.ts` → K25: F8 s nultom adresom ili adresom ugovora pada<br>`GymPointsModul.ts` → K25: nevaljani ulazi za F6<br>`GymPointsModul.ts` → K25: F7 s cijenom 0 i kolicinom 5 ne mijenja cijenu, zaliha +5<br>`GymPointsModul.ts` → K25: nepostojeca nagrada (F7, F12) i nepostojeci kod (F13, F14) |
| K26 | `GymPoints.ts` → K26: vecina (2 od 3) prihvati prijenos, stari vlasnik postaje administrator<br>`GymPoints.ts` → K26: novi vlasnik koji je bio administrator uklanja se iz skupa administratora |
| K27 | `GymPoints.ts` → K27: bez vecine prihvacanje pada (2 suglasnosti od 5)<br>`GymPoints.ts` → K27: nakon 7 dana prihvacanje pada iako je vecina suglasna |
| K28 | `GymPoints.ts` → K28: prerano prihvacanje i prihvacanje s krive adrese padaju |
| K29 | `GymPoints.ts` → K29: vlasnik otkaze prijenos, prijenos vise nije u tijeku |
| K30 | `GymPoints.ts` → K30: novi prijenos prije T + 7 dana pada, u T + 7 dana uspijeva |
| K31 | `GymPoints.ts` → K31: nakon otkazivanja vlasnik odmah uklanja administratora koji je pokrenuo prijenos |
| K32 | `GymPoints.ts` → K32: istekao prijenos ne blokira dodavanje i uklanjanje administratora |
| K33 | `GymPoints.ts` → K33: novi prijenos nakon isteka ne nasljeduje stare suglasnosti |
| K34 | `GymPoints.ts` → K34: neovlasteni i neispravni pozivi F8, F9, F11 |
| K35 | `GymPoints.ts` → K35: granice odgode od 24 sata (S + 24h - 1s pada, S + 24h uspijeva)<br>`GymPoints.ts` → K35: granice roka od 7 dana (S + 7d - 1s uspijeva)<br>`GymPoints.ts` → K35: granice roka od 7 dana (S + 7d pada)<br>`GymPoints.ts` → K35: otkazivanje bez prijenosa pada i ne pokrece razdoblje hladjenja<br>`GymPointsModul.ts` → K35: preuzimanje u P + 30d - 1s uspijeva<br>`GymPointsModul.ts` → K35: u P + 30d preuzimanje pada, a zapis isteka uspijeva |
| K36 | `GymPoints.ts` → K36: pocetno stanje tokena<br>`GymPointsModul.ts` → K36: pocetno stanje modula<br>`GymPointsModul.ts` → K36: getReward i getPurchase nakon dodavanja nagrade i zamjene |
| K37 | `GymPoints.ts` → K37: transferOwnership i renounceOwnership padaju za vlasnika i ostale |
| K38 | `GymPoints.ts` → K38: vlasnik evidentira clana, isMember je true, emitiran MemberRegistered<br>`GymPoints.ts` → K38: drugi administrator evidentira administratora kao clana |
| K39 | `GymPoints.ts` → K39: neuspjesna evidencija (ovlast, adresa, samoevidencija, vec evidentiran) |
| K40 | `GymPoints.ts` → K40: izdavanje neevidentiranoj adresi pada, stanje i totalSupply nepromijenjeni |
| K41 | `GymPoints.ts` → K41: vlasnik pokrece prijenos bez suglasnosti; ne moze predloziti sam sebe<br>`GymPoints.ts` → K41: administrator koji pokrene prijenos automatski je suglasan |
| K42 | `GymPoints.ts` → K42: bez administratora prijenos ne trazi suglasnost |
| K43 | `GymPoints.ts` → K43: AdminAdded i AdminRemoved se emitiraju, isAdmin se mijenja<br>`GymPoints.ts` → K43: otkazivanje prijenosa emitira OwnershipTransferCancelled(N, T) |
| K44 | `GymPoints.ts` → K44: vlasnik postavi modul, module() vraca adresu, emitiran ModuleSet |
| K45 | `GymPoints.ts` → K45: neuspjesno postavljanje modula (ovlast, adresa, vec postavljen) |
| K46 | `GymPoints.ts` → K46: samo modul spaljuje bodove; nevaljani pozivi padaju |
| K47 | `GymPointsModul.ts` → K47: deaktivirana nagrada se rucno aktivira i zamjena uspijeva<br>`GymPointsModul.ts` → K47: dodavanje zalihe ne aktivira deaktiviranu nagradu |
| K48 | `GymPointsModul.ts` → K48: nevaljane izmjene nagrade (0/0/0, status 3) i aktivacija aktivne |
| K49 | `GymPoints.ts` → K49: administrator ne moze predloziti sam sebe za vlasnika |
| K50 | `GymPointsModul.ts` → K50: dogadaji RewardAdded, RewardUpdated, RewardRedeemed, PurchaseExpired |
