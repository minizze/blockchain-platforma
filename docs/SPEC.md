# Specifikacija: GymPoints

## Opis

GymPoints je aplikacija za teretanu "Samo Jako". Članovi dobivaju bodove za dolaske u teretanu i mogu ih zamijeniti za nagrade (kava, proteinska čokoladica, besplatna mjesečna članarina). Bodovi su token zajednice (ERC-20) s nazivom Jacina i oznakom JCN. Aplikacija ima dva dijela: token JCN i modul nagradne trgovine.

## Korisnici i uloge

- **Član**: dobiva bodove dolaskom, zamjenjuje ih za nagrade i preuzima nagrade na recepciji.
- **Administrator**: djelatnik recepcije kojeg određuje vlasnik ("zamjenik" vlasnika). Izdaje bodove, označava preuzimanje nagrada, sudjeluje u prijenosu vlasništva.
- **Vlasnik**: jedan novčanik. Izdaje bodove, dodaje i uklanja administratore, određuje nagrade, cijene i zalihe.


## Odluke o tokenu

| Tema | Odluka |
|---|---|
| Naziv | Jacina |
| Oznaka | JCN |
| Decimale | 0 |
| Izdavanje | Vlasnik i administratori, samo pri dolasku člana u teretanu. Nitko ne smije izdati bodove sam sebi. Bodovi se ne mogu izdati na nultu adresu ni na adresu samog ugovora. Količina u jednom izdavanju mora biti veća od 0. |
| Dnevni limit izdavanja | Najviše 10 bodova po članu na dan |
| Ukupna količina | Bez gornje granice. Rast ograničava samo dnevni limit po članu. Razlog: član smije skupiti više bodova nego što košta pojedina nagrada pa u jednom danu može zamijeniti više nagrada (npr. članarinu, kavu i čokoladicu). |
| Prenosivost | Token nije prenosiv. Funkcije transfer, transferFrom i approve uvijek padaju, za sve uloge. |
| Trošenje | Bodovi se troše isključivo pri zamjeni za nagradu. Izravno spaljivanje bez nagrade nije moguće nikome. Zamjenu pokreće sam član, nad vlastitim bodovima. |
| Spaljivanje | Potrošeni bodovi spaljuju se trajno i nestaju iz ukupne količine. |
| Administratori | Samo vlasnik dodaje i uklanja administratore. Administrator ne smije ukloniti vlasnika ni drugog administratora. |
| Gubitak ključa | Vlasništvo se može prenijeti na novi novčanik. Prijenos pokreće administrator, potrebna je suglasnost svih administratora i prihvaćanje novog vlasnika. |

### Pravila prijenosa vlasništva

- Dok je prijenos u tijeku, dodavanje i uklanjanje administratora je blokirano.
- Stari vlasnik smije otkazati prijenos prije nego ga novi vlasnik prihvati.
- Prijenos ističe nakon 7 dana ako ga novi vlasnik ne prihvati.
- Istekao prijenos više nije "u tijeku": blokada dodavanja i uklanjanja administratora prestaje u trenutku isteka, a može se pokrenuti novi prijenos. Novi prijenos počinje bez ikakvih suglasnosti iz prethodnog prijenosa.
- Nakon otkazivanja prijenosa novi prijenos ne može se pokrenuti 7 dana (razdoblje hlađenja). Razlog: sprječava da administrator serijskim pokretanjem prijenosa trajno blokira vlasnika. Odmah nakon otkazivanja vlasnik smije dodavati i uklanjati administratore.

## Odluke o modulu

