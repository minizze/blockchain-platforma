// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/// @title IGymPointsToken
/// @notice Token Jacina (JCN, 0 decimala), uloge, administracija i prijenos vlasništva.
/// @dev Izvor: docs/SPEC.md. Naziv "Jacina", oznaka "JCN" i decimale 0 dolaze iz
///      IERC20Metadata (name, symbol, decimals), a balanceOf, totalSupply i allowance
///      iz IERC20. Vrijeme: "dan" = block.timestamp / 1 days (UTC).
interface IGymPointsToken is IERC20Metadata {
    // ------------------------------------------------------------------
    // Događaji
    // ------------------------------------------------------------------

    /// @notice Emitira se pri svakom izdavanju bodova (F1).
    /// @param issuer Adresa izdavatelja (vlasnik ili administrator).
    /// @param member Adresa člana koji je dobio bodove.
    /// @param day Dan izdavanja: block.timestamp / 1 days (UTC).
    event PointsIssued(address indexed issuer, address indexed member, uint256 day);

    /// @notice Emitira se kad vlasnik ili administrator evidentira člana (F16).
    /// @param member Adresa evidentiranog člana.
    /// @param registeredBy Vlasnik ili administrator koji je evidentirao člana.
    event MemberRegistered(address indexed member, address indexed registeredBy);

    /// @notice Emitira se kad adresa postane administrator (F4, ili stari vlasnik u F10).
    /// @param admin Novi administrator.
    event AdminAdded(address indexed admin);

    /// @notice Emitira se kad adresa prestane biti administrator (F5, ili novi vlasnik u F10).
    /// @param admin Uklonjeni administrator.
    event AdminRemoved(address indexed admin);

    /// @notice Emitira se pri pokretanju prijenosa vlasništva (F8).
    /// @param newOwner Predloženi novi vlasnik.
    /// @param initiator Vlasnik ili administrator koji je pokrenuo prijenos.
    /// @param initiatedAt Trenutak pokretanja (block.timestamp).
    event OwnershipTransferInitiated(
        address indexed newOwner,
        address indexed initiator,
        uint256 initiatedAt
    );

    /// @notice Emitira se kad administrator da suglasnost za prijenos (F9, ili
    ///         automatski kad administrator pokrene prijenos u F8).
    /// @param admin Administrator koji je dao suglasnost.
    event OwnershipTransferApproved(address indexed admin);

    /// @notice Emitira se pri prihvaćanju prijenosa vlasništva (F10).
    /// @param previousOwner Stari vlasnik.
    /// @param newOwner Novi vlasnik.
    event OwnershipTransferAccepted(address indexed previousOwner, address indexed newOwner);

    /// @notice Emitira se kad vlasnik otkaže prijenos vlasništva (F11).
    /// @param newOwner Predloženi novi vlasnik otkazanog prijenosa.
    /// @param cancelledAt Trenutak otkazivanja (block.timestamp), početak razdoblja hlađenja.
    event OwnershipTransferCancelled(address indexed newOwner, uint256 cancelledAt);

    // ------------------------------------------------------------------
    // Izdavanje bodova
    // ------------------------------------------------------------------

    /// F1. Izdaje točno 10 bodova članu za dolazak u teretanu (najviše jednom dnevno po članu).
    /// Uloga: vlasnik ili administrator (ne smije izdati sebi); član mora biti evidentiran.
    /// SPEC: F1, K1, K2, K3, K6, K7, K40
    function issuePoints(address member) external;

    /// F16. Evidentira adresu kao člana (smije i vlasnik ili administrator, ali ne sam pozivatelj).
    /// Evidencija se ne može poništiti.
    /// Uloga: vlasnik ili administrator.
    /// SPEC: F16, K38, K39
    function registerMember(address member) external;

    // ------------------------------------------------------------------
    // Zabranjene funkcije (uvijek padaju)
    // ------------------------------------------------------------------

    /// F2. Prijenos bodova. Uvijek pada, stanja i dopuštenja ostaju nepromijenjena.
    /// Uloga: nitko (član, administrator ni vlasnik).
    /// SPEC: F2, K4
    function transfer(address to, uint256 value) external returns (bool);

