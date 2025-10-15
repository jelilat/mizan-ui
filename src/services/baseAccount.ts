import { createBaseAccountSDK } from '@base-org/account';

let sdk: ReturnType<typeof createBaseAccountSDK> | null = null;

const getSDK = () => {
  if (!sdk) {
    sdk = createBaseAccountSDK({
      appName: 'Mizan Protocol',
      appLogoUrl: '/Mizan_Logo_Payment_Transparent.png',
    });
  }
  return sdk;
};

export const getProvider = () => {
  return getSDK().getProvider();
};

export const connectWallet = async (): Promise<string> => {
  try {
    const provider = getProvider();
    const accounts = await provider.request({
      method: 'eth_requestAccounts'
    }) as string[];
    return accounts[0];
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    throw error;
  }
};

export const disconnectWallet = async (): Promise<void> => {
  try {
    const provider = getProvider();
    await provider.request({
      method: 'wallet_revokePermissions',
      params: [{ eth_accounts: {} }]
    });
  } catch (error) {
    console.error('Failed to disconnect wallet:', error);
    throw error;
  }
};

export const getAccount = async (): Promise<string | null> => {
  try {
    const provider = getProvider();
    const accounts = await provider.request({
      method: 'eth_accounts'
    }) as string[];
    return accounts[0] || null;
  } catch (error) {
    console.error('Failed to get account:', error);
    return null;
  }
};

export const getBalance = async (address: string): Promise<string> => {
  try {
    const provider = getProvider();
    const balance = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest']
    }) as string;
    return balance;
  } catch (error) {
    console.error('Failed to get balance:', error);
    return '0';
  }
};
