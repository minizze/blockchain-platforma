Blockchain aplikacije — online grupa: upute za studente 

# Blockchain aplikacije — online grupa: upute za studente 

Nov 2, 2026 · @Luka 

## Kako radi online grupa 

Imaš dva termina uživo: ponedjeljak 2.11. (18–21 h) i obranu u četvrtak 10.12. Između njih radiš sam, u pet etapa. Cijeli kolegij je jedan projekt: blockchain aplikacija za nišu koju sam odabereš (npr. bodovi za volontere udruge), s tokenom zajednice, jednim modulom po izboru i Vue sučeljem. AI ti je alat, ali moraš razumjeti i moći objasniti svaki redak svog koda. 

Sve predaješ kao poveznicu na svoj GitHub repozitorij. Dokaz da radiš kroz tjedne je povijest commitova, pa commitaj često i piši poruke s oznakom etape, npr. `E2: kriteriji prihvaćanja` . 

|Alat|Za što|Verzija|
|---|---|---|
|Node.js|Vue, Hardhat|22 ili 24 (LTS)|
|Git i<br>GitHub|Predaja i povijest rada|bilo koja novija|
|VS Code|Uređivanje, uz ekstenziju_Vue - Official_|novija|
|MetaMask|Novčanik; mreža Sepolia|samo sa službene stranice<br>metamask.io|
|Remix|Pisanje i isprobavanje ugovora u<br>pregledniku|remix.ethereum.org|
|AI asistent|Po tvom izboru (Copilot Student,<br>ChatGPT, Claude…)|—|



## Rokovi i bodovanje 

Fiksnih rokova nema. Etape radiš redom svojim tempom, svaka nosi 6 bodova (tri stavke po 2 boda), a sve moraju biti gotove do obrane u četvrtak 10.12. 

Page 1 of 14 

Blockchain aplikacije — online grupa: upute za studente 

|Etapa|Tema|
|---|---|
|1|Priprema: alati, prva transakcija, prvi ciklus s AI-jem|
|2|Specifikacija: odluke, kriteriji prihvaćanja, kritika<br>AI-ja|
|3|Sučelje i token: prvi pametni ugovor u Remixu|
|4|Modul i testovi|
|5|Vue sučelje i objava na Sepoliji; zaključen dnevnik<br>AI-ja|
|Obrana|Četvrtak 10.12.: prikaz projekta i usmeni dio|



|Dio|Bodovi|
|---|---|
|Etape 1–5|30|
|Dnevnik AI-ja|10|
|Projekt (stanje repozitorija na oznaci<br>`etapa-5`)|20|
|Obrana: prikaz projekta|20|
|Obrana: usmeni dio (pitanja o tvom kodu, bez AI-ja)|20|



**Za prolaz:** barem 50 bodova ukupno, barem 10 od 20 na usmenom dijelu obrane i barem 24 od 30 bodova na etapama. 

**Redoslijed:** etape se nadovezuju jedna na drugu, pa svaku predaj prije nego kreneš na sljedeću. Sve etape moraju biti predane prije obrane 10.12., a nepredana etapa donosi 0 bodova. 

## Pravila rada s AI-jem 

AI smije sve što ti pomogne u učenju i radu, uz četiri pravila: 

1. **Nikad ne lijepi seed frazu ni privatni ključ** u AI, na GitHub ili bilo kamo drugdje. 

2. **Sav AI kod pokrećeš i provjeravaš.** Kod koji nisi pokrenuo ne smiješ predati. 

3. **Svaki redak moraš moći objasniti.** Na obrani otvaram nasumičnu funkciju iz tvog koda i pitam te što radi, bez AI-ja. 

4. **AI ne piše tvoj dnevnik.** Dnevnik pišeš sam, svojim riječima. 

Page 2 of 14 

Blockchain aplikacije — online grupa: upute za studente 

