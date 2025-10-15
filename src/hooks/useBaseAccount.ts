import { useState, useEffect, useCallback } from 'react';
import { connectWallet, disconnectWallet, getAccount, getProvider } from '../services/baseAccount';

interface UseBaseAccountReturn {
  address: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

export const useBaseAccount = (): UseBaseAccountReturn => {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    try {
      const account = await getAccount();
      if (account) {
        setAddress(account);
        setIsConnected(true);
      } else {
        setAddress(null);
        setIsConnected(false);
      }
    } catch (err) {
      console.error('Error checking connection:', err);
      setAddress(null);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();

    const provider = getProvider();

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        setIsConnected(true);
      } else {
        setAddress(null);
        setIsConnected(false);
      }
    };

    const handleDisconnect = () => {
      setAddress(null);
      setIsConnected(false);
    };

    if (provider.on) {
      provider.on('accountsChanged', handleAccountsChanged);
      provider.on('disconnect', handleDisconnect);
    }

    return () => {
      if (provider.removeListener) {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('disconnect', handleDisconnect);
      }
    };
  }, [checkConnection]);

  const connect = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const account = await connectWallet();
      setAddress(account);
      setIsConnected(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      console.error('Connection error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await disconnectWallet();
      setAddress(null);
      setIsConnected(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to disconnect wallet';
      setError(errorMessage);
      console.error('Disconnect error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    address,
    isConnected,
    isLoading,
    error,
    connect,
    disconnect,
  };
};