| Tema | Odluka |
|---|---|
| Tko određuje nagrade i cijene | Samo vlasnik |
| Izmjena nagrada | Vlasnik smije povećati i smanjiti cijenu, povećati zalihu te ukloniti ili deaktivirati nagradu |
| Primjena nove cijene | Samo na buduće kupnje |
| Zaliha | Svaka nagrada ima ograničenu količinu |
| Besplatna mjesečna članarina | Član je smije zamijeniti najviše jednom u tekućoj kalendarskoj godini (ograničenje po članu) |
| Potrošeni bodovi | Trajno se spaljuju |
| Preuzimanje | Svaka kupnja dobiva jedinstveni kod. Član ga pokazuje na recepciji, a preuzimanje označava administrator tako da unese kod kupnje i adresu člana. Preuzimanje uspijeva samo ako adresa člana odgovara članu koji je izvršio kupnju. |
| Rok preuzimanja | 30 dana od kupnje |
| Poništavanje | Kupnja se ne može poništiti |
| Istek nepreuzete kupnje | Bodovi se ne vraćaju članu. Nagrada se vraća u zalihu. Za članarinu istekla kupnja i dalje se računa kao kupljena za tu kalendarsku godinu. |

## Funkcije

**F1. Izdavanje bodova**
- Tko: vlasnik ili administrator.
- Ulaz: adresa člana, broj bodova.
- Radi: povećava stanje člana i ukupnu količinu. Zbroj bodova izdanih članu u jednom danu ne smije prijeći 10.
- Redoslijed provjera: ovlast pozivatelja, broj bodova, adresa primatelja, samoizdavanje, dnevni limit.
- Pada:
  - pozivatelj nije vlasnik ni administrator: "Samo vlasnik ili administrator smiju izdavati bodove"
  - broj bodova je 0: "Broj bodova mora biti veci od nule"
  - adresa primatelja je nulta adresa ili adresa ugovora: "Bodove nije moguce izdati na ovu adresu"
  - adresa primatelja jednaka je adresi pozivatelja: "Bodove nije dozvoljeno izdavati samome sebi"
  - bio bi prijeđen dnevni limit (uključuje i izdavanje više od 10 bodova u jednom pozivu): "Dnevni limit od 10 bodova je dosegnut"

**F2. Prijenos bodova (transfer, transferFrom, approve)**
- Tko: nitko.
- Radi: ništa, uvijek pada.
- Pada: uvijek, s porukom "Bodove nije dozvoljeno prenositi na druge clanove".

**F3. Izravno spaljivanje bodova**
- Tko: nitko izvana.
- Radi: ništa, uvijek pada. Bodovi se spaljuju samo unutar zamjene za nagradu (F9).
- Pada: uvijek, s porukom "Bodove nije moguce izravno potrositi".

**F4. Dodavanje administratora**
- Tko: samo vlasnik.
- Ulaz: adresa novog administratora.
- Radi: adresa postaje administrator.
- Pada: ako pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju". Ako je prijenos vlasništva u tijeku (neistekao i neotkazan): "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku".

**F5. Uklanjanje administratora**
- Tko: samo vlasnik.
- Ulaz: adresa administratora.
- Radi: adresa prestaje biti administrator.
- Pada: iste poruke kao F4.

**F6. Dodavanje nagrade**
- Tko: samo vlasnik.
- Ulaz: naziv nagrade, cijena u bodovima, početna zaliha, oznaka je li to besplatna članarina (ograničenje jednom godišnje).
- Radi: stvara aktivnu nagradu.
- Pada: ako pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju".

**F7. Izmjena nagrade**
- Tko: samo vlasnik.
- Ulaz: nagrada, nova cijena i/ili povećanje zalihe i/ili deaktivacija ili uklanjanje.
- Radi: nova cijena vrijedi samo za buduće kupnje. Zaliha se smije samo povećati. Deaktivirana ili uklonjena nagrada ne može se kupiti.
- Pada: ako pozivatelj nije vlasnik: "Samo vlasnik smije obaviti ovu radnju".

**F8. Pokretanje prijenosa vlasništva**
- Tko: administrator.
- Ulaz: adresa novog vlasnika.
- Radi: otvara prijenos s rokom od 7 dana bez ikakvih suglasnosti. Dok traje, F4 i F5 su blokirani. Može se pokrenuti i nakon isteka prethodnog prijenosa.
- Pada: ako je prijenos već u tijeku ili pozivatelj nije administrator (poruka nije određena, vidi Otvorena pitanja). Ako od otkazivanja prethodnog prijenosa nije prošlo 7 dana: "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja".

