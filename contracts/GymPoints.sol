// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IGymPointsToken} from "./IGymPoints.sol";

/// @title GymPoints
/// @notice Token Jacina (JCN, 0 decimala) teretane "Samo Jako": evidencija članova,
///         izdavanje bodova, administratori i prijenos vlasništva uz suglasnost.
/// @dev Izvor: docs/SPEC.md. Modul nagradne trgovine je poseban ugovor (GymPointsModul);
///      vlasnik ga postavlja jednom (F18), a samo on smije spaljivati bodove (F19).
///      Vrijeme: "dan" = block.timestamp / 1 days (UTC).
contract GymPoints is ERC20, Ownable, IGymPointsToken {
    // ------------------------------------------------------------------
    // Konstante
    // ------------------------------------------------------------------

    /// Broj bodova za jedan dolazak (F1).
    uint256 private constant POINTS_PER_VISIT = 10;
    /// Rok prijenosa vlasništva od pokretanja (F8, F10).
    uint256 private constant TRANSFER_DURATION = 7 days;
    /// Najranije prihvaćanje prijenosa od pokretanja (F10).
    uint256 private constant ACCEPT_DELAY = 24 hours;
    /// Razdoblje hlađenja nakon otkazivanja prijenosa (F8, F11).
    uint256 private constant COOLDOWN = 7 days;

    // ------------------------------------------------------------------
    // Stanje
    // ------------------------------------------------------------------

    /// Skup administratora i njegova veličina (za izračun većine u F10).
    mapping(address => bool) private _admins;
    uint256 private _adminCount;

    /// Evidentirani članovi (F16).
    mapping(address => bool) private _members;

    /// Je li član određenog dana (block.timestamp / 1 days) već dobio bodove (F1).
    mapping(address => mapping(uint256 => bool)) private _issuedOnDay;

    /// Prijenos vlasništva (najviše jedan aktivan).
    bool private _transferActive;
    address private _pendingOwner;
    uint256 private _transferStartedAt;
    /// Redni broj prijenosa: svaki novi prijenos ima svoje suglasnosti, pa se stare
    /// suglasnosti ne prenose (K33).
    uint256 private _transferId;
    mapping(uint256 => mapping(address => bool)) private _approvals;
    uint256 private _approvalCount;

    /// Vrijeme zadnjeg otkazivanja prijenosa (0 = nikad), za razdoblje hlađenja.
    uint256 private _lastCancelledAt;

    /// Adresa modula nagradne trgovine (0 dok nije postavljena), F18.
    address private _module;

    // ------------------------------------------------------------------
    // Konstruktor
    // ------------------------------------------------------------------

    // K36: name == "Jacina", symbol == "JCN", totalSupply == 0, owner == pozivatelj
    constructor() ERC20("Jacina", "JCN") Ownable(msg.sender) {}

    // ------------------------------------------------------------------
    // Evidencija članova i izdavanje bodova
    // ------------------------------------------------------------------

    // F16 — K38, K39
    function registerMember(address member) external override {
        require(_isOwnerOrAdmin(msg.sender), "Samo vlasnik ili administrator smiju evidentirati clanove");
        require(member != address(0) && member != address(this), "Adresa nije valjana za ovu radnju");
        require(member != msg.sender, "Nije dozvoljeno evidentirati samoga sebe");
        require(!_members[member], "Clan je vec evidentiran");

        _members[member] = true;
        emit MemberRegistered(member, msg.sender);
    }

    // F1 — K1, K2, K3, K6, K7, K40
    function issuePoints(address member) external override {
        require(_isOwnerOrAdmin(msg.sender), "Samo vlasnik ili administrator smiju izdavati bodove");
        require(member != address(0) && member != address(this), "Bodove nije moguce izdati na ovu adresu");
        require(member != msg.sender, "Bodove nije dozvoljeno izdavati samome sebi");
        require(_members[member], "Clan nije evidentiran");

        uint256 day = block.timestamp / 1 days;
        require(!_issuedOnDay[member][day], "Dnevni limit od 10 bodova je dosegnut");

        _issuedOnDay[member][day] = true;
        _mint(member, POINTS_PER_VISIT);
        emit PointsIssued(msg.sender, member, day);
    }

    // ------------------------------------------------------------------
    // Zabranjene funkcije (uvijek padaju)
    // ------------------------------------------------------------------

    // F2 — K4
    function transfer(address, uint256) public pure override(ERC20, IGymPointsToken) returns (bool) {
        revert("Bodove nije dozvoljeno prenositi na druge clanove");
    }

    // F2 — K4
    function transferFrom(address, address, uint256)
        public
        pure
        override(ERC20, IGymPointsToken)
        returns (bool)
    {
        revert("Bodove nije dozvoljeno prenositi na druge clanove");
    }

    // F2 — K4
    function approve(address, uint256) public pure override(ERC20, IGymPointsToken) returns (bool) {
        revert("Bodove nije dozvoljeno prenositi na druge clanove");
    }

    // F3 — K5
    function burn(uint256) external pure override {
        revert("Bodove nije moguce izravno potrositi");
    }

    // ------------------------------------------------------------------
    // Modul
    // ------------------------------------------------------------------

    // F18 — K44, K45
    function setModule(address moduleAddress) external override {
        require(msg.sender == owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(
            moduleAddress != address(0) && moduleAddress != address(this),
            "Adresa nije valjana za ovu radnju"
        );
        require(_module == address(0), "Modul je vec postavljen");

        _module = moduleAddress;
        emit ModuleSet(moduleAddress);
    }

    // F19 — K8, K46
    function burnForReward(address member, uint256 amount) external override {
        // Ako modul nije postavljen, _module je 0x0, a msg.sender nikad nije 0x0.
        require(msg.sender == _module, "Samo modul smije trositi bodove");
        require(amount > 0, "Kolicina mora biti veca od nule");
        require(balanceOf(member) >= amount, "Nedovoljno bodova za ovu nagradu");

        _burn(member, amount);
    }

    // F17 — K37
    function transferOwnership(address) public pure override {
        revert("Vlasnistvo se prenosi samo preko prijenosa vlasnistva");
    }

    // F17 — K37
    function renounceOwnership() public pure override {
        revert("Vlasnistvo se prenosi samo preko prijenosa vlasnistva");
    }

    // ------------------------------------------------------------------
    // Administracija
    // ------------------------------------------------------------------

    // F4 — K22, K23, K24, K43
    function addAdmin(address admin) external override {
        require(msg.sender == owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(!_transferInProgress(), "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku");
        require(admin != address(0) && admin != address(this), "Adresa nije valjana za ovu radnju");
        require(admin != owner(), "Vlasnik ne moze biti administrator");
        require(!_admins[admin], "Adresa je vec administrator");

        _addAdmin(admin);
    }

    // F5 — K22, K23, K24, K31, K32, K43
    function removeAdmin(address admin) external override {
        require(msg.sender == owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(!_transferInProgress(), "ovu radnju nije moguce obaviti dok je prijenos vlasnistva u tijeku");
        require(_admins[admin], "Adresa nije administrator");

        _removeAdmin(admin);
    }

    // ------------------------------------------------------------------
    // Prijenos vlasništva
    // ------------------------------------------------------------------

    // F8 — K25, K30, K31, K33, K34, K41, K49
    function initiateOwnershipTransfer(address newOwner) external override {
        bool callerIsAdmin = _admins[msg.sender];
        require(
            msg.sender == owner() || callerIsAdmin,
            "Samo vlasnik ili administrator smiju pokrenuti prijenos vlasnistva"
        );
        require(newOwner != address(0) && newOwner != address(this), "Adresa nije valjana za ovu radnju");
        require(newOwner != owner(), "Novi vlasnik ne moze biti trenutni vlasnik");
        require(newOwner != msg.sender, "Novi vlasnik ne moze biti pozivatelj");
        require(!_transferInProgress(), "Prijenos vlasnistva je vec u tijeku");
        require(
            _lastCancelledAt == 0 || block.timestamp >= _lastCancelledAt + COOLDOWN,
            "Novi prijenos vlasnistva nije moguce pokrenuti prije isteka razdoblja hladjenja"
        );

        _transferId += 1;
        _transferActive = true;
        _pendingOwner = newOwner;
        _transferStartedAt = block.timestamp;
        _approvalCount = 0;
        emit OwnershipTransferInitiated(newOwner, msg.sender, block.timestamp);

        // O2: administrator koji pokrene prijenos automatski je suglasan.
        if (callerIsAdmin) {
            _approvals[_transferId][msg.sender] = true;
            _approvalCount = 1;
            emit OwnershipTransferApproved(msg.sender);
        }
    }

    // F9 — K26, K33, K34
    function approveOwnershipTransfer() external override {
        require(_admins[msg.sender], "Samo administrator smije dati suglasnost");
        require(_transferInProgress(), "Nema prijenosa u tijeku");

        // Ponovljena suglasnost ne pada i ne mijenja broj suglasnosti.
        if (!_approvals[_transferId][msg.sender]) {
            _approvals[_transferId][msg.sender] = true;
            _approvalCount += 1;
            emit OwnershipTransferApproved(msg.sender);
        }
    }

    // F10 — K26, K27, K28, K35, K42
    function acceptOwnershipTransfer() external override {
        require(_transferInProgress(), "Prijenos vlasnistva nije valjan ili je istekao");
        require(msg.sender == _pendingOwner, "Samo imenovani novi vlasnik smije prihvatiti prijenos");
        require(
            block.timestamp >= _transferStartedAt + ACCEPT_DELAY,
            "Prijenos vlasnistva jos nije moguce prihvatiti"
        );
        // Većina: suglasnosti * 2 > broj administratora; bez administratora nije potrebna (K42).
        require(
            _adminCount == 0 || _approvalCount * 2 > _adminCount,
            "Prijenos vlasnistva nije valjan ili je istekao"
        );

        address previousOwner = owner();
        address newOwner = _pendingOwner;

        _endTransfer();

        if (_admins[newOwner]) {
            _removeAdmin(newOwner);
        }
        _transferOwnership(newOwner);
        // O3: stari vlasnik postaje administrator.
        _addAdmin(previousOwner);

        emit OwnershipTransferAccepted(previousOwner, newOwner);
    }

    // F11 — K29, K30, K31, K34, K35, K43
    function cancelOwnershipTransfer() external override {
        require(msg.sender == owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(_transferInProgress(), "Nema prijenosa u tijeku");

        address cancelledNewOwner = _pendingOwner;
        _endTransfer();
        _lastCancelledAt = block.timestamp;

        emit OwnershipTransferCancelled(cancelledNewOwner, block.timestamp);
    }

    // ------------------------------------------------------------------
    // Čitanje
    // ------------------------------------------------------------------

    // F15 — K36
    function decimals() public pure override(ERC20, IERC20Metadata) returns (uint8) {
        return 0;
    }

    // F15 — K36
    function owner() public view override(Ownable, IGymPointsToken) returns (address) {
        return super.owner();
    }

    // F15 — K36
    function isAdmin(address account) external view override returns (bool) {
        return _admins[account];
    }

    // F15 — K38
    function isMember(address account) external view override returns (bool) {
        return _members[account];
    }

    // F15 — K36, K44
    function module() external view override returns (address) {
        return _module;
    }

    // ------------------------------------------------------------------
    // Interne pomoćne funkcije
    // ------------------------------------------------------------------

    // F1, F16 — K1, K3, K38, K39
    function _isOwnerOrAdmin(address account) private view returns (bool) {
        return account == owner() || _admins[account];
    }

    // F4, F5, F8, F9, F10, F11 — K23, K27, K29, K32, K33, K34, K35
    /// Prijenos je u tijeku od pokretanja do prihvaćanja, otkazivanja ili isteka;
    /// točan trenutak isteka (pokretanje + 7 dana) već je "poslije" roka.
    function _transferInProgress() private view returns (bool) {
        return _transferActive && block.timestamp < _transferStartedAt + TRANSFER_DURATION;
    }

    // F10, F11 — K26, K29
    function _endTransfer() private {
        _transferActive = false;
        _pendingOwner = address(0);
        _approvalCount = 0;
    }

    // F4, F10 — K26, K42, K43
    function _addAdmin(address admin) private {
        _admins[admin] = true;
        _adminCount += 1;
        emit AdminAdded(admin);
    }

    // F5, F10 — K26, K31, K43
    function _removeAdmin(address admin) private {
        _admins[admin] = false;
        _adminCount -= 1;
        emit AdminRemoved(admin);
    }
}