    /// F2. Prijenos bodova u ime drugog. Uvijek pada.
    /// Uloga: nitko (član, administrator ni vlasnik).
    /// SPEC: F2, K4
    function transferFrom(address from, address to, uint256 value) external returns (bool);

    /// F2. Odobrenje trošenja. Uvijek pada.
    /// Uloga: nitko (član, administrator ni vlasnik).
    /// SPEC: F2, K4
    function approve(address spender, uint256 value) external returns (bool);

    /// F3. Izravno spaljivanje bodova. Uvijek pada, bodovi se spaljuju samo unutar F12.
    /// Uloga: nitko izvana (član, administrator ni vlasnik).
    /// SPEC: F3, K5
    function burn(uint256 amount) external;

    // ------------------------------------------------------------------
    // Administracija
    // ------------------------------------------------------------------

    /// F4. Dodaje administratora (ne dok je prijenos vlasništva u tijeku).
    /// Uloga: samo vlasnik.
    /// SPEC: F4, K22, K23, K24, K43
    function addAdmin(address admin) external;

    /// F5. Uklanja administratora (ne dok je prijenos vlasništva u tijeku).
    /// Uloga: samo vlasnik.
    /// SPEC: F5, K22, K23, K24, K31, K32, K43
    function removeAdmin(address admin) external;

    // ------------------------------------------------------------------
    // Prijenos vlasništva
    // ------------------------------------------------------------------

    /// F8. Pokreće prijenos vlasništva (rok 7 dana, prihvaćanje najranije nakon 24 sata).
    /// Administrator koji pokrene automatski je suglasan; vlasnikovo pokretanje nije suglasnost.
    /// Uloga: vlasnik ili administrator.
    /// SPEC: F8, K25, K30, K31, K33, K34, K41
    function initiateOwnershipTransfer(address newOwner) external;

    /// F9. Bilježi suglasnost administratora za tekući prijenos (ponovljena ne pada).
    /// Uloga: svaki administrator.
    /// SPEC: F9, K26, K33, K34
    function approveOwnershipTransfer() external;

    /// F10. Prihvaća prijenos vlasništva (najranije 24 sata nakon pokretanja, prije isteka
    /// roka od 7 dana, uz suglasnost većine administratora ili bez nje ako ih nema).
    /// Stari vlasnik postaje administrator.
    /// Uloga: samo imenovani novi vlasnik.
    /// SPEC: F10, K26, K27, K28, K35, K42
    function acceptOwnershipTransfer() external;

    /// F11. Otkazuje prijenos vlasništva i pokreće razdoblje hlađenja od 7 dana.
    /// Uloga: samo vlasnik (prije prihvaćanja).
    /// SPEC: F11, K29, K30, K31, K34, K35, K43
    function cancelOwnershipTransfer() external;

    // ------------------------------------------------------------------
    // Čitanje uloga
    // ------------------------------------------------------------------

    /// Vraća adresu vlasnika.
    /// Uloga: svi.
    /// SPEC: F15, K36
    function owner() external view returns (address);

    /// Vraća je li adresa administrator.
    /// Uloga: svi.
    /// SPEC: F15, K36
    function isAdmin(address account) external view returns (bool);

    /// Vraća je li adresa evidentirani član.
    /// Uloga: svi.
    /// SPEC: F15, K38
    function isMember(address account) external view returns (bool);
}

/// @title IGymPointsModul
/// @notice Modul nagradne trgovine: nagrade, zamjena bodova, preuzimanje i istek kupnji.
/// @dev Izvor: docs/SPEC.md. Isti ugovor implementira IGymPointsToken i IGymPointsModul,
///      pa zamjena (F12) spaljuje bodove interno, a ovlasti se provjeravaju interno
///      preko owner() i isAdmin().
interface IGymPointsModul {
    // ------------------------------------------------------------------
    // Tipovi
    // ------------------------------------------------------------------

    /// Status kupnje: kupljena, preuzeta ili istekla.
    enum PurchaseStatus {
        Bought,
        Collected,
        Expired
    }