**Dnevnik AI-ja** vodiš u `docs/DNEVNIK.md` kroz cijeli semestar. Svaki zapis ima četiri dijela: što si tražio, što je AI vratio, što si provjerio ili ispravio i što si naučio. Za 10 bodova treba najmanje 8 zapisa, a posebno su vrijedni oni u kojima je AI pogriješio. 

```
### 2026-11-09 — Prvi prijedlog kriterija
```

```
- **Tražio sam:** da AI napiše kriterije prihvaćanja za dodjelu bodova.
- **AI je vratio:** šest kriterija, svi općenito ("samo administrator može
dodijeliti bodove").
- **Provjerio i ispravio:** nijedan nije imao stanje prije ni točnu poruku
greške; prepisao sam ih u oblik Zadano / Kada / Tada.
```

```
- **Naučio sam:** AI zapisuje namjeru, ali ne i ono što se može provjeriti.
```

## Etapa 1: priprema 

Veći dio ove etape napravit ćeš već na terminu. Ono što ne stigneš, dovrši kasnije. 

1. **Alati.** Instaliraj Node.js 22 ili 24 (LTS), Git i VS Code s ekstenzijom _Vue - Official_ . U terminalu provjeri `node -v` i `git --version` . 

2. **Repozitorij.** Na GitHubu napravi repozitorij `blockchain-platforma` . Raspakiraj `blockchain-platforma-predlozak.zip` s Merlina i pošalji ga u svoj repozitorij: 

```
cd blockchain-platforma
git init
```

```
git add .
```

```
git commit -m "E1: pocetno stanje"
git branch -M main
```

```
git remote add origin https://github.com/<korisnik>/blockchain-platforma.git
git push -u origin main
```

3. **MetaMask.** Instaliraj ga samo sa službene stranice metamask.io. Napravi **novi** novčanik samo za ovaj kolegij, seed frazu zapiši na papir i uključi prikaz testnih mreža te odaberi **Sepolia** . Adresu pošalji preko obrasca na Merlinu; nastavnik šalje 0,05 Sepolia ETH-a. 

4. **Prva transakcija.** Pošalji 0,001 ETH kolegi iz grupe ili nastavniku, pa transakciju otvori na sepolia.etherscan.io. U `docs/DNEVNIK.md` upiši: svoju adresu, hash, broj bloka, nonce, gas used, gas price i naknadu. Provjeri računom da je _gas used × gas price_ jednako naknadi. Gas used ne mora biti točno 21 000, pa zapiši ono što vidiš. 

5. **Prvi ciklus s AI-jem.** Odaberi nišu (jedna rečenica) i modul: nagradna trgovina, članska iskaznica (NFT), glasanje ili skupljanje sredstava (ETH). Pošalji AI-ju: 

Page 3 of 14 

Blockchain aplikacije — online grupa: upute za studente 

```
Ponašaj se kao poslovni analitičar za blockchain aplikacije. Gradim
aplikaciju za: [niša u jednoj rečenici]. Postavi mi pet pitanja, jedno po
jedno, o tome tko su korisnici, što dobivaju i što se ne smije dogoditi. Ne
predlaži funkcionalnosti koje nisam spomenuo. Kad završiš, ukratko sažmi što
si razumio.
```

U `docs/DNEVNIK.md` zapiši nišu, modul i tri stvari koje ti je AI predložio, a ti ih nisi prihvatio (uz razlog). 

|Stavka|Mora biti u repozitoriju|Bodovi|
|---|---|---|
|Okolina|README.md s ispisom<br>`node -v`i<br>`git --version`|2|
|Transakcija|DNEVNIK.md s podacima; hash postoji na|2|
||sepolia.etherscan.io||
|Prvi ciklus|Niša, modul i tri odbijena prijedloga AI-ja s razlogom|2|



**Predaja:** poveznica na repozitorij na Merlinu kad završiš etapu. 

## Etapa 2: specifikacija 