**F9. Suglasnost administratora za prijenos**
- Tko: svaki administrator.
- Radi: bilježi suglasnost tog administratora za tekući prijenos.

**F10. Prihvaćanje prijenosa vlasništva**
- Tko: novi vlasnik.
- Radi: ako su svi administratori suglasni i rok od 7 dana nije istekao, novi vlasnik postaje vlasnik.
- Pada: ako je rok istekao ili nisu svi administratori suglasni: "Prijenos vlasnistva nije valjan ili je istekao".

**F11. Otkazivanje prijenosa vlasništva**
- Tko: stari vlasnik, prije prihvaćanja.
- Radi: prijenos se poništava, F4 i F5 ponovno rade, a bilježi se vrijeme otkazivanja od kojeg teče razdoblje hlađenja od 7 dana (F8).

**F12. Zamjena bodova za nagradu**
- Tko: član, nad vlastitim bodovima.
- Ulaz: nagrada.
- Radi: provjerava uvjete, trajno spaljuje cijenu nagrade iz stanja člana, smanjuje zalihu za 1 i stvara kupnju s jedinstvenim kodom i rokom od 30 dana. Za besplatnu članarinu bilježi kupnju za tekuću kalendarsku godinu.
- Pada:
  - nagrada deaktivirana ili uklonjena: "Nagrada nije dostupna"
  - zaliha je 0: "Nagrade nema na zalihi"
  - premalo bodova: "Nedovoljno bodova za ovu nagradu"
  - druga članarina u istoj kalendarskoj godini: "Besplatna clanarina vec je iskoristena ove godine"

**F13. Označavanje preuzimanja nagrade**
- Tko: administrator.
- Ulaz: kod kupnje i adresa člana.
- Radi: ako adresa člana odgovara članu kupnje, kupnja se označava kao preuzeta.
- Pada: ako pozivatelj nije administrator: "Samo administrator smije oznaciti preuzimanje". Ako je kod istekao ili već preuzet: "Kod je istekao ili je vec preuzet". Ako adresa člana ne odgovara članu kupnje: "Kod ne pripada navedenom clanu".

**F14. Istek nepreuzete kupnje**
- Kad rok od 30 dana prođe bez preuzimanja, kupnja je istekla, nagrada se vraća u zalihu, a bodovi se ne vraćaju. Za članarinu kupnja i dalje vrijedi za tu godinu. (Način pokretanja isteka vidi Otvorena pitanja.)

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
| Pokrenuti prijenos vlasništva (F8) | Ne | Da | Otvoreno pitanje |
| Dati suglasnost za prijenos (F9) | Ne | Da | Ne |
| Prihvatiti prijenos (F10) | Samo imenovani novi vlasnik | Samo ako je imenovani novi vlasnik | Ne |
| Otkazati prijenos (F11) | Ne | Ne | Da |
| Zamijeniti bodove za nagradu (F12) | Da, samo svoje | Da, samo svoje | Da, samo svoje |
| Označiti preuzimanje (F13) | Ne | Da | Otvoreno pitanje |
| Čitati podatke (F15) | Da | Da | Da |

## Model podataka na lancu

- **Token**: naziv Jacina, oznaka JCN, decimale 0, stanja članova, ukupna količina.
- **Uloge**: adresa vlasnika, skup administratora.
- **Dnevno izdavanje**: po članu i danu, koliko je bodova izdano.
- **Nagrada**: identifikator, naziv, cijena, zaliha, status (aktivna, deaktivirana ili uklonjena), oznaka besplatne članarine.
- **Kupnja**: jedinstveni kod, član, nagrada, plaćena cijena, vrijeme kupnje, rok isteka (30 dana), status (kupljena, preuzeta, istekla).
- **Članarina po godini**: po članu i kalendarskoj godini, je li besplatna članarina već kupljena.
- **Prijenos vlasništva** (najviše jedan aktivan): predloženi novi vlasnik, vrijeme pokretanja, rok isteka (7 dana), suglasnosti administratora.
- **Zadnje otkazivanje prijenosa**: vrijeme zadnjeg otkazivanja, za razdoblje hlađenja od 7 dana.

## Što se NE sprema na blockchain

