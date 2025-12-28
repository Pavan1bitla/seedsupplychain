import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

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
  const seedChain = new ethers.Contract(contractAddress, artifact.abi, provider);

  const breeder = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
  const p = await seedChain.participants(breeder);
  console.log("Breeder active:", p.active, "role:", Number(p.role));
}

main().catch(console.error);
