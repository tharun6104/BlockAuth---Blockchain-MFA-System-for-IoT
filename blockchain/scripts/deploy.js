const hre = require("hardhat");
const fs  = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying BlockAuth smart contract...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy
  const BlockAuth = await hre.ethers.getContractFactory("BlockAuth");
  const blockAuth = await BlockAuth.deploy();
  await blockAuth.waitForDeployment();

  const address = await blockAuth.getAddress();
  console.log("✅ BlockAuth deployed to:", address);
  console.log("🔑 Owner address:", deployer.address);

  // Save deployment info — the backend will read this file
  const deploymentInfo = {
    contractAddress : address,
    ownerAddress    : deployer.address,
    network         : "localhost",
    chainId         : 1337,
    deployedAt      : new Date().toISOString(),
    abi             : JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "../artifacts/contracts/BlockAuth.sol/BlockAuth.json"),
        "utf8"
      )
    ).abi,
  };

  // Write to blockchain folder
  fs.writeFileSync(
    path.join(__dirname, "../deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Also write to backend folder so it can read it directly
  const backendDir = path.join(__dirname, "../../backend");
  if (!fs.existsSync(backendDir)) fs.mkdirSync(backendDir, { recursive: true });
  fs.writeFileSync(
    path.join(backendDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n📄 Deployment info saved to deployment.json");
  console.log("📄 Deployment info copied to ../backend/deployment.json");
  console.log("\n--- Copy these values ---");
  console.log("CONTRACT_ADDRESS =", address);
  console.log("OWNER_ADDRESS    =", deployer.address);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });