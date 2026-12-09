import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.connect();
const { time } = networkHelpers;

const DAY = 24 * 60 * 60;
const HOUR = 60 * 60;
const ZERO = ethers.ZeroAddress;

// Vrijeme (block.timestamp) bloka u kojem je transakcija izvršena.
async function blockTime(tx: any): Promise<number> {
  const receipt = await tx.wait();
  const block = await ethers.provider.getBlock(receipt.blockNumber);
  return block!.timestamp;
}

describe("GymPoints (token)", function () {
  let token: any;
  let vlasnik: any, admin: any, admin2: any, admin3: any, admin4: any;
  let clan: any, drugi: any, novi: any, modul: any;
  let tokenAdresa: string;

  beforeEach(async function () {
    [vlasnik, admin, admin2, admin3, admin4, clan, drugi, novi, modul] = await ethers.getSigners();
    token = await ethers.deployContract("GymPoints");
    tokenAdresa = await token.getAddress();
  });

  // Izdaje bodove članu na "dani" uzastopnih dana (svaki dan po 10).
  async function dajBodove(izdavatelj: any, primatelj: string, dani: number) {
    for (let i = 0; i < dani; i++) {
      await token.connect(izdavatelj).issuePoints(primatelj);
      await time.increase(DAY);
    }
  }

  // ------------------------------------------------------------------
  // Izdavanje bodova (F1)
  // ------------------------------------------------------------------

  describe("Izdavanje bodova (F1)", function () {
    beforeEach(async function () {
      await token.addAdmin(admin.address);
      await token.registerMember(clan.address);
    });

    it("K1: administrator izda clanu bodove, stanje je 10, totalSupply +10, emitiran PointsIssued", async function () {
      const prije = await token.totalSupply();
      const tx = await token.connect(admin).issuePoints(clan.address);
      const dan = Math.floor((await blockTime(tx)) / DAY);

      await expect(tx).to.emit(token, "PointsIssued").withArgs(admin.address, clan.address, dan);
      expect(await token.balanceOf(clan.address)).to.equal(10n);
      expect(await token.totalSupply()).to.equal(prije + 10n);
      expect(await token.decimals()).to.equal(0n);
    });

    it("K2: drugo izdavanje istom clanu istog dana pada, stanje ostaje 10", async function () {
      await token.connect(admin).issuePoints(clan.address);
      await expect(token.issuePoints(clan.address)).to.be.revertedWith(
        "Dnevni limit od 10 bodova je dosegnut",
      );
      expect(await token.balanceOf(clan.address)).to.equal(10n);
    });

    it("K2: idući dan (UTC) izdavanje opet uspijeva", async function () {
      await token.connect(admin).issuePoints(clan.address);
      await time.increase(DAY);
      await token.connect(admin).issuePoints(clan.address);
      expect(await token.balanceOf(clan.address)).to.equal(20n);
    });

    it("K2: granica dana u ponoc UTC (23:59:59 pada, 00:00:00 uspijeva)", async function () {
      // Početak sljedećeg dana (UTC) nakon zadnjeg bloka.
      const D = (Math.floor((await time.latest()) / DAY) + 1) * DAY;

      await time.setNextBlockTimestamp(D + 12 * HOUR);
      await token.connect(admin).issuePoints(clan.address);

      await time.setNextBlockTimestamp(D + DAY - 1);
      await expect(token.connect(admin).issuePoints(clan.address)).to.be.revertedWith(
        "Dnevni limit od 10 bodova je dosegnut",
      );
      expect(await token.balanceOf(clan.address)).to.equal(10n);

      await time.setNextBlockTimestamp(D + DAY);
      await token.connect(admin).issuePoints(clan.address);
      expect(await token.balanceOf(clan.address)).to.equal(20n);
    });

    it("K3: racun bez ovlasti ne moze izdati bodove", async function () {
      await expect(token.connect(drugi).issuePoints(clan.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju izdavati bodove",
      );
      expect(await token.balanceOf(clan.address)).to.equal(0n);
    });

    it("K6: administrator i vlasnik ne mogu izdati bodove sami sebi", async function () {
      await token.registerMember(admin.address);
      await token.connect(admin).registerMember(vlasnik.address);
      const prije = await token.totalSupply();

      await expect(token.connect(admin).issuePoints(admin.address)).to.be.revertedWith(
        "Bodove nije dozvoljeno izdavati samome sebi",
      );
      await expect(token.issuePoints(vlasnik.address)).to.be.revertedWith(
        "Bodove nije dozvoljeno izdavati samome sebi",
      );
      expect(await token.balanceOf(admin.address)).to.equal(0n);
      expect(await token.totalSupply()).to.equal(prije);
    });

    it("K7: izdavanje na nultu adresu ili adresu ugovora pada", async function () {
      await expect(token.connect(admin).issuePoints(ZERO)).to.be.revertedWith(
        "Bodove nije moguce izdati na ovu adresu",
      );
      await expect(token.connect(admin).issuePoints(tokenAdresa)).to.be.revertedWith(
        "Bodove nije moguce izdati na ovu adresu",
      );
      expect(await token.totalSupply()).to.equal(0n);
    });

    it("K40: izdavanje neevidentiranoj adresi pada, stanje i totalSupply nepromijenjeni", async function () {
      await expect(token.connect(admin).issuePoints(drugi.address)).to.be.revertedWith(
        "Clan nije evidentiran",
      );
      expect(await token.balanceOf(drugi.address)).to.equal(0n);
      expect(await token.totalSupply()).to.equal(0n);
    });
  });

  // ------------------------------------------------------------------
  // Zabranjene funkcije (F2, F3, F17)
  // ------------------------------------------------------------------

  describe("Zabranjene funkcije (F2, F3, F17)", function () {
    beforeEach(async function () {
      await token.registerMember(clan.address);
      await token.issuePoints(clan.address);
    });

    it("K4: transfer, transferFrom i approve uvijek padaju, stanja ostaju ista", async function () {
      const poruka = "Bodove nije dozvoljeno prenositi na druge clanove";
      await expect(token.connect(clan).transfer(drugi.address, 5)).to.be.revertedWith(poruka);
      await expect(token.connect(clan).approve(drugi.address, 5)).to.be.revertedWith(poruka);
      await expect(
        token.connect(drugi).transferFrom(clan.address, drugi.address, 5),
      ).to.be.revertedWith(poruka);
      await expect(token.transfer(drugi.address, 0)).to.be.revertedWith(poruka);

      expect(await token.balanceOf(clan.address)).to.equal(10n);
      expect(await token.balanceOf(drugi.address)).to.equal(0n);
      expect(await token.totalSupply()).to.equal(10n);
      expect(await token.allowance(clan.address, drugi.address)).to.equal(0n);
    });

    it("K5: izravno spaljivanje (burn) uvijek pada", async function () {
      await expect(token.connect(clan).burn(5)).to.be.revertedWith(
        "Bodove nije moguce izravno potrositi",
      );
      await expect(token.burn(0)).to.be.revertedWith("Bodove nije moguce izravno potrositi");
      expect(await token.balanceOf(clan.address)).to.equal(10n);
    });

    it("K37: transferOwnership i renounceOwnership padaju za vlasnika i ostale", async function () {
      const poruka = "Vlasnistvo se prenosi samo preko prijenosa vlasnistva";
      await expect(token.transferOwnership(novi.address)).to.be.revertedWith(poruka);
      await expect(token.renounceOwnership()).to.be.revertedWith(poruka);
      await expect(token.connect(drugi).transferOwnership(drugi.address)).to.be.revertedWith(poruka);
      await expect(token.connect(drugi).renounceOwnership()).to.be.revertedWith(poruka);
      expect(await token.owner()).to.equal(vlasnik.address);
    });
  });

  // ------------------------------------------------------------------
  // Administracija (F4, F5)
  // ------------------------------------------------------------------

  describe("Administracija (F4, F5)", function () {
    it("K22: administrator ne moze dodati ni ukloniti administratora ni vlasnika", async function () {
      await token.addAdmin(admin.address);
      await token.addAdmin(admin2.address);
      const poruka = "Samo vlasnik smije obaviti ovu radnju";

      await expect(token.connect(admin).addAdmin(drugi.address)).to.be.revertedWith(poruka);
      await expect(token.connect(admin).removeAdmin(admin2.address)).to.be.revertedWith(poruka);
      await expect(token.connect(admin).removeAdmin(vlasnik.address)).to.be.revertedWith(poruka);
      await expect(token.connect(drugi).addAdmin(drugi.address)).to.be.revertedWith(poruka);
      expect(await token.isAdmin(admin2.address)).to.equal(true);
    });

    it("K23: dok je prijenos u tijeku, F4 i F5 su blokirani (ovlast se provjerava prva)", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);

      const blokada = "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku";
      await expect(token.addAdmin(drugi.address)).to.be.revertedWith(blokada);
      await expect(token.removeAdmin(admin.address)).to.be.revertedWith(blokada);
      await expect(token.connect(admin).addAdmin(drugi.address)).to.be.revertedWith(
        "Samo vlasnik smije obaviti ovu radnju",
      );
    });

    it("K24: nevaljani ulazi za F4 i F5", async function () {
      await expect(token.addAdmin(ZERO)).to.be.revertedWith("Adresa nije valjana za ovu radnju");
      await expect(token.addAdmin(tokenAdresa)).to.be.revertedWith("Adresa nije valjana za ovu radnju");
      await expect(token.addAdmin(vlasnik.address)).to.be.revertedWith("Vlasnik ne moze biti administrator");
      await token.addAdmin(admin.address);
      await expect(token.addAdmin(admin.address)).to.be.revertedWith("Adresa je vec administrator");
      await expect(token.removeAdmin(drugi.address)).to.be.revertedWith("Adresa nije administrator");
    });

    it("K43: AdminAdded i AdminRemoved se emitiraju, isAdmin se mijenja", async function () {
      await expect(token.addAdmin(admin.address)).to.emit(token, "AdminAdded").withArgs(admin.address);
      expect(await token.isAdmin(admin.address)).to.equal(true);
      await expect(token.removeAdmin(admin.address))
        .to.emit(token, "AdminRemoved")
        .withArgs(admin.address);
      expect(await token.isAdmin(admin.address)).to.equal(false);
    });

    it("K43: otkazivanje prijenosa emitira OwnershipTransferCancelled(N, T)", async function () {
      await token.initiateOwnershipTransfer(novi.address);
      const tx = await token.cancelOwnershipTransfer();
      const T = await blockTime(tx);
      await expect(tx).to.emit(token, "OwnershipTransferCancelled").withArgs(novi.address, T);
    });
  });

  // ------------------------------------------------------------------
  // Evidencija članova (F16)
  // ------------------------------------------------------------------

  describe("Evidencija clanova (F16)", function () {
    beforeEach(async function () {
      await token.addAdmin(admin.address);
      await token.addAdmin(admin2.address);
    });

    it("K38: vlasnik evidentira clana, isMember je true, emitiran MemberRegistered", async function () {
      expect(await token.isMember(clan.address)).to.equal(false);
      await expect(token.registerMember(clan.address))
        .to.emit(token, "MemberRegistered")
        .withArgs(clan.address, vlasnik.address);
      expect(await token.isMember(clan.address)).to.equal(true);
    });

    it("K38: drugi administrator evidentira administratora kao clana", async function () {
      await expect(token.connect(admin2).registerMember(admin.address))
        .to.emit(token, "MemberRegistered")
        .withArgs(admin.address, admin2.address);
      expect(await token.isMember(admin.address)).to.equal(true);
    });

    it("K39: neuspjesna evidencija (ovlast, adresa, samoevidencija, vec evidentiran)", async function () {
      await expect(token.connect(drugi).registerMember(clan.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju evidentirati clanove",
      );
      expect(await token.isMember(clan.address)).to.equal(false);

      await expect(token.connect(admin).registerMember(ZERO)).to.be.revertedWith(
        "Adresa nije valjana za ovu radnju",
      );
      await expect(token.connect(admin).registerMember(tokenAdresa)).to.be.revertedWith(
        "Adresa nije valjana za ovu radnju",
      );

      await expect(token.connect(admin).registerMember(admin.address)).to.be.revertedWith(
        "Nije dozvoljeno evidentirati samoga sebe",
      );
      await expect(token.registerMember(vlasnik.address)).to.be.revertedWith(
        "Nije dozvoljeno evidentirati samoga sebe",
      );
      expect(await token.isMember(admin.address)).to.equal(false);

      await token.connect(admin).registerMember(clan.address);
      await expect(token.connect(admin).registerMember(clan.address)).to.be.revertedWith(
        "Clan je vec evidentiran",
      );
      expect(await token.isMember(clan.address)).to.equal(true);
    });
  });

  // ------------------------------------------------------------------
  // Prijenos vlasništva (F8–F11)
  // ------------------------------------------------------------------

  describe("Prijenos vlasnistva (F8-F11)", function () {
    it("K26: vecina (2 od 3) prihvati prijenos, stari vlasnik postaje administrator", async function () {
      await token.addAdmin(admin.address);
      await token.addAdmin(admin2.address);
      await token.addAdmin(admin3.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.connect(admin2).approveOwnershipTransfer();
      await time.increase(DAY);

      await expect(token.connect(novi).acceptOwnershipTransfer())
        .to.emit(token, "OwnershipTransferAccepted")
        .withArgs(vlasnik.address, novi.address);
      expect(await token.owner()).to.equal(novi.address);
      expect(await token.isAdmin(vlasnik.address)).to.equal(true);
      for (const a of [admin, admin2, admin3]) {
        expect(await token.isAdmin(a.address)).to.equal(true);
      }
      // Prijenos više nije u tijeku: novi vlasnik smije dodavati administratore.
      await token.connect(novi).addAdmin(drugi.address);
      expect(await token.isAdmin(drugi.address)).to.equal(true);

      // Suglasnosti su obrisane: u novom prijenosu admin2 ponovno daje suglasnost.
      await token.connect(novi).initiateOwnershipTransfer(admin4.address);
      await expect(token.connect(admin2).approveOwnershipTransfer())
        .to.emit(token, "OwnershipTransferApproved")
        .withArgs(admin2.address);
    });

    it("K26: novi vlasnik koji je bio administrator uklanja se iz skupa administratora", async function () {
      for (const a of [admin, admin2, admin3, novi]) await token.addAdmin(a.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.connect(admin2).approveOwnershipTransfer();
      await token.connect(admin3).approveOwnershipTransfer();
      await time.increase(DAY);

      await expect(token.connect(novi).acceptOwnershipTransfer())
        .to.emit(token, "AdminRemoved")
        .withArgs(novi.address);
      expect(await token.isAdmin(novi.address)).to.equal(false);
      for (const a of [vlasnik, admin, admin2, admin3]) {
        expect(await token.isAdmin(a.address)).to.equal(true);
      }

      // Sljedeći prijenos ne traži suglasnost od N: N više nije administrator.
      await token.connect(novi).initiateOwnershipTransfer(drugi.address);
      await expect(token.connect(novi).approveOwnershipTransfer()).to.be.revertedWith(
        "Samo administrator smije dati suglasnost",
      );
    });

    it("K27: bez vecine prihvacanje pada (2 suglasnosti od 5)", async function () {
      for (const a of [admin, admin2, admin3, admin4, drugi]) await token.addAdmin(a.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.connect(admin2).approveOwnershipTransfer();
      await time.increase(DAY + HOUR);

      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
      expect(await token.owner()).to.equal(vlasnik.address);
    });

    it("K27: nakon 7 dana prihvacanje pada iako je vecina suglasna", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await time.increase(7 * DAY);

      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
    });

    it("K28: prerano prihvacanje i prihvacanje s krive adrese padaju", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);

      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva jos nije moguce prihvatiti",
      );
      await time.increase(DAY + HOUR);
      await expect(token.connect(drugi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Samo imenovani novi vlasnik smije prihvatiti prijenos",
      );
    });

    it("K29: vlasnik otkaze prijenos, prijenos vise nije u tijeku", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.cancelOwnershipTransfer();

      await token.addAdmin(admin2.address);
      expect(await token.isAdmin(admin2.address)).to.equal(true);
      await time.increase(DAY);
      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
    });

    it("K30: novi prijenos prije T + 7 dana pada, u T + 7 dana uspijeva", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      const T = await blockTime(await token.cancelOwnershipTransfer());

      await time.setNextBlockTimestamp(T + 7 * DAY - 1);
      await expect(token.connect(admin).initiateOwnershipTransfer(novi.address)).to.be.revertedWith(
        "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja",
      );

      await time.setNextBlockTimestamp(T + 7 * DAY);
      await expect(token.connect(admin).initiateOwnershipTransfer(novi.address)).to.emit(
        token,
        "OwnershipTransferInitiated",
      );
    });

    it("K31: nakon otkazivanja vlasnik odmah uklanja administratora koji je pokrenuo prijenos", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.cancelOwnershipTransfer();
      await token.removeAdmin(admin.address);

      expect(await token.isAdmin(admin.address)).to.equal(false);
      await expect(token.connect(admin).initiateOwnershipTransfer(novi.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva",
      );
    });

    it("K32: istekao prijenos ne blokira dodavanje i uklanjanje administratora", async function () {
      await token.addAdmin(admin.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await time.increase(7 * DAY);

      await token.addAdmin(admin2.address);
      await token.removeAdmin(admin.address);
      expect(await token.isAdmin(admin2.address)).to.equal(true);
      expect(await token.isAdmin(admin.address)).to.equal(false);
    });

    it("K33: novi prijenos nakon isteka ne nasljeduje stare suglasnosti", async function () {
      for (const a of [admin, admin2, admin3]) await token.addAdmin(a.address);
      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await token.connect(admin2).approveOwnershipTransfer();
      await time.increase(7 * DAY);

      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await time.increase(DAY);
      // Samo 1 suglasnost (admin), 1 * 2 nije veće od 3.
      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
      // Stara suglasnost admin2 ne vrijedi: nova se bilježi i emitira događaj.
      await expect(token.connect(admin2).approveOwnershipTransfer())
        .to.emit(token, "OwnershipTransferApproved")
        .withArgs(admin2.address);
      await token.connect(novi).acceptOwnershipTransfer();
      expect(await token.owner()).to.equal(novi.address);
    });

    it("K34: neovlasteni i neispravni pozivi F8, F9, F11", async function () {
      await token.addAdmin(admin.address);
      await token.addAdmin(admin2.address);

      await expect(token.connect(drugi).initiateOwnershipTransfer(novi.address)).to.be.revertedWith(
        "Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva",
      );
      await expect(token.connect(admin).approveOwnershipTransfer()).to.be.revertedWith(
        "Nema prijenosa u tijeku",
      );

      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await expect(token.connect(admin2).initiateOwnershipTransfer(novi.address)).to.be.revertedWith(
        "Prijenos vlasnistva je vec u tijeku",
      );
      await expect(token.connect(drugi).approveOwnershipTransfer()).to.be.revertedWith(
        "Samo administrator smije dati suglasnost",
      );
      // Ponovljena suglasnost ne pada i ne emitira događaj.
      await expect(token.connect(admin).approveOwnershipTransfer()).not.to.emit(
        token,
        "OwnershipTransferApproved",
      );
      await expect(token.connect(admin).cancelOwnershipTransfer()).to.be.revertedWith(
        "Samo vlasnik smije obaviti ovu radnju",
      );
    });

    it("K35: granice odgode od 24 sata (S + 24h - 1s pada, S + 24h uspijeva)", async function () {
      await token.addAdmin(admin.address);
      const S = await blockTime(await token.connect(admin).initiateOwnershipTransfer(novi.address));

      await time.setNextBlockTimestamp(S + DAY - 1);
      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva jos nije moguce prihvatiti",
      );
      await time.setNextBlockTimestamp(S + DAY);
      await token.connect(novi).acceptOwnershipTransfer();
      expect(await token.owner()).to.equal(novi.address);
    });

    it("K35: granice roka od 7 dana (S + 7d - 1s uspijeva)", async function () {
      await token.addAdmin(admin.address);
      const S = await blockTime(await token.connect(admin).initiateOwnershipTransfer(novi.address));

      await time.setNextBlockTimestamp(S + 7 * DAY - 1);
      await token.connect(novi).acceptOwnershipTransfer();
      expect(await token.owner()).to.equal(novi.address);
    });

    it("K35: granice roka od 7 dana (S + 7d pada)", async function () {
      await token.addAdmin(admin.address);
      const S = await blockTime(await token.connect(admin).initiateOwnershipTransfer(novi.address));

      await time.setNextBlockTimestamp(S + 7 * DAY);
      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
    });

    it("K35: otkazivanje bez prijenosa pada i ne pokrece razdoblje hladjenja", async function () {
      await token.addAdmin(admin.address);
      await expect(token.cancelOwnershipTransfer()).to.be.revertedWith("Nema prijenosa u tijeku");

      await token.connect(admin).initiateOwnershipTransfer(novi.address);
      await time.increase(7 * DAY);
      await expect(token.cancelOwnershipTransfer()).to.be.revertedWith("Nema prijenosa u tijeku");
      // Hlađenje nije pokrenuto: novi prijenos odmah uspijeva.
      await expect(token.connect(admin).initiateOwnershipTransfer(novi.address)).to.emit(
        token,
        "OwnershipTransferInitiated",
      );
    });

    it("K41: vlasnik pokrece prijenos bez suglasnosti; ne moze predloziti sam sebe", async function () {
      await token.addAdmin(admin.address);
      await token.addAdmin(admin2.address);

      await expect(token.initiateOwnershipTransfer(vlasnik.address)).to.be.revertedWith(
        "Novi vlasnik ne moze biti trenutni vlasnik",
      );

      const tx = await token.initiateOwnershipTransfer(novi.address);
      const S = await blockTime(tx);
      await expect(tx)
        .to.emit(token, "OwnershipTransferInitiated")
        .withArgs(novi.address, vlasnik.address, S);
      await expect(tx).not.to.emit(token, "OwnershipTransferApproved");
      // 0 suglasnosti: nakon 24 sata prihvaćanje pada zbog većine.
      await time.increase(DAY);
      await expect(token.connect(novi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
    });

    it("K41: administrator koji pokrene prijenos automatski je suglasan", async function () {
      await token.addAdmin(admin.address);
      await expect(token.connect(admin).initiateOwnershipTransfer(novi.address))
        .to.emit(token, "OwnershipTransferApproved")
        .withArgs(admin.address);
      // 1 suglasnost od 1 administratora je većina.
      await time.increase(DAY);
      await token.connect(novi).acceptOwnershipTransfer();
      expect(await token.owner()).to.equal(novi.address);
    });

    it("K42: bez administratora prijenos ne trazi suglasnost", async function () {
      const S = await blockTime(await token.initiateOwnershipTransfer(novi.address));
      await time.setNextBlockTimestamp(S + DAY);
      await token.connect(novi).acceptOwnershipTransfer();

      expect(await token.owner()).to.equal(novi.address);
      expect(await token.isAdmin(vlasnik.address)).to.equal(true);

      // V je jedini administrator: sljedeći prijenos traži njegovu suglasnost.
      await token.connect(novi).initiateOwnershipTransfer(drugi.address);
      await time.increase(DAY);
      await expect(token.connect(drugi).acceptOwnershipTransfer()).to.be.revertedWith(
        "Prijenos vlasnistva nije valjan ili je istekao",
      );
      await token.connect(vlasnik).approveOwnershipTransfer();
      await token.connect(drugi).acceptOwnershipTransfer();
      expect(await token.owner()).to.equal(drugi.address);
    });

    it("K25: F8 s nultom adresom ili adresom ugovora pada", async function () {
      await token.addAdmin(admin.address);
      await expect(token.connect(admin).initiateOwnershipTransfer(ZERO)).to.be.revertedWith(
        "Adresa nije valjana za ovu radnju",
      );
      await expect(token.connect(admin).initiateOwnershipTransfer(tokenAdresa)).to.be.revertedWith(
        "Adresa nije valjana za ovu radnju",
      );
    });

    it("K49: administrator ne moze predloziti sam sebe za vlasnika", async function () {
      await token.addAdmin(admin.address);
      await expect(token.connect(admin).initiateOwnershipTransfer(admin.address)).to.be.revertedWith(
        "Novi vlasnik ne moze biti pozivatelj",
      );
      // Prijenos nije pokrenut: dodavanje administratora nije blokirano.
      await token.addAdmin(admin2.address);
      expect(await token.isAdmin(admin2.address)).to.equal(true);
    });
  });

  // ------------------------------------------------------------------
  // Čitanje (F15) i modul (F18, F19)
  // ------------------------------------------------------------------

  describe("Citanje i modul (F15, F18, F19)", function () {
    it("K36: pocetno stanje tokena", async function () {
      expect(await token.name()).to.equal("Jacina");
      expect(await token.symbol()).to.equal("JCN");
      expect(await token.decimals()).to.equal(0n);
      expect(await token.totalSupply()).to.equal(0n);
      expect(await token.owner()).to.equal(vlasnik.address);
      expect(await token.isAdmin(vlasnik.address)).to.equal(false);
      expect(await token.module()).to.equal(ZERO);
    });

    it("K44: vlasnik postavi modul, module() vraca adresu, emitiran ModuleSet", async function () {
      await expect(token.setModule(modul.address))
        .to.emit(token, "ModuleSet")
        .withArgs(modul.address);
      expect(await token.module()).to.equal(modul.address);
    });

    it("K45: neuspjesno postavljanje modula (ovlast, adresa, vec postavljen)", async function () {
      await token.addAdmin(admin.address);
      await expect(token.connect(admin).setModule(modul.address)).to.be.revertedWith(
        "Samo vlasnik smije obaviti ovu radnju",
      );
      await expect(token.setModule(ZERO)).to.be.revertedWith("Adresa nije valjana za ovu radnju");
      await expect(token.setModule(tokenAdresa)).to.be.revertedWith(
        "Adresa nije valjana za ovu radnju",
      );
      expect(await token.module()).to.equal(ZERO);

      await token.setModule(modul.address);
      await expect(token.setModule(drugi.address)).to.be.revertedWith("Modul je vec postavljen");
      expect(await token.module()).to.equal(modul.address);
    });

    it("K46: samo modul spaljuje bodove; nevaljani pozivi padaju", async function () {
      await token.addAdmin(admin.address);
      await token.registerMember(clan.address);
      await dajBodove(admin, clan.address, 2); // 20 bodova

      // Modul još nije postavljen.
      await expect(token.connect(modul).burnForReward(clan.address, 10)).to.be.revertedWith(
        "Samo modul smije trositi bodove",
      );

      await token.setModule(modul.address);
      for (const s of [vlasnik, admin, clan]) {
        await expect(token.connect(s).burnForReward(clan.address, 10)).to.be.revertedWith(
          "Samo modul smije trositi bodove",
        );
      }
      await expect(token.connect(modul).burnForReward(clan.address, 0)).to.be.revertedWith(
        "Kolicina mora biti veca od nule",
      );
      await expect(token.connect(modul).burnForReward(clan.address, 30)).to.be.revertedWith(
        "Nedovoljno bodova za ovu nagradu",
      );
      expect(await token.balanceOf(clan.address)).to.equal(20n);
      expect(await token.totalSupply()).to.equal(20n);

      await expect(token.connect(modul).burnForReward(clan.address, 10))
        .to.emit(token, "Transfer")
        .withArgs(clan.address, ZERO, 10);
      expect(await token.balanceOf(clan.address)).to.equal(10n);
      expect(await token.totalSupply()).to.equal(10n);
    });
  });
});
