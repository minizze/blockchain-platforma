// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IGymPointsToken, IGymPointsModul} from "./IGymPoints.sol";

/// @title GymPointsModul
/// @notice Nagradna trgovina teretane "Samo Jako": nagrade, zamjena bodova JCN za nagrade,
///         preuzimanje na recepciji i istek nepreuzetih kupnji.
/// @dev Izvor: docs/SPEC.md. S tokenom komunicira samo kroz IGymPointsToken:
///      ovlasti čita preko owner() i isAdmin(), a bodove spaljuje preko burnForReward() (F19).
///      Vrijeme: kalendarska godina računa se po UTC-u.
contract GymPointsModul is IGymPointsModul {
    // ------------------------------------------------------------------
    // Konstante
    // ------------------------------------------------------------------

    /// Rok preuzimanja kupnje od trenutka kupnje (F12, F13, F14).
    uint256 private constant CLAIM_PERIOD = 30 days;

    /// Vrijednosti za promjenu statusa u F7.
    uint8 private constant STATUS_NO_CHANGE = 0;
    uint8 private constant STATUS_ACTIVATE = 1;
    uint8 private constant STATUS_DEACTIVATE = 2;

    // ------------------------------------------------------------------
    // Stanje
    // ------------------------------------------------------------------

    /// Token s kojim modul radi; zadaje se u konstruktoru i ne mijenja se.
    IGymPointsToken private immutable _token;

    /// Nagrade; identifikator nagrade je njezin indeks (od 0).
    Reward[] private _rewards;

    /// Kupnje po kodu; kod je redni broj kupnje (od 1), pa kod 0 nikad ne postoji.
    mapping(uint256 => Purchase) private _purchases;
    uint256 private _purchaseCount;

    /// Je li adresa u određenoj kalendarskoj godini (UTC) već kupila besplatnu članarinu.
    mapping(address => mapping(uint256 => bool)) private _membershipBought;

    // ------------------------------------------------------------------
    // Konstruktor
    // ------------------------------------------------------------------

    // K36: token() vraća adresu zadanu ovdje, rewardCount() je 0
    constructor(address tokenAddress) {
        _token = IGymPointsToken(tokenAddress);
    }

    // ------------------------------------------------------------------
    // Upravljanje nagradama
    // ------------------------------------------------------------------

    // F6 — K22, K23, K25, K50
    function addReward(
        string calldata name,
        uint256 price,
        uint256 initialStock,
        bool isMembership
    ) external override returns (uint256 rewardId) {
        require(msg.sender == _token.owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(bytes(name).length > 0, "Naziv nagrade ne smije biti prazan");
        require(price > 0, "Cijena mora biti veca od nule");
        require(initialStock > 0, "Pocetna zaliha mora biti veca od nule");

        rewardId = _rewards.length;
        _rewards.push(Reward(name, price, initialStock, true, isMembership));
        emit RewardAdded(rewardId, name, price, initialStock, isMembership);
    }

    // F7 — K20, K21, K22, K23, K25, K47, K48, K50
    function updateReward(
        uint256 rewardId,
        uint256 newPrice,
        uint256 stockToAdd,
        uint8 statusChange
    ) external override {
        require(msg.sender == _token.owner(), "Samo vlasnik smije obaviti ovu radnju");
        require(rewardId < _rewards.length, "Nagrada ne postoji");
        require(statusChange <= STATUS_DEACTIVATE, "Nevaljana promjena statusa");
        require(
            newPrice > 0 || stockToAdd > 0 || statusChange != STATUS_NO_CHANGE,
            "Nema promjene za nagradu"
        );

        Reward storage reward = _rewards[rewardId];
        if (newPrice > 0) {
            reward.price = newPrice;
        }
        if (stockToAdd > 0) {
            reward.stock += stockToAdd;
        }
        if (statusChange == STATUS_ACTIVATE) {
            reward.active = true;
        } else if (statusChange == STATUS_DEACTIVATE) {
            reward.active = false;
        }

        emit RewardUpdated(rewardId, reward.price, reward.stock, reward.active);
    }

    // ------------------------------------------------------------------
    // Zamjena, preuzimanje, istek
    // ------------------------------------------------------------------

    // F12 — K8, K9, K10, K11, K12, K13, K25, K47, K50
    function redeem(uint256 rewardId) external override returns (uint256 code) {
        require(rewardId < _rewards.length, "Nagrada ne postoji");
        Reward storage reward = _rewards[rewardId];
        require(reward.active, "Nagrada nije dostupna");
        require(reward.stock > 0, "Nagrade nema na zalihi");

        uint256 year = _yearOf(block.timestamp);
        if (reward.isMembership) {
            require(
                !_membershipBought[msg.sender][year],
                "Besplatna clanarina vec je iskoristena ove godine"
            );
        }
        uint256 price = reward.price;
        require(_token.balanceOf(msg.sender) >= price, "Nedovoljno bodova za ovu nagradu");

        // Prvo mijenjamo vlastito stanje, a tek onda pozivamo token (provjere, učinci, pozivi).
        reward.stock -= 1;
        if (reward.isMembership) {
            _membershipBought[msg.sender][year] = true;
        }
        _purchaseCount += 1;
        code = _purchaseCount;
        _purchases[code] = Purchase({
            member: msg.sender,
            rewardId: rewardId,
            pricePaid: price,
            purchasedAt: block.timestamp,
            expiresAt: block.timestamp + CLAIM_PERIOD,
            status: PurchaseStatus.Bought
        });

        _token.burnForReward(msg.sender, price);
        emit RewardRedeemed(msg.sender, code, rewardId);
    }

    // F13 — K14, K15, K16, K17, K21, K25, K35
    function markCollected(uint256 code, address member) external override {
        require(_isOwnerOrAdmin(msg.sender), "Samo vlasnik ili administrator smiju oznaciti preuzimanje");
        require(_exists(code), "Kod ne postoji");
        Purchase storage purchase = _purchases[code];
        // Točan trenutak isteka (expiresAt) već je "poslije" roka.
        require(
            purchase.status == PurchaseStatus.Bought && block.timestamp < purchase.expiresAt,
            "Kod je istekao ili je vec preuzet"
        );
        require(purchase.member == member, "Kod ne pripada navedenom clanu");

        purchase.status = PurchaseStatus.Collected;
        emit PurchaseCollected(code, member, msg.sender);
    }

    // F14 — K18, K19, K21, K25, K35, K50
    function recordExpiry(uint256 code) external override {
        require(_isOwnerOrAdmin(msg.sender), "Samo vlasnik ili administrator smiju zabiljeziti istek");
        require(_exists(code), "Kod ne postoji");
        Purchase storage purchase = _purchases[code];
        require(
            purchase.status == PurchaseStatus.Bought && block.timestamp >= purchase.expiresAt,
            "Kupnja nije istekla ili je vec obradena"
        );

        purchase.status = PurchaseStatus.Expired;
        // Nagrada se vraća u zalihu neovisno o tome je li u međuvremenu deaktivirana.
        _rewards[purchase.rewardId].stock += 1;
        emit PurchaseExpired(code, purchase.member, msg.sender);
    }

    // ------------------------------------------------------------------
    // Čitanje
    // ------------------------------------------------------------------

    // F15 — K36
    function getReward(uint256 rewardId) external view override returns (Reward memory) {
        require(rewardId < _rewards.length, "Nagrada ne postoji");
        return _rewards[rewardId];
    }

    // F15 — K36
    function rewardCount() external view override returns (uint256) {
        return _rewards.length;
    }

    // F15 — K36
    function getPurchase(uint256 code) external view override returns (Purchase memory) {
        require(_exists(code), "Kod ne postoji");
        return _purchases[code];
    }

    // F15 — K36
    function token() external view override returns (IGymPointsToken) {
        return _token;
    }

    // ------------------------------------------------------------------
    // Interne pomoćne funkcije
    // ------------------------------------------------------------------

    // F13, F14 — K14, K16, K18, K19
    function _isOwnerOrAdmin(address account) private view returns (bool) {
        return account == _token.owner() || _token.isAdmin(account);
    }

    // F13, F14, F15 — K25, K36
    function _exists(uint256 code) private view returns (bool) {
        return code != 0 && code <= _purchaseCount;
    }

    // F12 — K12
    /// Kalendarska godina (UTC) za zadani trenutak: od 1970. oduzimamo duljinu
    /// svake godine (365 ili 366 dana) dok preostali broj dana ne stane u godinu.
    function _yearOf(uint256 timestamp) private pure returns (uint256) {
        uint256 daysLeft = timestamp / 1 days;
        uint256 year = 1970;
        while (true) {
            uint256 yearLength = _isLeapYear(year) ? 366 : 365;
            if (daysLeft < yearLength) {
                return year;
            }
            daysLeft -= yearLength;
            year += 1;
        }
        return year; // nikad se ne dosegne; zadovoljava compiler
    }

    // F12 — K12
    /// Prijestupna godina: djeljiva s 4, osim stoljeća koja nisu djeljiva s 400.
    function _isLeapYear(uint256 year) private pure returns (bool) {
        return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    }
}