Napiši specifikaciju svog tokena i modula koja je dovoljno precizna da AI iz nje može napisati pametni ugovor bez nagađanja. Pametni ugovor se nakon objave ne može ispraviti, pa je svaka greška u pravilima nova adresa. Cijeli postupak i primjeri su u skripti **Vježba 3 — Specifikacija prije koda** (PDF na Merlinu): tablice odluka za token i module, primjeri dobrih i loših kriterija i matrica ovlasti. Ovdje su koraci. 

1. U `docs/SPEC.md` postavi ovaj predložak: 

Page 4 of 14 

Blockchain aplikacije — online grupa: upute za studente 

```
# Specifikacija: [naziv aplikacije]
```

```
## Opis
## Korisnici i uloge
## Odluke o tokenu
## Odluke o modulu
## Funkcije
(za svaku: tko je smije pozvati, ulazni podaci, što radi, kada pada i s kojom
porukom)
## Matrica ovlasti
## Model podataka na lancu
## Što se NE sprema na blockchain
## Kriteriji prihvaćanja
(K1, K2, … u obliku Zadano / Kada / Tada)
## Izvan opsega
## Otvorena pitanja
## Sljedivost
(popunjava se u etapi 3)
```

2. Pokreni AI intervju. U prompt zalijepi tablicu odluka za token i redak za svoj modul iz skripte Vježba 3: 

```
Ponašaj se kao poslovni analitičar za blockchain aplikacije. Gradim: [niša u
jednoj rečenici].
Aplikacija ima token zajednice (ERC-20) i modul: [modul].
Postavljaj mi pitanja jedno po jedno (najviše 12) dok ne dobiješ odgovor na
svako pitanje
```

```
iz popisa odluka u nastavku. Ne predlaži funkcionalnosti koje nisam spomenuo;
ako misliš
```

```
da nešto nedostaje, pitaj me.
[zalijepljene tablice odluka]
Kad završimo, popuni docs/SPEC.md prema predlošku u toj datoteci.
Kriterije prihvaćanja piši isključivo u obliku Zadano / Kada / Tada, s točnom
porukom
```

```
greške za neuspješne slučajeve. Ne piši kod.
```

3. Pročitaj rezultat red po red. Sve što je AI dodao, a ti nisi odlučio, obriši ili premjesti u _Izvan opsega_ . 

4. Provjeri minimum: barem 10 kriterija prihvaćanja, od kojih su barem 4 neuspješni slučajevi, i matricu ovlasti bez praznih ćelija. Poruke greške piši bez č, ć, ž, š, đ, jer će iz njih nastati kod. 

5. Commitaj: `E2: specifikacija, prva verzija` . 

6. Otvori **novi** razgovor s AI-jem (u istom razgovoru AI brani vlastiti tekst) i pošalji: 

Page 5 of 14 

Blockchain aplikacije — online grupa: upute za studente 

```
Ti si strogi recenzent specifikacija pametnih ugovora. Pročitaj specifikaciju
u nastavku
```

```
i pronađi:
```

`1. kontradikcije,` 

`2. rubne slučajeve koje nijedan kriterij prihvaćanja ne pokriva,` 

`3. načine na koje bi korisnik ili administrator mogao zloupotrijebiti pravila,` 

`4. kriterije koji nisu provjerljivi.` 

```
Za svaki nalaz navedi točan odjeljak i predloži konkretan kriterij
prihvaćanja.
```

```
Ne prepravljaj specifikaciju i ne hvali je.
[zalijepljen cijeli SPEC.md]
```

7. U `docs/DNEVNIK.md` napravi tablicu _Nalaz | Odluka (prihvaćeno / odbijeno) | Obrazloženje_ . Obradi barem 5 nalaza; barem jedan mora biti odbijen, s razlogom. 

8. Prihvaćene nalaze unesi u SPEC i commitaj ( `E2: kritika učitana` ). 