- Osobni podaci članova (ime, kontakt, podaci o članstvu).
- Evidencija dolazaka u teretanu (blockchain bilježi samo izdane bodove).
- Fizičko uručenje kave, čokoladice i članarine.
- Slike i opisi nagrada.
- Evidencija trenera.

## Kriterije prihvaćanja

**K1. Izdavanje bodova**
- Zadano: član nema bodova izdanih danas i izdaje administrator.
- Kada: administrator izda članu 10 bodova.
- Tada: stanje člana je 10 JCN i ukupna količina je veća za 10.

**K2. Dnevni limit**
- Zadano: član je danas već dobio 10 bodova.
- Kada: vlasnik ili administrator pokuša izdati još 1 bod istom članu istog dana.
- Tada: transakcija pada s porukom "Dnevni limit od 10 bodova je dosegnut".

**K3. Izdavanje bez ovlasti**
- Zadano: pozivatelj nije vlasnik ni administrator.
- Kada: pozivatelj pokuša izdati bodove.
- Tada: transakcija pada s porukom "Samo vlasnik ili administrator smiju izdavati bodove".

**K4. Prijenos bodova**
- Zadano: član ima 10 bodova.
- Kada: bilo tko (član, administrator ili vlasnik) pozove transfer, transferFrom ili approve.
- Tada: transakcija pada s porukom "Bodove nije dozvoljeno prenositi na druge clanove".

**K5. Izravno spaljivanje**
- Zadano: član ima bodova.
- Kada: bilo tko pokuša izravno potrošiti ili spaliti bodove bez zamjene za nagradu.
- Tada: transakcija pada s porukom "Bodove nije moguce izravno potrositi".

**K6. Uspješna zamjena**
- Zadano: član ima 30 bodova, nagrada je aktivna, košta 20 bodova i ima zalihu 5.
- Kada: član zamijeni bodove za tu nagradu.
- Tada: stanje člana je 10 JCN, ukupna količina je manja za 20, zaliha je 4 i postoji kupnja s jedinstvenim kodom, statusom kupljena i rokom od 30 dana.

**K7. Premalo bodova**
- Zadano: član ima 10 bodova, a nagrada košta 20.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nedovoljno bodova za ovu nagradu".

**K8. Nema zalihe**
- Zadano: nagrada ima zalihu 0, član ima dovoljno bodova.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nagrade nema na zalihi".

**K9. Nagrada nije dostupna**
- Zadano: nagrada je deaktivirana ili uklonjena.
- Kada: član pokuša zamijeniti bodove za tu nagradu.
- Tada: transakcija pada s porukom "Nagrada nije dostupna".

**K10. Članarina jednom godišnje**
- Zadano: član je u tekućoj kalendarskoj godini već kupio besplatnu članarinu (preuzetu ili istekle kupnje).
- Kada: član pokuša ponovno kupiti besplatnu članarinu u istoj kalendarskoj godini.
- Tada: transakcija pada s porukom "Besplatna clanarina vec je iskoristena ove godine".

**K11. Više nagrada u jednom danu**
- Zadano: član ima dovoljno bodova za članarinu, kavu i proteinsku čokoladicu, sve su na zalihi i aktivne.
- Kada: član isti dan zamijeni bodove za sve tri nagrade.
- Tada: sve tri zamjene uspiju i bodovi se spale u zbroju njihovih cijena.

**K12. Uspješno preuzimanje**
- Zadano: kupnja ima status kupljena i rok od 30 dana nije istekao.
- Kada: administrator unese kod kupnje i adresu člana koji je izvršio kupnju.
- Tada: kupnja ima status preuzeta.

**K13. Istekao ili već preuzet kod**
- Zadano: kupnja je istekla ili je već preuzeta.
- Kada: administrator unese kod kupnje i adresu člana kupnje.
- Tada: transakcija pada s porukom "Kod je istekao ili je vec preuzet".

**K14. Preuzimanje bez ovlasti**
- Zadano: pozivatelj nije administrator.
- Kada: pozivatelj pokuša označiti preuzimanje.
- Tada: transakcija pada s porukom "Samo administrator smije oznaciti preuzimanje".

