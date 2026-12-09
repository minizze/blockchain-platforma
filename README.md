# Naziv projekta: GymPoints

Autor: Mario Horvat

JMBAG: 0016149278

Oblik: Online

Aplikacija za teretanu koja članovima dodjeljuje bodove za dolaske i omogućuje razmjenu za nagrade


## Što aplikacija radi

Aplikacija je zamisljena kao program vjernosti za clanove teretane SamoJako. Clanovi svojim dolascima skupljaju bodove koje kasnije mogu razmjeniti za nagrade koje vlasnik nudi. Vlasnik aplikacije ima ovlasti da dodaje i mice administratore, oni su ubiti djelatnici koji rade na recepciji. Administratori izdaju nagrade clanovima koji su kupili nagrade.


## Pokretanje

```bash
cd sucelje
npm install
npm run dev
```

Sučelje se otvara na `http://localhost:5173`.

Potrebno je:
- preglednik s ekstenzijom **MetaMask** (samo sa službene stranice metamask.io);
- u MetaMasku odabrana mreža **Sepolia** (chainId 11155111); na drugoj mreži sučelje javlja "Prebaci MetaMask na mrezu Sepolia";
- malo Sepolia ETH-a na računu za plaćanje gasa (čitanje podataka je besplatno, a svaka radnja koja mijenja stanje traži potvrdu u MetaMasku).

Uloge se određuju adresom spojenog računa: vlasnik je račun koji je objavio ugovore, administratora dodaje vlasnik, a člana evidentira vlasnik ili administrator.


## Okolina

node -v
v26.14.0

git --version
git version 2.56.0

## Adrese ugovora (Sepolia)

| Ugovor | Adresa |
|---|---|
| Token `GymPoints` (Jacina, JCN) | [`0x5dE9B5b27E738da83fa5c89b52a75b4a56BC23e8`](https://sepolia.etherscan.io/address/0x5dE9B5b27E738da83fa5c89b52a75b4a56BC23e8) |
| Modul `GymPointsModul` (nagradna trgovina) | [`0xC8131892208268F821A15A44DBB9f6109587D00B`](https://sepolia.etherscan.io/address/0xC8131892208268F821A15A44DBB9f6109587D00B) |

## Refleksija

Izradom ove aplikacije stekao sam znanja i vjestine koje su mi omogucile da imam drugaciji pogled na svijet blockhaina koji do sada nisam imao. Zadovoljan sam projektom te mislim da ce mi iskustvo izrade ovog projekta dobro doci u daljnjem razvoju. Isto tako stekao sam nova znanja sto se tice rada sa AI alatima, nove tehnike koje cu definitivno u buducnosti koristiti, prvenstveno radi lakseg i brzeg razvoja, isto tako i moje organiziranosti samog projekta.
