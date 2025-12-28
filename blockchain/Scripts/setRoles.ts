import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // Admin (deployer) private key: Account #0
  const adminKey =
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const admin = new ethers.Wallet(adminKey, provider);
  console.log("Admin address:", await admin.getAddress());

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
  console.log("Using contract:", contractAddress);

  const seedChain = new ethers.Contract(contractAddress, artifact.abi, admin);

  const breeder = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";   // Account #1
  const certifier = "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc"; // Account #2

  console.log("Registering breeder:", breeder);
  const tx1 = await seedChain.registerParticipant(breeder, 2);
  console.log("Breeder tx hash:", tx1.hash);
  await tx1.wait();
  console.log("Breeder registered");

  console.log("Registering certifier:", certifier);
  const tx2 = await seedChain.registerParticipant(certifier, 3);
  console.log("Certifier tx hash:", tx2.hash);
  await tx2.wait();
  console.log("Certifier registered");
}

main().catch((e) => {
  console.error("setRoles error:", e);
  process.exitCode = 1;
});
