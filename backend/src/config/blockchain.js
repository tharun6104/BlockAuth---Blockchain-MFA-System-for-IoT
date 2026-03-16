const { ethers } = require("ethers");
const fs         = require("fs");
const path       = require("path");

let provider, ownerWallet, contract;

function loadDeployment() {
  const deployPath = path.join(__dirname, "../../deployment.json");
  if (!fs.existsSync(deployPath)) {
    throw new Error(
      "deployment.json not found. Run: npx hardhat run scripts/deploy.js --network localhost"
    );
  }
  return JSON.parse(fs.readFileSync(deployPath, "utf8"));
}

async function initBlockchain() {
  const deployment = loadDeployment();

  provider    = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
  ownerWallet = new ethers.Wallet(process.env.OWNER_PRIVATE_KEY, provider);
  contract    = new ethers.Contract(
    deployment.contractAddress,
    deployment.abi,
    ownerWallet
  );

  // Verify connection
  const network     = await provider.getNetwork();
  const blockNumber = await provider.getBlockNumber();
  const owner       = await contract.getContractOwner();

  console.log("✅ Blockchain connected");
  console.log("   Network  :", network.name, `(chainId: ${network.chainId})`);
  console.log("   Block    :", blockNumber);
  console.log("   Contract :", deployment.contractAddress);
  console.log("   Owner    :", owner);

  return { provider, ownerWallet, contract };
}

function getContract()     { return contract;     }
function getProvider()     { return provider;     }
function getOwnerWallet()  { return ownerWallet;  }

module.exports = { initBlockchain, getContract, getProvider, getOwnerWallet };