import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// ES module replacement for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  // 1. Connect to local Hardhat node
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // 2. Use the first Hardhat account's private key
  const deployerPrivateKey =
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"; // Account #0
  const wallet = new ethers.Wallet(deployerPrivateKey, provider);

  console.log("Deploying contracts with account:", await wallet.getAddress());

  // 3. Load compiled SeedChain artifact (ABI + bytecode)
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "SeedChain.sol",
    "SeedChain.json"
  );
  const artifactJson = fs.readFileSync(artifactPath, "utf8");
  const artifact = JSON.parse(artifactJson);

  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    wallet
  );

  const seedChain = await factory.deploy();
  await seedChain.waitForDeployment();

  const address = await seedChain.getAddress();
  console.log("SeedChain deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
