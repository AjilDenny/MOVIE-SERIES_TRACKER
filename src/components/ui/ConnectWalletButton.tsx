import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { Button } from '../ui/Button';
import React from 'react';

export function ConnectWalletButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, status, error } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected) {
    return (
      <div className="flex items-center gap-3 p-2 bg-gradient-to-r from-green-700 via-emerald-500 to-green-400 rounded-2xl shadow-lg border-2 border-green-300">
        <span className="text-2xl drop-shadow">💼</span>
        <span className="text-base text-white font-mono truncate max-w-[120px]">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
        <Button onClick={() => disconnect()} className="!bg-red-600 !hover:bg-red-700 !py-2 !px-5 !rounded-xl !text-base font-semibold shadow-md">Disconnect</Button>
      </div>
    );
  }

  // Prefer MetaMask as primary connector
  const metaMaskConnector = connectors.find((c) => c.id === 'metaMask');
  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        onClick={() =>
          metaMaskConnector &&
          connect(
            { connector: metaMaskConnector },
            { onError: (connectError) => console.warn('MetaMask connection failed:', connectError) }
          )
        }
        isLoading={status === 'pending'}
        className="flex items-center gap-3 bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 hover:from-indigo-800 hover:to-pink-600 py-3 px-8 rounded-2xl text-lg font-bold shadow-lg border-2 border-indigo-300 transition-all duration-200"
        disabled={!metaMaskConnector || !metaMaskConnector.ready}
      >
        <span className="text-2xl">💼</span>
        Connect with MetaMask
      </Button>
      {/* Removed MetaMask not detected warning */}
      {error && (
        <span className="text-red-400 text-xs mt-1">{error.message}</span>
      )}
    </div>
  );
}