|Stavka|Mora biti u repozitoriju|Bodovi|
|---|---|---|
|Specifikacija|Sve odluke donesene ili zapisane kao otvorena<br>pitanja; matrica ovlasti bez praznih ćelija|2|
|Kriteriji|Barem 10 kriterija Zadano / Kada / Tada, od toga<br>barem 4 neuspješna, s točnom porukom greške|2|
|Kritika|Barem 5 nalaza AI kritičara s odlukom i<br>obrazloženjem, barem jedan odbijen|2|



**Predaja:** poveznica na repozitorij kad završiš etapu. Ako zapneš s odlukama o modulu, upiši ih u _Otvorena pitanja_ i pitaj na forumu. 

## Etapa 3: sučelje i token 

Prvi put pišeš kod, ali samo za token. Iz specifikacije izvedeš sučelje ugovora (popis funkcija bez implementacije), iz sučelja uz AI napišeš token, objaviš ga u Remix VM-u (simulirani blockchain u pregledniku, bez gasa i MetaMaska) i klikanjem provjeriš tri kriterija. Ovo je najteža etapa, pa je počni na vrijeme. Detalji su u skripti **Vježba 3** (Dio 4 i Dio 5). 

### **Sučelje** 

1. Zatraži od AI-ja sučelja: 

Page 6 of 14 

Blockchain aplikacije — online grupa: upute za studente 

```
Iz docs/SPEC.md napiši dva Solidity sučelja (interface) u datoteci
contracts/I[Naziv].sol za
```

```
pragma solidity ^0.8.24. Jedno neka bude I[Naziv]Token (token, uloge i
administracija), a drugo I[Naziv]Modul (modul po izboru). Uključi sve
funkcije i događaje iz specifikacije, s točnim
```

```
tipovima parametara, bez implementacije. Iznad svake funkcije napiši komentar
s ulogom
```

```
koja je smije pozvati i oznakama kriterija (npr. SPEC: K1, K3).
```

```
Ako za neku funkciju moraš nešto pretpostaviti jer nije u specifikaciji,
nemoj
```

```
pretpostavljati, nego mi postavi pitanje.
```

2. Svako pitanje koje AI postavi znači rupu u specifikaciji: odgovori i dopuni SPEC. 

3. Kopiraj sučelje u Remix, kompajliraj s verzijom 0.8.24 i ukloni sve greške i upozorenja. 

4. U SPEC-u popuni _Sljedivost_ : tablicu _Funkcija | Kriteriji_ . Svaki kriterij mora se pojaviti barem jednom; funkcija bez kriterija dobiva kriterij, a kriterij bez funkcije znači da funkcija nedostaje. 

5. Sučelje spremi u `contracts/` u svom repozitoriju i commitaj ( `E3: sucelje i sljedivost` ). 

### **Token** 

6. Zatraži od AI-ja ugovor tokena: 

```
Napiši ugovor contracts/[Naziv].sol za Solidity ^0.8.24 koji implementira
sučelje
```

```
I[Naziv]Token iz contracts/I[Naziv].sol. Koristi OpenZeppelin Contracts 5.x
(ERC20 i
Ownable, konstruktor Ownable(msg.sender)); importe piši kao
@openzeppelin/contracts/...
Drži se docs/SPEC.md: odluke o izdavanju, prenosivosti, decimalama i
ovlastima te točno
```

```
one poruke grešaka koje su u kriterijima, napisane bez č, ć, ž, š, đ. Ne
dodaj funkcije
kojih nema u sučelju. Modul (I[Naziv]Modul) zasad ne implementiraj. Ako nešto
nije u
specifikaciji, nemoj pretpostavljati, nego mi postavi pitanje.
```

7. Odgovori na pitanja AI-ja, pa u Remixu napravi `contracts/[Naziv].sol` pokraj sučelja i kompajliraj s 0.8.24. Greške i upozorenja možeš poslati AI-ju, ali svaki ispravak pročitaj prije nego ga prihvatiš. 

