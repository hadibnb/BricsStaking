let web3;
let userAccount;

async function connectWallet() {
  if (window.ethereum) {
    web3 = new Web3(window.ethereum);
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
    userAccount = accounts[0];
    document.getElementById('walletAddress').innerText = `Connected: ${userAccount}`;
  } else {
    alert('MetaMask not detected!');
  }
}

async function stakeTokens(days) {
  if (!web3 || !userAccount) {
    alert('Please connect your wallet first.');
    return;
  }

  const amount = prompt('Enter amount of BRICS to stake:');
  if (!amount || isNaN(amount)) return;

  const token = new web3.eth.Contract([], BRICS_TOKEN);
  const tx = {
    from: userAccount,
    to: STAKING_WALLET,
    value: 0,
    data: token.methods.transfer(STAKING_WALLET, web3.utils.toWei(amount, 'ether')).encodeABI()
  };

  try {
    await web3.eth.sendTransaction(tx);
    const record = { address: userAccount, amount, days, date: new Date().toISOString() };
    let logs = JSON.parse(localStorage.getItem('stakingLogs') || '[]');
    logs.push(record);
    localStorage.setItem('stakingLogs', JSON.stringify(logs));
    showLogs();
  } catch (err) {
    console.error(err);
    alert('Transaction failed.');
  }
}

function showLogs() {
  const logs = JSON.parse(localStorage.getItem('stakingLogs') || '[]');
  const logDiv = document.getElementById('staking-log');
  logDiv.innerHTML = logs.map(l => 
    `<p>${l.amount} BRICS for ${l.days} days - ${l.date.slice(0,10)}</p>`
  ).join('');
}

window.onload = () => {
  document.getElementById('connectWallet').onclick = connectWallet;
  showLogs();
};