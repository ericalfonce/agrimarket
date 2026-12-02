"use client";

import { useState } from "react";

type EthereumProvider = { request(args: { method: string }): Promise<string[]> };

export function WalletButton() {
  const [account, setAccount] = useState("");

  async function connect() {
    const provider = (window as typeof window & { ethereum?: EthereumProvider }).ethereum;
    if (!provider) {
      window.alert("No wallet found. Passkey and mobile-money onboarding will be available in the pilot.");
      return;
    }
    const [address] = await provider.request({ method: "eth_requestAccounts" });
    setAccount(address ?? "");
  }

  return <button className="wallet" onClick={connect}>{account ? `${account.slice(0, 6)}…${account.slice(-4)}` : "Connect account"}</button>;
}
