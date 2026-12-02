// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Reference escrow for stablecoin settlement. Audit before any production deployment.
contract AgriTradeEscrow {
    enum State { Created, Funded, Released, Refunded, Disputed }

    struct Trade {
        address buyer;
        address seller;
        address arbiter;
        address token;
        uint256 amount;
        bytes32 termsHash;
        State state;
    }

    mapping(bytes32 => Trade) public trades;

    event TradeCreated(bytes32 indexed tradeId, address indexed buyer, address indexed seller, bytes32 termsHash);
    event TradeFunded(bytes32 indexed tradeId, uint256 amount);
    event TradeReleased(bytes32 indexed tradeId);
    event TradeRefunded(bytes32 indexed tradeId);
    event TradeDisputed(bytes32 indexed tradeId);

    // The token transfer implementation is intentionally omitted until the contract is audited.
    // Production requirements: SafeERC20, reentrancy protection, deadlines, partial delivery,
    // role-safe arbitration, sanctions/compliance checks, upgrade policy, and invariant tests.
}