8. Pročitaj ugovor redak po redak. Iznad svake funkcije dopiši komentar s oznakom kriterija (npr. `// K1, K3` ). Funkciju koju ne znaš objasniti ili obriši ili dodaj kriterij u SPEC. 

Page 7 of 14 

Blockchain aplikacije — online grupa: upute za studente 

9. U **Deploy & Run Transactions** odaberi Environment **Remix VM** , u izborniku **Contract** odaberi ugovor tokena (ne sučelje) i klikni **Deploy** . Prvi račun je vlasnik. 

10. Odaberi tri kriterija o tokenu iz svog SPEC-a: jedan uspješan, jedan neuspješan koji se tiče ovlasti i jedan po izboru. Svaki klikni u Remixu; račune mijenjaj u izborniku **Account** , a tekst upiši u navodnicima. 

11. U `docs/DNEVNIK.md` napravi tablicu kao u primjeru i dodaj snimke zaslona konzole u `docs/slike/` . Svako odstupanje između očekivanog i dobivenog je nalaz: odluči je li 

kriv kod ili SPEC, ispravi ono što je kriv i zapiši to. 

|Kriterij|Što sam kliknuo|Očekivano|Dobiveno (poruka iz|
|---|---|---|---|
||||konzole)|
|K4|S drugog računa pozvao|Pada: "Nisi|Pada: "Nisi|
||`dodijeliBodove`|administrator"|administrator"|



12. Kopiraj token u `contracts/` i commitaj ( `E3: token` ), pa napravi `git push` . 

|Stavka|Mora biti u repozitoriju|Bodovi|
|---|---|---|
|Sučelja|Kompajliraju se bez upozorenja; sljedivost potpuna<br>u oba smjera|2|
|Token|Kompajlira se bez upozorenja; uz funkcije su oznake<br>kriterija|2|
|Provjera|Tri kriterija u tablici sa snimkama zaslona, barem<br>jedan neuspješni|2|



**Predaja:** poveznica na repozitorij kad završiš etapu. 

## Etapa 4: modul i testovi 

Implementiraš modul po izboru i za svaki kriterij prihvaćanja napišeš automatski test. Test pretvara kriterij _Zadano / Kada / Tada_ u kod koji se može pokrenuti, pa ti je dokaz da ugovor radi ono što piše u specifikaciji. 

1. **Postavi Hardhat 3.** U novoj mapi unutar repozitorija (ili u korijenu) pokreni `npx hardhat --init` i odaberi predložak s Mochom i ethers.js. Na pitanje o ESM-u odgovori da. Zatim: 

```
npm install --save-dev @openzeppelin/contracts
npx hardhat compile
```

Page 8 of 14 

Blockchain aplikacije — online grupa: upute za studente 

Mapu `contracts/` napuni sučeljima i tokenom iz etape 3. Hardhat 3 traži Node 22 ili 24. 

### 2. **Zatraži modul od AI-ja:** 

```
Napiši ugovor contracts/[Naziv]Modul.sol za Solidity ^0.8.24 koji
implementira I[Naziv]Modul
iz contracts/I[Naziv].sol. Modul s tokenom komunicira samo kroz sučelje
I[Naziv]Token, a
adresa tokena predaje se konstruktoru. Drži se docs/SPEC.md: odluke o modulu
i točne poruke
grešaka iz kriterija, bez č, ć, ž, š, đ. Ne dodaj funkcije kojih nema u
sučelju. Ako nešto
```

```
nije u specifikaciji, nemoj pretpostavljati, nego postavi pitanje.
```

3. Odgovori na pitanja AI-ja, kompajliraj ( `npx hardhat compile` ), pročitaj kod redak po redak i uz svaku funkciju dopiši oznake kriterija. 

4. **Napiši testove.** Za svaki kriterij modula i za svaki kriterij tokena iz etape 3 mora postojati barem jedan test u mapi `test/` . Ime testa počinje oznakom kriterija. Primjer u stilu Hardhata 3: 

