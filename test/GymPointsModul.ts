import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.connect();
const { time } = networkHelpers;

const DAY = 24 * 60 * 60;
const ROK = 30 * DAY;

// Status kupnje (enum PurchaseStatus).
const KUPLJENA = 0n;
const PREUZETA = 1n;
const ISTEKLA = 2n;

// Promjena statusa u updateReward (F7).
const BEZ_PROMJENE = 0;
const AKTIVIRAJ = 1;
const DEAKTIVIRAJ = 2;

// Vrijeme (block.timestamp) bloka u kojem je transakcija izvršena.
async function blockTime(tx: any): Promise<number> {
  const receipt = await tx.wait();
  const block = await ethers.provider.getBlock(receipt.blockNumber);
  return block!.timestamp;
}

// Unix vrijeme za zadani datum u UTC-u (mjesec 1-12).
function utc(godina: number, mjesec: number, dan: number, sat = 12): number {
  return Date.UTC(godina, mjesec - 1, dan, sat) / 1000;
}

describe("GymPointsModul (nagradna trgovina)", function () {
  let token: any, modul: any;
  let vlasnik: any, admin: any, clan: any, clan2: any, drugi: any, novi: any;

  beforeEach(async function () {
    [vlasnik, admin, clan, clan2, drugi, novi] = await ethers.getSigners();
    token = await ethers.deployContract("GymPoints");
    modul = await ethers.deployContract("GymPointsModul", [await token.getAddress()]);
    await token.setModule(await modul.getAddress());
    await token.addAdmin(admin.address);
    await token.registerMember(clan.address);
    await token.registerMember(clan2.address);
  });

  // Izdaje bodove članu na "dani" uzastopnih dana (svaki dan po 10).
  async function dajBodove(primatelj: string, dani: number) {
    for (let i = 0; i < dani; i++) {
      await token.connect(admin).issuePoints(primatelj);
      await time.increase(DAY);
    }
  }

  // Vlasnik dodaje nagradu i vraća njezin identifikator.
  async function dodajNagradu(naziv: string, cijena: number, zaliha: number, clanarina = false) {
    const id = await modul.addReward.staticCall(naziv, cijena, zaliha, clanarina);
    await modul.addReward(naziv, cijena, zaliha, clanarina);
    return id;
  }

  // Član zamijeni bodove za nagradu i vraća kod kupnje (iz događaja RewardRedeemed)
  // i vrijeme kupnje.
  async function kupi(kupac: any, rewardId: bigint) {
    const tx = await modul.connect(kupac).redeem(rewardId);
    const receipt = await tx.wait();
    const dogadaj = receipt.logs
      .map((log: any) => modul.interface.parseLog(log))
      .find((d: any) => d?.name === "RewardRedeemed");
    const vrijeme = await blockTime(tx);
    return { kod: dogadaj.args.code as bigint, vrijeme };
  }

  // Trenutna kalendarska godina lanca (UTC).
  async function godinaLanca(): Promise<number> {
    return new Date((await time.latest()) * 1000).getUTCFullYear();
  }

  // ------------------------------------------------------------------
  // Zamjena (F12)
  // ------------------------------------------------------------------

  describe("Zamjena (F12)", function () {
    it("K8: uspjesna zamjena (30 bodova, cijena 20, zaliha 5)", async function () {
      await dajBodove(clan.address, 3);
      const id = await dodajNagradu("Kava", 20, 5);
      const prije = await token.totalSupply();

      const { kod, vrijeme } = await kupi(clan, id);

      expect(await token.balanceOf(clan.address)).to.equal(10n);
      expect(await token.totalSupply()).to.equal(prije - 20n);
      expect((await modul.getReward(id)).stock).to.equal(4n);
      const p = await modul.getPurchase(kod);
      expect(kod).to.equal(1n);
      expect(p.member).to.equal(clan.address);
      expect(p.status).to.equal(KUPLJENA);
      expect(p.expiresAt).to.equal(BigInt(vrijeme + ROK));
    });

    it("K9: premalo bodova (10 bodova, cijena 20)", async function () {
      await dajBodove(clan.address, 1);
      const id = await dodajNagradu("Kava", 20, 5);
      await expect(modul.connect(clan).redeem(id)).to.be.revertedWith(
        "Nedovoljno bodova za ovu nagradu",
      );
      expect(await token.balanceOf(clan.address)).to.equal(10n);
    });

    it("K10: nema zalihe", async function () {
      await dajBodove(clan.address, 2);
      const id = await dodajNagradu("Cokoladica", 10, 1);
      await kupi(clan, id);
      await expect(modul.connect(clan).redeem(id)).to.be.revertedWith("Nagrade nema na zalihi");
      expect(await token.balanceOf(clan.address)).to.equal(10n);
    });

    it("K11: deaktivirana nagrada nije dostupna", async function () {
      await dajBodove(clan.address, 1);
      const id = await dodajNagradu("Kava", 10, 5);
      await modul.updateReward(id, 0, 0, DEAKTIVIRAJ);
      await expect(modul.connect(clan).redeem(id)).to.be.revertedWith("Nagrada nije dostupna");
    });

    it("K12: druga clanarina u istoj kalendarskoj godini pada", async function () {
      await dajBodove(clan.address, 2);
      const id = await dodajNagradu("Clanarina", 10, 10, true);
      const godina = (await godinaLanca()) + 1;

      await time.setNextBlockTimestamp(utc(godina, 6, 1));
      await kupi(clan, id);
      await time.setNextBlockTimestamp(utc(godina, 11, 1));
      await expect(modul.connect(clan).redeem(id)).to.be.revertedWith(
        "Besplatna clanarina vec je iskoristena ove godine",
      );
    });

    it("K12: kupnja 31. prosinca ne sprjecava kupnju 1. sijecnja", async function () {
      await dajBodove(clan.address, 2);
      const id = await dodajNagradu("Clanarina", 10, 10, true);
      const godina = (await godinaLanca()) + 1;

      await time.setNextBlockTimestamp(utc(godina, 12, 31, 23));
      await kupi(clan, id);
      await time.setNextBlockTimestamp(utc(godina + 1, 1, 1, 0));
      await kupi(clan, id);
      expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K13: vise nagrada istog dana, spaljuje se zbroj cijena", async function () {
      await dajBodove(clan.address, 6); // 60 bodova
      const clanarina = await dodajNagradu("Clanarina", 30, 5, true);
      const kava = await dodajNagradu("Kava", 20, 5);
      const cokoladica = await dodajNagradu("Cokoladica", 10, 5);
      const prije = await token.totalSupply();

      await kupi(clan, clanarina);
      await kupi(clan, kava);
      await kupi(clan, cokoladica);

      expect(await token.balanceOf(clan.address)).to.equal(0n);
      expect(await token.totalSupply()).to.equal(prije - 60n);
    });
  });

  // ------------------------------------------------------------------
  // Preuzimanje (F13)
  // ------------------------------------------------------------------

  describe("Preuzimanje (F13)", function () {
    let id: bigint;

    beforeEach(async function () {
      await dajBodove(clan.address, 4);
      id = await dodajNagradu("Kava", 10, 10);
    });

    it("K14: administrator oznaci preuzimanje, status preuzeta, emitiran PurchaseCollected", async function () {
      const { kod } = await kupi(clan, id);
      await expect(modul.connect(admin).markCollected(kod, clan.address))
        .to.emit(modul, "PurchaseCollected")
        .withArgs(kod, clan.address, admin.address);
      expect((await modul.getPurchase(kod)).status).to.equal(PREUZETA);
    });

    it("K14: vlasnik oznaci preuzimanje", async function () {
      const { kod } = await kupi(clan, id);
      await expect(modul.markCollected(kod, clan.address))
        .to.emit(modul, "PurchaseCollected")
        .withArgs(kod, clan.address, vlasnik.address);
      expect((await modul.getPurchase(kod)).status).to.equal(PREUZETA);
    });

    it("K15: vec preuzet kod pada", async function () {
      const { kod } = await kupi(clan, id);
      await modul.connect(admin).markCollected(kod, clan.address);
      await expect(modul.connect(admin).markCollected(kod, clan.address)).to.be.revertedWith(
        "Kod je istekao ili je vec preuzet",
      );
    });

    it("K15: kod zapisan kao istekao pada", async function () {
      const { kod } = await kupi(clan, id);
      await time.increase(ROK);
      await modul.connect(admin).recordExpiry(kod);
      await expect(modul.connect(admin).markCollected(kod, clan.address)).to.be.revertedWith(
        "Kod je istekao ili je vec preuzet",
      );
    });

    it("K15: kupnja stara 31 dan bez zapisa isteka pada, status ostaje kupljena", async function () {
      const { kod } = await kupi(clan, id);
      await time.increase(31 * DAY);
      await expect(modul.connect(admin).markCollected(kod, clan.address)).to.be.revertedWith(
        "Kod je istekao ili je vec preuzet",
      );
      expect((await modul.getPurchase(kod)).status).to.equal(KUPLJENA);
    });

    it("K16: racun bez ovlasti ne moze oznaciti preuzimanje", async function () {
      const { kod } = await kupi(clan, id);
      await expect(modul.connect(drugi).markCollected(kod, clan.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju oznaciti preuzimanje",
      );
      await expect(modul.connect(clan).markCollected(kod, clan.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju oznaciti preuzimanje",
      );
      expect((await modul.getPurchase(kod)).status).to.equal(KUPLJENA);
    });

    it("K17: kod ne pripada navedenom clanu", async function () {
      const { kod } = await kupi(clan, id);
      await expect(modul.connect(admin).markCollected(kod, clan2.address)).to.be.revertedWith(
        "Kod ne pripada navedenom clanu",
      );
      expect((await modul.getPurchase(kod)).status).to.equal(KUPLJENA);
    });

    it("K35: preuzimanje u P + 30d - 1s uspijeva", async function () {
      const { kod, vrijeme } = await kupi(clan, id);
      await time.setNextBlockTimestamp(vrijeme + ROK - 1);
      await modul.connect(admin).markCollected(kod, clan.address);
      expect((await modul.getPurchase(kod)).status).to.equal(PREUZETA);
    });

    it("K35: u P + 30d preuzimanje pada, a zapis isteka uspijeva", async function () {
      const { kod, vrijeme } = await kupi(clan, id);
      await time.setNextBlockTimestamp(vrijeme + ROK);
      await expect(modul.connect(admin).markCollected(kod, clan.address)).to.be.revertedWith(
        "Kod je istekao ili je vec preuzet",
      );
      await modul.connect(admin).recordExpiry(kod);
      expect((await modul.getPurchase(kod)).status).to.equal(ISTEKLA);
    });
  });

  // ------------------------------------------------------------------
  // Istek (F14)
  // ------------------------------------------------------------------

  describe("Istek (F14)", function () {
    it("K18: istek vraca zalihu, bodovi se ne vracaju, clanarina ostaje iskoristena", async function () {
      await dajBodove(clan.address, 2);
      const id = await dodajNagradu("Clanarina", 10, 5, true);
      const godina = (await godinaLanca()) + 1;

      await time.setNextBlockTimestamp(utc(godina, 3, 1));
      const { kod } = await kupi(clan, id);
      await time.increase(ROK);
      await modul.connect(admin).recordExpiry(kod);

      expect((await modul.getPurchase(kod)).status).to.equal(ISTEKLA);
      expect((await modul.getReward(id)).stock).to.equal(5n);
      expect(await token.balanceOf(clan.address)).to.equal(10n);
      await expect(modul.connect(clan).redeem(id)).to.be.revertedWith(
        "Besplatna clanarina vec je iskoristena ove godine",
      );
    });

    it("K19: neispravni i neovlasteni pozivi F14, zaliha se ne mijenja", async function () {
      await dajBodove(clan.address, 3);
      const id = await dodajNagradu("Kava", 10, 5);
      const preuzeta = (await kupi(clan, id)).kod;
      await modul.connect(admin).markCollected(preuzeta, clan.address);
      const poruka = "Kupnja nije istekla ili je vec obradena";
      const Z = (await modul.getReward(id)).stock;

      await expect(modul.connect(admin).recordExpiry(preuzeta)).to.be.revertedWith(poruka);
      expect((await modul.getReward(id)).stock).to.equal(Z);

      const mlada = (await kupi(clan, id)).kod;
      await time.increase(29 * DAY);
      await expect(modul.connect(admin).recordExpiry(mlada)).to.be.revertedWith(poruka);

      await time.increase(DAY);
      await expect(modul.connect(drugi).recordExpiry(mlada)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju zabiljeziti istek",
      );
      await modul.recordExpiry(mlada);
      const zaliha = (await modul.getReward(id)).stock;
      await expect(modul.connect(admin).recordExpiry(mlada)).to.be.revertedWith(poruka);
      expect((await modul.getReward(id)).stock).to.equal(zaliha);
    });
  });

  // ------------------------------------------------------------------
  // Upravljanje nagradama (F6, F7)
  // ------------------------------------------------------------------

  describe("Upravljanje nagradama (F6, F7)", function () {
    it("K20: nova cijena vrijedi samo za buduce kupnje", async function () {
      await dajBodove(clan.address, 4);
      const id = await dodajNagradu("Kava", 20, 5);
      const { kod } = await kupi(clan, id);

      await modul.updateReward(id, 15, 0, BEZ_PROMJENE);
      expect((await modul.getPurchase(kod)).pricePaid).to.equal(20n);
      await kupi(clan, id);
      expect(await token.balanceOf(clan.address)).to.equal(5n);
    });

    it("K21: kupnja deaktivirane nagrade ostaje preuzimljiva", async function () {
      await dajBodove(clan.address, 1);
      const id = await dodajNagradu("Kava", 10, 5);
      const { kod } = await kupi(clan, id);
      await modul.updateReward(id, 0, 0, DEAKTIVIRAJ);

      await modul.connect(admin).markCollected(kod, clan.address);
      expect((await modul.getPurchase(kod)).status).to.equal(PREUZETA);
    });

    it("K21: istek kupnje deaktivirane nagrade vraca zalihu", async function () {
      await dajBodove(clan.address, 1);
      const id = await dodajNagradu("Kava", 10, 5);
      const { kod } = await kupi(clan, id);
      await modul.updateReward(id, 0, 0, DEAKTIVIRAJ);
      await time.increase(ROK);

      await modul.connect(admin).recordExpiry(kod);
      const nagrada = await modul.getReward(id);
      expect(nagrada.stock).to.equal(5n);
      expect(nagrada.active).to.equal(false);
    });

    it("K22: samo vlasnik dodaje i mijenja nagrade", async function () {
      const id = await dodajNagradu("Kava", 10, 5);
      const poruka = "Samo vlasnik smije obaviti ovu radnju";
      await expect(modul.connect(admin).addReward("Voda", 5, 5, false)).to.be.revertedWith(poruka);
      await expect(modul.connect(drugi).addReward("Voda", 5, 5, false)).to.be.revertedWith(poruka);
      await expect(modul.connect(admin).updateReward(id, 15, 0, BEZ_PROMJENE)).to.be.revertedWith(poruka);
      expect(await modul.rewardCount()).to.equal(1n);
    });

    it("K23: izmjena nagrada nije blokirana tijekom prijenosa vlasnistva", async function () {
      const id = await dodajNagradu("Kava", 10, 5);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);

      await modul.addReward("Voda", 5, 5, false);
      await modul.updateReward(id, 15, 0, BEZ_PROMJENE);
      expect(await modul.rewardCount()).to.equal(2n);
      expect((await modul.getReward(id)).price).to.equal(15n);
    });

    it("K25: nevaljani ulazi za F6", async function () {
      await expect(modul.addReward("", 10, 5, false)).to.be.revertedWith(
        "Naziv nagrade ne smije biti prazan",
      );
      await expect(modul.addReward("Kava", 0, 5, false)).to.be.revertedWith(
        "Cijena mora biti veca od nule",
      );
      await expect(modul.addReward("Kava", 10, 0, false)).to.be.revertedWith(
        "Pocetna zaliha mora biti veca od nule",
      );
      expect(await modul.rewardCount()).to.equal(0n);
    });

    it("K25: F7 s cijenom 0 i kolicinom 5 ne mijenja cijenu, zaliha +5", async function () {
      const id = await dodajNagradu("Kava", 10, 5);
      await modul.updateReward(id, 0, 5, BEZ_PROMJENE);
      const nagrada = await modul.getReward(id);
      expect(nagrada.price).to.equal(10n);
      expect(nagrada.stock).to.equal(10n);
    });

    it("K25: nepostojeca nagrada (F7, F12) i nepostojeci kod (F13, F14)", async function () {
      await expect(modul.updateReward(0, 10, 0, BEZ_PROMJENE)).to.be.revertedWith("Nagrada ne postoji");
      await expect(modul.connect(clan).redeem(0)).to.be.revertedWith("Nagrada ne postoji");
      await expect(modul.connect(admin).markCollected(1, clan.address)).to.be.revertedWith(
        "Kod ne postoji",
      );
      await expect(modul.recordExpiry(1)).to.be.revertedWith("Kod ne postoji");
      await expect(modul.connect(admin).markCollected(0, clan.address)).to.be.revertedWith(
        "Kod ne postoji",
      );
    });

    it("K47: deaktivirana nagrada se rucno aktivira i zamjena uspijeva", async function () {
      await dajBodove(clan.address, 1);
      const id = await dodajNagradu("Cokoladica", 10, 5);
      await modul.updateReward(id, 0, 0, DEAKTIVIRAJ);

      await modul.updateReward(id, 0, 0, AKTIVIRAJ);
      expect((await modul.getReward(id)).active).to.equal(true);
      await kupi(clan, id);
      expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K47: dodavanje zalihe ne aktivira deaktiviranu nagradu", async function () {
      const id = await dodajNagradu("Cokoladica", 10, 5);
      await modul.updateReward(id, 0, 0, DEAKTIVIRAJ);
      await modul.updateReward(id, 0, 50, BEZ_PROMJENE);
      const nagrada = await modul.getReward(id);
      expect(nagrada.stock).to.equal(55n);
      expect(nagrada.active).to.equal(false);
    });

    it("K48: nevaljane izmjene nagrade (0/0/0, status 3) i aktivacija aktivne", async function () {
      const id = await dodajNagradu("Kava", 10, 5);
      await expect(modul.updateReward(id, 0, 0, BEZ_PROMJENE)).to.be.revertedWith(
        "Nema promjene za nagradu",
      );
      await expect(modul.updateReward(id, 0, 0, 3)).to.be.revertedWith("Nevaljana promjena statusa");

      await modul.updateReward(id, 0, 0, AKTIVIRAJ);
      const nagrada = await modul.getReward(id);
      expect(nagrada.price).to.equal(10n);
      expect(nagrada.stock).to.equal(5n);
      expect(nagrada.active).to.equal(true);
    });
  });

  // ------------------------------------------------------------------
  // Čitanje (F15) i događaji (K50)
  // ------------------------------------------------------------------

  describe("Citanje i dogadaji (F15)", function () {
    it("K36: pocetno stanje modula", async function () {
      expect(await modul.token()).to.equal(await token.getAddress());
      expect(await modul.rewardCount()).to.equal(0n);
      await expect(modul.getReward(0)).to.be.revertedWith("Nagrada ne postoji");
      await expect(modul.getPurchase(1)).to.be.revertedWith("Kod ne postoji");
    });

    it("K36: getReward i getPurchase nakon dodavanja nagrade i zamjene", async function () {
      await dajBodove(clan.address, 3);
      const R = await dodajNagradu("Kava", 20, 5);
      const { kod: C } = await kupi(clan, R);

      expect(await modul.rewardCount()).to.equal(1n);
      const nagrada = await modul.getReward(R);
      expect(nagrada.name).to.equal("Kava");
      expect(nagrada.price).to.equal(20n);
      expect(nagrada.stock).to.equal(4n);
      expect(nagrada.active).to.equal(true);
      expect(nagrada.isMembership).to.equal(false);

      const p = await modul.getPurchase(C);
      expect(p.member).to.equal(clan.address);
      expect(p.rewardId).to.equal(R);
      expect(p.pricePaid).to.equal(20n);
      expect(p.expiresAt).to.equal(p.purchasedAt + BigInt(ROK));
      expect(p.status).to.equal(KUPLJENA);
    });

    it("K50: dogadaji RewardAdded, RewardUpdated, RewardRedeemed, PurchaseExpired", async function () {
      await dajBodove(clan.address, 2);
      await expect(modul.addReward("Kava", 20, 5, false))
        .to.emit(modul, "RewardAdded")
        .withArgs(0, "Kava", 20, 5, false);
      await expect(modul.updateReward(0, 15, 2, DEAKTIVIRAJ))
        .to.emit(modul, "RewardUpdated")
        .withArgs(0, 15, 7, false);

      await modul.updateReward(0, 0, 0, AKTIVIRAJ);
      await expect(modul.connect(clan).redeem(0))
        .to.emit(modul, "RewardRedeemed")
        .withArgs(clan.address, 1, 0);

      await time.increase(ROK);
      await expect(modul.connect(admin).recordExpiry(1))
        .to.emit(modul, "PurchaseExpired")
        .withArgs(1, clan.address, admin.address);
    });
  });
});