**K15. Istek nepreuzete kupnje**
- Zadano: kupnja nije preuzeta i prošlo je 30 dana, a bodovi su bili spaljeni.
- Kada: kupnja se označi kao istekla.
- Tada: zaliha nagrade veća je za 1, bodovi člana nisu vraćeni, a za članarinu član ne smije ponovno kupiti u istoj kalendarskoj godini.

**K16. Nova cijena samo za buduće kupnje**
- Zadano: član ima kupnju plaćenu po staroj cijeni.
- Kada: vlasnik promijeni cijenu nagrade.
- Tada: postojeća kupnja ostaje nepromijenjena, a nova cijena vrijedi samo za kupnje nakon promjene.

**K17. Izmjena bez ovlasti**
- Zadano: pozivatelj nije vlasnik.
- Kada: pozivatelj pokuša dodati ili izmijeniti nagradu, ili dodati ili ukloniti administratora.
- Tada: transakcija pada s porukom "Samo vlasnik smije obaviti ovu radnju".

**K18. Administratori ne uklanjaju vlasnika ni druge administratore**
- Zadano: pozivatelj je administrator.
- Kada: pokuša ukloniti vlasnika ili drugog administratora.
- Tada: transakcija pada s porukom "Samo vlasnik smije obaviti ovu radnju".

**K19. Blokada tijekom prijenosa**
- Zadano: prijenos vlasništva je u tijeku.
- Kada: vlasnik pokuša dodati ili ukloniti administratora.
- Tada: transakcija pada s porukom "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku".

**K20. Uspješan prijenos vlasništva**
- Zadano: administrator je pokrenuo prijenos na novu adresu, svi administratori su dali suglasnost i nije prošlo 7 dana.
- Kada: novi vlasnik prihvati prijenos.
- Tada: nova adresa je vlasnik i prijenos više nije u tijeku.

**K21. Prijenos vlasništva nije valjan**
- Zadano: prošlo je više od 7 dana ili neki administrator nije dao suglasnost.
- Kada: novi vlasnik pokuša prihvatiti prijenos.
- Tada: transakcija pada s porukom "Prijenos vlasnistva nije valjan ili je istekao".

**K22. Otkazivanje prijenosa**
- Zadano: prijenos je u tijeku, a novi vlasnik ga nije prihvatio.
- Kada: stari vlasnik otkaže prijenos.
- Tada: prijenos više nije u tijeku i vlasnik može ponovno dodavati i uklanjati administratore.

**K23. Razdoblje hlađenja nakon otkazivanja**
- Zadano: vlasnik je otkazao prijenos u trenutku T.
- Kada: administrator pokuša pokrenuti novi prijenos prije T + 7 dana.
- Tada: transakcija pada s porukom "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja".
- Kada: administrator pokrene novi prijenos nakon T + 7 dana.
- Tada: prijenos je uspješno pokrenut.

**K24. Uklanjanje administratora odmah nakon otkazivanja**
- Zadano: administrator A je pokrenuo prijenos, a vlasnik ga je otkazao.
- Kada: vlasnik u idućoj transakciji pozove F5 za administratora A.
- Tada: A više nije administrator, a A ne može pokrenuti novi prijenos.

**K25. Samoizdavanje je zabranjeno**
- Zadano: pozivatelj je administrator (ili vlasnik).
- Kada: pozivatelj pokuša izdati 10 bodova na vlastitu adresu.
- Tada: transakcija pada s porukom "Bodove nije dozvoljeno izdavati samome sebi", a stanje i ukupna količina ostaju nepromijenjeni.

**K26. Izdavanje na nevaljanu adresu**
- Zadano: pozivatelj je administrator.
- Kada: pokuša izdati bodove na nultu adresu ili na adresu samog ugovora.
- Tada: transakcija pada s porukom "Bodove nije moguce izdati na ovu adresu", a ukupna količina ostaje nepromijenjena.

**K27. Izdavanje nula bodova**
- Zadano: pozivatelj je administrator, a član je valjana adresa.
- Kada: administrator pokuša izdati 0 bodova.
- Tada: transakcija pada s porukom "Broj bodova mora biti veci od nule".