```
import { expect } from "chai";
import { network } from "hardhat";
```

```
const { ethers } = await network.connect();
```

```
describe("BodoviUdruge", function () {
  let token, vlasnik, admin, clan, drugi;
```

```
  beforeEach(async function () {
    [vlasnik, admin, clan, drugi] = await ethers.getSigners();
    token = await ethers.deployContract("BodoviUdruge");
    await token.postaviAdministratora(admin.address, true);
  });
```

```
  it("K1: administrator dodijeli 10 bodova, saldo je 10, decimals je 0",
async function () {
```

```
    await token.connect(admin).dodijeliBodove(clan.address, 10, "Radionica");
    expect(await token.balanceOf(clan.address)).to.equal(10n);
    expect(await token.decimals()).to.equal(0n);
```

```
  });
```

```
  it("K4: racun koji nije administrator ne moze dodijeliti bodove", async
function () {
```

Page 9 of 14 

Blockchain aplikacije — online grupa: upute za studente 

```
    await expect(token.connect(drugi).dodijeliBodove(clan.address, 5, "x"))
      .to.be.revertedWith("Nisi administrator");
  });
```

```
});
```

Test pokreneš s `npx hardhat test` . AI često piše testove u starom stilu Hardhata 2 ( `require("hardhat")` i `ethers` uvezen izravno iz `hardhat` ). Zato mu u promptu napiši: _"Hardhat 3, ESM,_ `const { ethers } = await network.connect()` _, Mocha, ethers v6"_ i zalijepi primjer iznad. 

5. U SPEC-u proširi _Sljedivost_ : za svaki kriterij upiši ime testa koji ga provjerava. Kriterij bez testa je rupa; test bez kriterija je suvišan. 

6. U `docs/DNEVNIK.md` dodaj barem tri zapisa u kojima je AI pogriješio pri pisanju ugovora ili testova i što si ti ispravio. 

7. Commitaj ( `E4: modul i testovi` ) i napravi `git push` . 

|Stavka|Mora biti u repozitoriju|Bodovi|
|---|---|---|
|Modul|Kompajlira se i implementira svoje sučelje|2|
|Testovi|`npx hardhat test`prolazi; svaki kriterij ima barem<br>jedan test|2|
|Sljedivost|Tablica kriterij → test u SPEC-u; tri zapisa u<br>dnevniku o greškama AI-ja|2|



**Predaja:** poveznica na repozitorij kad završiš etapu. Ako Hardhat ne želi raditi, javi se na forum s ispisom greške. 

## Etapa 5: sučelje i objava na Sepoliji 

Objaviš ugovore na Sepoliji i napraviš Vue sučelje koje se spaja na MetaMask i poziva barem dvije funkcije tvojih ugovora. Sučelje ne mora biti lijepo, nego mora raditi i prikazivati poruke grešaka iz ugovora. 

1. **Objavi ugovore na Sepoliji.** U Remixu otvori ugovore, u MetaMasku odaberi Sepolia i u **Deploy & Run Transactions** postavi Environment na **Injected Provider - MetaMask** . Prvo objavi token, zatim modul (adresu tokena upiši kao argument konstruktora). Potvrdi transakcije u MetaMasku. Račun kojim objavljuješ postaje vlasnik; administratora postavi pozivom `postaviAdministratora` ili sličnom funkcijom iz svog tokena. 

Page 10 of 14 

Blockchain aplikacije — online grupa: upute za studente 

2. **Zapiši adrese i ABI.** Adrese tokena i modula zapiši u README, svaka s poveznicom na sepolia.etherscan.io. ABI (popis funkcija ugovora) kopiraj iz kartice **Solidity Compiler** u Remixu, gumb _ABI_ , ili iz mape `artifacts` u Hardhatu. 

3. **Napravi Vue projekt:** 