    /// Nagrada. `active` je false za deaktiviranu nagradu. `isMembership` označava
    /// besplatnu mjesečnu članarinu (jednom po kalendarskoj godini po adresi).
    struct Reward {
        string name;
        uint256 price;
        uint256 stock;
        bool active;
        bool isMembership;
    }

    /// Kupnja nagrade. `expiresAt` = purchasedAt + 30 dana.
    struct Purchase {
        address member;
        uint256 rewardId;
        uint256 pricePaid;
        uint256 purchasedAt;
        uint256 expiresAt;
        PurchaseStatus status;
    }

    // ------------------------------------------------------------------
    // Događaji
    // ------------------------------------------------------------------

    /// @notice Emitira se kad administrator označi preuzimanje nagrade (F13).
    /// @param code Jedinstveni kod kupnje.
    /// @param member Adresa člana.
    /// @param admin Administrator koji je označio preuzimanje.
    event PurchaseCollected(uint256 indexed code, address indexed member, address indexed admin);

    // ------------------------------------------------------------------
    // Upravljanje nagradama
    // ------------------------------------------------------------------

    /// F6. Stvara novu aktivnu nagradu i vraća njezin identifikator.
    /// Uloga: samo vlasnik (dopušteno i dok je prijenos vlasništva u tijeku).
    /// SPEC: F6, K22, K23, K25
    function addReward(
        string calldata name,
        uint256 price,
        uint256 initialStock,
        bool isMembership
    ) external returns (uint256 rewardId);

    /// F7. Mijenja nagradu: newPrice (0 = bez promjene), stockToAdd (količina koja se
    /// dodaje zalihi, 0 = bez promjene) i deactivate (true = deaktivira nagradu).
    /// Nova cijena vrijedi samo za buduće kupnje.
    /// Uloga: samo vlasnik (dopušteno i dok je prijenos vlasništva u tijeku).
    /// SPEC: F7, K20, K21, K22, K23, K25
    function updateReward(
        uint256 rewardId,
        uint256 newPrice,
        uint256 stockToAdd,
        bool deactivate
    ) external;

    // ------------------------------------------------------------------
    // Zamjena, preuzimanje, istek
    // ------------------------------------------------------------------

    /// F12. Zamjenjuje vlastite bodove za nagradu: spaljuje cijenu, smanjuje zalihu za 1
    /// i stvara kupnju s jedinstvenim kodom i rokom od 30 dana. Vraća kod kupnje.
    /// Uloga: član (i administrator i vlasnik), samo nad vlastitim bodovima.
    /// SPEC: F12, K8, K9, K10, K11, K12, K13, K25
    function redeem(uint256 rewardId) external returns (uint256 code);

    /// F13. Označava kupnju kao preuzetu ako adresa člana odgovara članu kupnje i rok
    /// od 30 dana nije istekao.
    /// Uloga: administrator (vlasnik: otvoreno pitanje O1, do odluke ne).
    /// SPEC: F13, K14, K15, K16, K17, K21, K25, K35
    function markCollected(uint256 code, address member) external;

    /// F14. Bilježi istek nepreuzete kupnje: status istekla, nagrada se vraća u zalihu
    /// (neovisno o statusu nagrade), bodovi se ne vraćaju.
    /// Uloga: vlasnik ili administrator.
    /// SPEC: F14, K18, K19, K21, K25, K35
    function recordExpiry(uint256 code) external;

    // ------------------------------------------------------------------
    // Čitanje podataka
    // ------------------------------------------------------------------

    /// Vraća nagradu prema identifikatoru.
    /// Uloga: svi.
    /// SPEC: F15, K36
    function getReward(uint256 rewardId) external view returns (Reward memory);

    /// Vraća broj dosad dodanih nagrada.
    /// Uloga: svi.
    /// SPEC: F15, K36
    function rewardCount() external view returns (uint256);

    /// Vraća kupnju prema kodu (uključujući status).
    /// Uloga: svi.
    /// SPEC: F15, K36
    function getPurchase(uint256 code) external view returns (Purchase memory);
}
