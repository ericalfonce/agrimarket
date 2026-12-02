// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 { function transfer(address to, uint256 amount) external returns (bool); function transferFrom(address from, address to, uint256 amount) external returns (bool); }

/// @notice Stablecoin escrow for verified agricultural lots. Audit before mainnet.
contract AgriTradeEscrow {
    enum State { Created, Funded, Disputed, Released, Refunded, Cancelled }
    struct Trade { address buyer; address seller; address arbiter; address token; uint128 amount; uint64 deliveryDeadline; State state; bytes32 termsHash; }
    mapping(bytes32 => Trade) public trades;
    uint256 private locked = 1;

    error Unauthorized(); error InvalidTrade(); error InvalidState(); error TransferFailed(); error Reentrancy();
    event TradeCreated(bytes32 indexed tradeId, address indexed buyer, address indexed seller, address token, uint256 amount, bytes32 termsHash);
    event TradeFunded(bytes32 indexed tradeId); event TradeDisputed(bytes32 indexed tradeId, address indexed raisedBy);
    event TradeReleased(bytes32 indexed tradeId); event TradeRefunded(bytes32 indexed tradeId); event TradeCancelled(bytes32 indexed tradeId);

    modifier nonReentrant() { if (locked != 1) revert Reentrancy(); locked = 2; _; locked = 1; }

    function createTrade(bytes32 tradeId, address seller, address arbiter, address token, uint128 amount, uint64 deliveryDeadline, bytes32 termsHash) external {
        if (tradeId == bytes32(0) || trades[tradeId].buyer != address(0) || seller == address(0) || arbiter == address(0) || token == address(0) || seller == msg.sender || arbiter == msg.sender || arbiter == seller || amount == 0 || deliveryDeadline <= block.timestamp || termsHash == bytes32(0)) revert InvalidTrade();
        trades[tradeId] = Trade(msg.sender, seller, arbiter, token, amount, deliveryDeadline, State.Created, termsHash);
        emit TradeCreated(tradeId, msg.sender, seller, token, amount, termsHash);
    }

    function fund(bytes32 tradeId) external nonReentrant {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.buyer) revert Unauthorized(); if (trade.state != State.Created) revert InvalidState();
        trade.state = State.Funded; if (!IERC20(trade.token).transferFrom(msg.sender, address(this), trade.amount)) revert TransferFailed(); emit TradeFunded(tradeId);
    }

    function release(bytes32 tradeId) external nonReentrant {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.buyer) revert Unauthorized(); if (trade.state != State.Funded) revert InvalidState();
        trade.state = State.Released; if (!IERC20(trade.token).transfer(trade.seller, trade.amount)) revert TransferFailed(); emit TradeReleased(tradeId);
    }

    function dispute(bytes32 tradeId) external {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.buyer && msg.sender != trade.seller) revert Unauthorized(); if (trade.state != State.Funded) revert InvalidState();
        trade.state = State.Disputed; emit TradeDisputed(tradeId, msg.sender);
    }

    function resolve(bytes32 tradeId, bool releaseToSeller) external nonReentrant {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.arbiter) revert Unauthorized(); if (trade.state != State.Disputed) revert InvalidState();
        address recipient = releaseToSeller ? trade.seller : trade.buyer; trade.state = releaseToSeller ? State.Released : State.Refunded;
        if (!IERC20(trade.token).transfer(recipient, trade.amount)) revert TransferFailed(); if (releaseToSeller) emit TradeReleased(tradeId); else emit TradeRefunded(tradeId);
    }

    function refundExpired(bytes32 tradeId) external nonReentrant {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.buyer) revert Unauthorized(); if (trade.state != State.Funded || block.timestamp <= trade.deliveryDeadline) revert InvalidState();
        trade.state = State.Refunded; if (!IERC20(trade.token).transfer(trade.buyer, trade.amount)) revert TransferFailed(); emit TradeRefunded(tradeId);
    }

    function cancelUnfunded(bytes32 tradeId) external {
        Trade storage trade = trades[tradeId]; if (msg.sender != trade.buyer) revert Unauthorized(); if (trade.state != State.Created) revert InvalidState(); trade.state = State.Cancelled; emit TradeCancelled(tradeId);
    }
}