```
npm create vue@latest sucelje
cd sucelje
npm install
npm install ethers
npm run dev
```

Na pitanja odgovori: Router i Pinia da, ostalo ne. 

4. **Spoji MetaMask.** U Pinia storeu čuvaj adresu i grešku. Primjer s ethers v6: 

```
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { BrowserProvider, Contract } from 'ethers'
import { TOKEN_ADRESA, TOKEN_ABI } from '@/contracts'
export const useWalletStore = defineStore('wallet', () => {
  const adresa = ref('')
  const greska = ref('')
  let signer = null
  async function spoji() {
    greska.value = ''
    try {
      const provider = new BrowserProvider(window.ethereum)
      await provider.send('eth_requestAccounts', [])
      const mreza = await provider.getNetwork()
      if (mreza.chainId !== 11155111n) throw new Error('Prebaci MetaMask na
mrezu Sepolia')
      signer = await provider.getSigner()
      adresa.value = await signer.getAddress()
    } catch (e) {
      greska.value = e.shortMessage || e.message
    }
  }
  function token() {
    return new Contract(TOKEN_ADRESA, TOKEN_ABI, signer)
  }
  return { adresa, greska, spoji, token }
})
```

Page 11 of 14 

Blockchain aplikacije — online grupa: upute za studente 

5. **Pozovi funkcije.** Čitanje ne traži potpis: `const saldo = await token().balanceOf(adresa)` vraća `bigint` , pa ga prikaži s `saldo.toString()` . Pisanje traži potpis i čeka potvrdu: `const tx = await token().dodijeliBodove(adr, 10n, 'Radionica'); await tx.wait()` . Ako ugovor odbije transakciju, poruka je u `e.reason` ; prikaži je korisniku umjesto da ostane u konzoli. 

6. Barem jedan scenarij mora uspjeti i jedan mora pokazati odbijenu transakciju (npr. poziv s računa koji nije administrator). 

7. **Zaključi dnevnik i README.** U dnevniku mora biti barem 8 zapisa kroz semestar. U `README.md` napiši što aplikacija radi (3–5 rečenica), kako je pokrenuti ( `npm install` , `npm run dev` ), adrese ugovora s Etherscan poveznicama i kratku refleksiju (do 200 

riječi): što si naučio i što bi sljedeći put napravio drukčije. 

8. Commitaj ( `E5: sucelje i objava` ), napravi `git push` i označi stanje: 

```
git tag etapa-5
git push origin etapa-5
```

|Stavka|Mora biti u repozitoriju|Bodovi|
|---|---|---|
|Sučelje|Spaja se na MetaMask, poziva barem dvije funkcije,<br>prikazuje poruke grešaka|2|
|Objava|Adrese u README-u otvaraju se na Etherscanu i<br>imaju barem jednu transakciju iz sučelja|2|
|Dnevnik i README|Barem 8 zapisa u dnevniku; README s refleksijom|2|



**Predaja:** poveznica na repozitorij kad završiš etapu, a najkasnije do obrane. Nakon oznake `etapa-5` ništa se više ne mijenja; obrana se radi na tom stanju. 

## Obrana (četvrtak 10.12.) 

Obrana traje 10 minuta po studentu, preko poziva (Teams ili slično) s uključenom kamerom i dijeljenjem ekrana. Satnicu objavljujem na Merlinu prije obrane. 

1. **Prikaz (4 minute, 20 bodova).** Dijeliš ekran s repozitorijem na oznaci `etapa-5` . Pokazuješ jedan potpuni scenarij u sučeljem i jedan scenarij u kojem ugovor odbija transakciju te kratko objašnjavaš što je u ugovoru, što u sučeljem, a što izvan blockchaina. Navedi i jedan primjer u kojem je AI pogriješio. 

2. **Usmeni dio (6 minuta, 20 bodova).** Otvaram nasumičnu funkciju iz tvog koda i postavljam četiri pitanja. AI ne smiješ koristiti, a otvoren smije biti samo tvoj repozitorij. 

