// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// AgriChain: Farmer -> Distributor -> Retailer -> Customer
contract AgriChain {
    enum Stage { Farmer, Distributor, Retailer, Customer }

    struct Product {
        uint256 id;
        string name;
        string origin;
        uint256 quantityKg;
        address owner;
        Stage stage;
    }

    struct Record {
        Stage stage;
        address holder;
        string note;
        uint256 timestamp;
    }

    uint256 public productCount;
    mapping(uint256 => Product) private products;
    mapping(uint256 => Record[]) private history;

    event ProductRegistered(uint256 indexed id, address indexed farmer, string name);
    event ProductTransferred(uint256 indexed id, address indexed from, address indexed to, Stage stage);

    function registerProduct(string calldata name, string calldata origin, uint256 quantityKg) external returns (uint256) {
        require(bytes(name).length > 0, "Name required");
        require(quantityKg > 0, "Quantity must be > 0");
        productCount++;
        products[productCount] = Product(productCount, name, origin, quantityKg, msg.sender, Stage.Farmer);
        history[productCount].push(Record(Stage.Farmer, msg.sender, "Harvested and registered", block.timestamp));
        emit ProductRegistered(productCount, msg.sender, name);
        return productCount;
    }

    function transferProduct(uint256 id, address to, string calldata note) external {
        Product storage p = products[id];
        require(id > 0 && id <= productCount, "Product not found");
        require(msg.sender == p.owner, "Only current owner can transfer");
        require(p.stage != Stage.Customer, "Already with customer");
        require(to != address(0) && to != msg.sender, "Invalid receiver");

        address from = p.owner;
        p.owner = to;
        p.stage = Stage(uint8(p.stage) + 1);
        history[id].push(Record(p.stage, to, note, block.timestamp));
        emit ProductTransferred(id, from, to, p.stage);
    }

    function getProduct(uint256 id) external view returns (uint256, string memory, string memory, uint256, address, Stage) {
        require(id > 0 && id <= productCount, "Product not found");
        Product storage p = products[id];
        return (p.id, p.name, p.origin, p.quantityKg, p.owner, p.stage);
    }

    function getHistory(uint256 id) external view returns (Record[] memory) {
        require(id > 0 && id <= productCount, "Product not found");
        return history[id];
    }
}