**K28. Izdavanje više od limita u jednom pozivu**
- Zadano: član nema bodova izdanih danas.
- Kada: administrator u jednom pozivu pokuša izdati 11 bodova.
- Tada: transakcija pada s porukom "Dnevni limit od 10 bodova je dosegnut", a stanje člana ostaje 0.

**K29. Preuzimanje s pogrešnom adresom člana**
- Zadano: kupnju s kodom X izvršio je član A, a status kupnje je kupljena i rok nije istekao.
- Kada: administrator unese kod X i adresu člana B (B ≠ A).
- Tada: transakcija pada s porukom "Kod ne pripada navedenom clanu", a kupnja ostaje u statusu kupljena.

**K30. Istekao prijenos ne blokira upravljanje administratorima**
- Zadano: prijenos je pokrenut prije više od 7 dana i nije prihvaćen ni otkazan.
- Kada: vlasnik pozove F4 ili F5.
- Tada: radnja uspijeva.

**K31. Novi prijenos nakon isteka starog**
- Zadano: prijenos je istekao, a svi administratori bili su dali suglasnost za njega.
- Kada: administrator pokrene novi prijenos.
- Tada: prijenos je pokrenut bez ijedne suglasnosti, a novi vlasnik ga ne može prihvatiti dok svi administratori ponovno ne daju suglasnost.

## Izvan opsega

- Treneri.
- Prijenos bodova među članovima.
- Izravno spaljivanje bodova bez nagrade.
- Poništavanje (storno) kupnje.
- Povrat bodova za isteklu kupnju.
- Bilo koje funkcionalnosti koje nisu navedene u ovoj specifikaciji.

## Otvorena pitanja

1. Poruka greške kada administrator ne postoji ili kada netko tko nije administrator pokuša pokrenuti prijenos vlasništva (F8) nije određena.
2. Poruke grešaka za nevaljane radnje F9, F10 i F11 (npr. prihvaćanje od adrese koja nije imenovani novi vlasnik, otkazivanje od osobe koja nije vlasnik) nisu određene. Za otkazivanje bi se mogla koristiti poruka o ovlasti vlasnika.
3. Smije li vlasnik pokrenuti prijenos vlasništva i smije li označavati preuzimanje (odlučeno je samo za administratora)?
4. Računa li se administrator koji je pokrenuo prijenos automatski kao suglasan?
5. Postaje li stari vlasnik nakon prijenosa administrator ili gubi sve uloge?
6. Je li dopušteno izdavanje u više poziva istom članu istog dana dok god zbroj ne prelazi 10?
7. Što znači "dan" i "kalendarska godina" (vremenska zona, npr. Zagreb ili UTC)?
8. Je li tijekom prijenosa vlasništva blokirana i izmjena nagrada, ili samo dodavanje i uklanjanje administratora?
9. Tko i kada pokreće bilježenje isteka nepreuzete kupnje (npr. automatski pri sljedećoj zamjeni, ili ručno)?
10. Mora li član biti prethodno evidentiran prije izdavanja bodova ili se bodovi mogu izdati bilo kojoj adresi (osim nulte adrese, adrese ugovora i adrese pozivatelja, što je određeno u F1)?
11. Poruka #11 upisana je točno kako ste je napisali, malim početnim slovom ("ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku"). Želite li je zadržati tako?
12. Primjenjuje li se razdoblje hlađenja od 7 dana samo nakon otkazivanja (kako je sada određeno) ili i nakon isteka prijenosa?
13. Poruke u F1 (broj bodova, adresa primatelja, samoizdavanje), F8 (razdoblje hlađenja) i F13 (kod ne pripada članu) predložene su tijekom recenzije (E2) i čekaju potvrdu točnog teksta.
14. Preuzimanje ne bilježi koji je administrator označio kupnju niti emitira poseban događaj, pa ugovor ne može dokazati tko je i je li stvarno uručio nagradu. Ostaje otvoreno treba li to dodati.

## Sljedivost

(popunjava se u etapi 3)