Pitanja su o tvom kodu, na primjer: 

Page 12 of 14 

Blockchain aplikacije — online grupa: upute za studente 

Što ova funkcija radi i koji je kriterij iz specifikacije pokriva? 

Tko je smije pozvati i gdje se to provjerava? 

Što se dogodi ako je pozoveš s vrijednošću 0 ili vrlo velikom vrijednošću? 

- Koji test dokazuje da radi? 

Kako bi se promijenio kod da se promijeni jedna odluka iz specifikacije? 

**Priprema.** Prije obrane prođi svoj kod funkciju po funkciju i uvjeri se da svaku možeš objasniti vlastitim riječima. Provjeri da se projekt pokreće s `npm install` i `npm run dev` , da imaš dovoljno Sepolia ETH-a za jednu transakciju i da MetaMask radi u pregledniku iz kojeg dijeliš ekran. 

## Česta pitanja i greške 

|Simptom|Uzrok i rješenje|
|---|---|
|Ne vidim mrežu Sepolia u MetaMasku|Nije uključen prikaz testnih mreža<br>(postavke, napredno)|
|Saldo je 0 iako je nastavnik poslao ETH|Odabrana je kriva mreža; prebaci na Sepoliju|
|Etherscan ne nalazi hash|Otvoren je mainnet Etherscan umjesto<br>sepolia.etherscan.io|
|AI odmah piše cijelu specifikaciju umjesto da<br>postavlja pitanja|U promptu nedostaje "jedno po jedno";<br>ponovi u novom razgovoru|
|AI kritičar samo hvali|Kritiku si pokrenuo u istom razgovoru ili u<br>promptu nema "ne hvali je"; otvori novi<br>razgovor|
|`Invalid character in string`|U poruci greške je č, ć, ž, š ili đ; napiši poruku<br>bez dijakritike|
|`Derived contract must override`<br>`function "balanceOf"`|Funkcija postoji i u ERC20 i u sučelju; treba<br>`override(ERC20, I<Naziv>Token)`|
|`Contract should be marked as abstract`|U ugovoru nedostaje funkcija iz sučelja;<br>usporedi popise|
|`Source "@openzeppelin/..." not found`|Provjeri put importa i internetsku vezu;<br>sučelje mora biti u istoj mapi uz<br>`import`<br>`"./I<Naziv>.sol"`|
|Deploy nudi sučelje umjesto ugovora|U izborniku Contract odaberi ugovor tokena;<br>sučelje se ne može objaviti|



Page 13 of 14 

Blockchain aplikacije — online grupa: upute za studente 

|Simptom|Uzrok i rješenje|
|---|---|
|Neuspješni kriterij o ovlastima ne pada, a<br>trebao bi|Poziv je poslan s računa vlasnika; promijeni<br>Account prije poziva|
|Hardhat test:<br>`ethers is undefined`ili<br>`require is not defined`|Test je napisan u stilu Hardhata 2. Treba<br>`import { network } from "hardhat"`i<br>`const { ethers } = await`<br>`network.connect()`|
|Hardhat javlja grešku o verziji Nodea|Instaliraj Node 22 ili 24 (LTS)|
|`window.ethereum`je<br>`undefined`|MetaMask nije instaliran ili je stranica<br>otvorena u pregledniku bez njega|
|Vue ispisuje<br>`BigInt`grešku ili<br>`[object`<br>`Object]`|ethers v6 vraća<br>`bigint`; prikaži s<br>`.toString()`|
|Transakcija dugo "visi"|Na Sepoliji su ponekad gužve; pričekaj<br>minutu prije ponavljanja|



**Pitanja** šalji na forum na Merlinu da odgovor vide svi. Uz pitanje uvijek priloži ispis greške i poveznicu na repozitorij. 

Page 14 of 14 

