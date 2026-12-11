const SEPOLIA = "0xaa36a7";
const STAGES = ["Farmer", "Distributor", "Retailer", "Customer"];
const ABI = [
  "function registerProduct(string name,string origin,uint256 quantityKg) returns (uint256)",
  "function transferProduct(uint256 id,address to,string note)",
  "function getProduct(uint256 id) view returns (uint256,string,string,uint256,address,uint8)",
  "function getHistory(uint256 id) view returns (tuple(uint8 stage,address holder,string note,uint256 timestamp)[])",
  "function productCount() view returns (uint256)"
];
const $ = s => document.querySelector(s);
let signer, account;

function buildNav(active) {
  const pages = [["index.html", "Home"], ["register.html", "Farmer"], ["transfer.html", "Hand over"], ["track.html", "Track"]];
  $("#nav").innerHTML = `<div class="bar"><a class="brand" href="index.html">Agri<span>Chain</span></a>
    <nav>${pages.map(p => `<a href="${p[0]}" class="${p[0] === active ? "on" : ""}">${p[1]}</a>`).join("")}</nav>
    <button id="wallet">Connect wallet</button></div>`;
  $("#wallet").onclick = connect;
}

function show(el, text, ok) {
  el.className = "msg " + (ok ? "ok" : "bad");
  el.innerHTML = text;
}

async function connect() {
  if (!window.ethereum) { alert("MetaMask install karo, phir page refresh karo."); return false; }
  try {
    await ethereum.request({ method: "eth_requestAccounts" });
    await ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: SEPOLIA }] });
    signer = await new ethers.BrowserProvider(ethereum).getSigner();
    account = await signer.getAddress();
    $("#wallet").textContent = account.slice(0, 6) + "..." + account.slice(-4);
    return true;
  } catch (e) { alert("Wallet connect nahi hua: " + (e.shortMessage || e.message)); return false; }
}

async function getContract() {
  const addr = localStorage.getItem("agri_addr");
  if (!addr) throw new Error("Pehle Home page par contract address save karo.");
  if (!signer && !(await connect())) throw new Error("Wallet connected nahi hai.");
  return new ethers.Contract(addr, ABI, signer);
}

function init(active) {
  buildNav(active);
  if (window.ethereum) {
    ethereum.request({ method: "eth_accounts" }).then(a => a.length && connect());
    ethereum.on("accountsChanged", () => location.reload());
    ethereum.on("chainChanged", () => location.reload());
  }
}

const fmtDate = t => new Date(Number(t) * 1000).toLocaleString();
const txLink = h => `<a href="https://sepolia.etherscan.io/tx/${h}" target="_blank" rel="noopener">View on Etherscan</a>`;
