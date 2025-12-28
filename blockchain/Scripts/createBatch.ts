import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // Breeder private key: Hardhat Account #1
  const breederKey =
    "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
  const breeder = new ethers.Wallet(breederKey, provider);
  console.log("Breeder:", await breeder.getAddress());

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

  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const seedChain = new ethers.Contract(contractAddress, artifact.abi, breeder);

  console.log("Calling createSeedBatch...");
  const tx = await seedChain.createSeedBatch(
    "HybridMaize-01",
    "Maize",
    "seed-batch-001-hash"
  );
  console.log("Tx hash:", tx.hash);
  const receipt = await tx.wait();
  console.log("Status:", receipt.status);
}

main().catch((e) => {
  console.error("createBatch error:", e);
  process.exitCode = 1;
});
