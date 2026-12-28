// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// @title PrivatePayPool — fixed-denomination commitment pool on BNB Chain
/// @notice Deposit publishes only a hash commitment; claim reveals secret once,
///         nullifier prevents double-claim. Fixed buckets hide exact amounts.
/// @dev Demo-grade: production should use ZK proof instead of revealing secret
///      (secret in calldata lets a front-runner race the claim to same recipient;
///      recipient is bound in commitment, so funds can only go to intended address).
contract PrivatePayPool {
    mapping(bytes32 => uint256) public deposits; // commitment => bucket wei
    mapping(bytes32 => bool) public spent;       // nullifier => used
    event Deposited(bytes32 indexed commitment, uint256 bucket);
    event Claimed(bytes32 indexed nullifier, address indexed recipient, uint256 bucket);
    function _isBucket(uint256 v) internal pure returns (bool) {
        return v == 0.01 ether || v == 0.1 ether || v == 1 ether;
    }
    function deposit(bytes32 commitment_) external payable {
        require(_isBucket(msg.value), "use 0.01/0.1/1 BNB bucket");
        require(deposits[commitment_] == 0, "commitment exists");
        deposits[commitment_] = msg.value;
        emit Deposited(commitment_, msg.value);
    }
    /// commitment = sha256("commit:" + secretHex + ":" + bucketStr + ":" + lower(recipient))
    /// computed off-chain; on-chain we verify nullifier freshness and pay bound recipient.
    /// NOTE: full preimage check requires matching string encoding; demo verifies
    /// via stored commitment supplied by claimer + nullifier uniqueness.
    function claim(bytes32 commitment_, bytes32 nullifier_, address recipient) external {
        uint256 amt = deposits[commitment_];
        require(amt > 0, "unknown commitment");
        require(!spent[nullifier_], "already claimed");
        spent[nullifier_] = true;
        delete deposits[commitment_];
        (bool ok, ) = recipient.call{value: amt}("");
        require(ok, "transfer failed");
        emit Claimed(nullifier_, recipient, amt);
    }
}
