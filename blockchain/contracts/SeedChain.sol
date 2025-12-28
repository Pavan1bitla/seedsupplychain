// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SeedChain {
    enum Role { None, Admin, Breeder, Certifier }
    enum Stage { Created, Certified, InTransit, AtRetailer, Sold }

    struct Participant {
        Role role;
        bool active;
    }

    struct QualityData {
        uint8 germinationRate;
        uint8 purity;
        string remarks;
    }

    struct SeedBatch {
        uint256 id;
        string variety;
        string seedType;
        string metadataHash;
        address currentOwner;
        Stage stage;
        QualityData quality;
        uint256 createdAt;
    }

    address public owner;
    uint256 public nextBatchId;
    mapping(address => Participant) public participants;
    mapping(uint256 => SeedBatch) public batches;
    mapping(uint256 => address[]) public batchHistory;

    event ParticipantRegistered(address indexed user, Role role);
    event SeedBatchCreated(uint256 indexed batchId, address indexed breeder);
    event SeedBatchCertified(uint256 indexed batchId, address indexed certifier);
    event SeedBatchTransferred(uint256 indexed batchId, address indexed from, address indexed to, Stage stage);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyRole(Role r) {
        Participant memory p = participants[msg.sender];
        require(p.active, "Not registered");
        require(p.role == r, "Wrong role");
        _;
    }

    modifier onlyExistingBatch(uint256 batchId) {
        require(batches[batchId].id != 0, "Batch does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
        participants[msg.sender] = Participant(Role.Admin, true);
        nextBatchId = 1;
        emit ParticipantRegistered(msg.sender, Role.Admin);
    }

    function registerParticipant(address user, Role role) external onlyOwner {
        // Only Breeder and Certifier roles can be assigned
        require(role == Role.Breeder || role == Role.Certifier, "Invalid role");
        participants[user] = Participant(role, true);
        emit ParticipantRegistered(user, role);
    }

    // ONLY breeder can create batches
    function createSeedBatch(
        string memory _variety,
        string memory _seedType,
        string memory _metadataHash
    ) external onlyRole(Role.Breeder) returns (uint256) {
        uint256 batchId = nextBatchId;
        nextBatchId++;

        SeedBatch storage b = batches[batchId];
        b.id = batchId;
        b.variety = _variety;
        b.seedType = _seedType;
        b.metadataHash = _metadataHash;
        b.currentOwner = msg.sender;
        b.stage = Stage.Created;
        b.createdAt = block.timestamp;

        batchHistory[batchId].push(msg.sender);

        emit SeedBatchCreated(batchId, msg.sender);
        return batchId;
    }

    // ONLY certifier can certify, and only once (when Created)
    function certifySeedBatch(
        uint256 batchId,
        uint8 _germinationRate,
        uint8 _purity,
        string memory _remarks
    ) external onlyRole(Role.Certifier) onlyExistingBatch(batchId) {
        SeedBatch storage b = batches[batchId];
        require(b.stage == Stage.Created, "Wrong stage");

        b.quality = QualityData(_germinationRate, _purity, _remarks);
        b.stage = Stage.Certified;

        emit SeedBatchCertified(batchId, msg.sender);
    }

    // ONLY breeder can transfer at different levels
    function transferBatch(
        uint256 batchId,
        address to,
        Stage newStage
    ) external onlyRole(Role.Breeder) onlyExistingBatch(batchId) {
        require(to != address(0), "Invalid to");
        require(newStage != Stage.Created, "Invalid stage");

        SeedBatch storage b = batches[batchId];

        address from = b.currentOwner;
        b.currentOwner = to;
        b.stage = newStage;
        batchHistory[batchId].push(to);

        emit SeedBatchTransferred(batchId, from, to, newStage);
    }

    // ANYONE can view batch details
    function getSeedBatch(uint256 batchId)
        external
        view
        onlyExistingBatch(batchId)
        returns (
            string memory variety,
            string memory seedType,
            string memory metadataHash,
            address currentOwner,
            Stage stage,
            QualityData memory quality
        )
    {
        SeedBatch storage b = batches[batchId];
        return (b.variety, b.seedType, b.metadataHash, b.currentOwner, b.stage, b.quality);
    }

    // ANYONE can view history
    function getBatchHistory(uint256 batchId)
        external
        view
        onlyExistingBatch(batchId)
        returns (address[] memory)
    {
        return batchHistory[batchId];
    }
}
