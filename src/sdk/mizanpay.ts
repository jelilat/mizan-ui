import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface MizanPayConfig {
  merchantId: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export interface PaymentLinkOptions {
  amount: number;
  description: string;
  metadata?: Record<string, any>;
}

export interface PaymentLink {
  id: string;
  linkId: string;
  url: string;
  amount: number;
  description: string;
  status: 'active' | 'completed' | 'expired';
  createdAt: string;
  metadata?: Record<string, any>;
}

export interface Transaction {
  id: string;
  merchantId: string;
  borrowerAddress: string;
  amount: number;
  paymentPlan: 'immediately' | 'thirty_day_lump_sum' | 'four_instalments';
  status: string;
  transactionHash: string;
  createdAt: string;
}

export class MizanPay {
  private supabase: SupabaseClient;
  private merchantId: string;
  private baseUrl: string;

  constructor(config: MizanPayConfig) {
    this.merchantId = config.merchantId;
    this.supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
    this.baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mizan-pay.netlify.app';
  }

  async createPaymentLink(options: PaymentLinkOptions): Promise<PaymentLink> {
    const linkId = crypto.randomUUID().slice(0, 8);

    const { data, error } = await this.supabase
      .from('payment_links')
      .insert([
        {
          link_id: linkId,
          merchant_id: this.merchantId,
          amount: options.amount,
          description: options.description,
          status: 'active',
          metadata: options.metadata || null,
        },
      ])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create payment link: ${error.message}`);
    }

    return {
      id: data.id,
      linkId: data.link_id,
      url: `${this.baseUrl}/pay/${data.link_id}`,
      amount: data.amount,
      description: data.description,
      status: data.status,
      createdAt: data.created_at,
      metadata: data.metadata,
    };
  }

  async getPaymentLink(linkId: string): Promise<PaymentLink | null> {
    const { data, error } = await this.supabase
      .from('payment_links')
      .select('*')
      .eq('link_id', linkId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch payment link: ${error.message}`);
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      linkId: data.link_id,
      url: `${this.baseUrl}/pay/${data.link_id}`,
      amount: data.amount,
      description: data.description,
      status: data.status,
      createdAt: data.created_at,
      metadata: data.metadata,
    };
  }

  async listPaymentLinks(): Promise<PaymentLink[]> {
    const { data, error } = await this.supabase
      .from('payment_links')
      .select('*')
      .eq('merchant_id', this.merchantId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch payment links: ${error.message}`);
    }

    return data.map((link) => ({
      id: link.id,
      linkId: link.link_id,
      url: `${this.baseUrl}/pay/${link.link_id}`,
      amount: link.amount,
      description: link.description,
      status: link.status,
      createdAt: link.created_at,
      metadata: link.metadata,
    }));
  }

  async deactivatePaymentLink(linkId: string): Promise<void> {
    const { error } = await this.supabase
      .from('payment_links')
      .update({ status: 'expired' })
      .eq('link_id', linkId)
      .eq('merchant_id', this.merchantId);

    if (error) {
      throw new Error(`Failed to deactivate payment link: ${error.message}`);
    }
  }

  async listTransactions(): Promise<Transaction[]> {
    const { data, error } = await this.supabase
      .from('transactions')
      .select('*')
      .eq('merchant_id', this.merchantId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }

    return data.map((tx) => ({
      id: tx.id,
      merchantId: tx.merchant_id,
      borrowerAddress: tx.borrower_address,
      amount: tx.amount,
      paymentPlan: this.mapPaymentPlan(tx.payment_plan),
      status: tx.status,
      transactionHash: tx.transaction_hash,
      createdAt: tx.created_at,
    }));
  }

  async getTransaction(transactionHash: string): Promise<Transaction | null> {
    const { data, error } = await this.supabase
      .from('transactions')
      .select('*')
      .eq('transaction_hash', transactionHash)
      .eq('merchant_id', this.merchantId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch transaction: ${error.message}`);
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      merchantId: data.merchant_id,
      borrowerAddress: data.borrower_address,
      amount: data.amount,
      paymentPlan: this.mapPaymentPlan(data.payment_plan),
      status: data.status,
      transactionHash: data.transaction_hash,
      createdAt: data.created_at,
    };
  }

  private mapPaymentPlan(plan: number): 'immediately' | 'thirty_day_lump_sum' | 'four_instalments' {
    switch (plan) {
      case 0:
        return 'immediately';
      case 1:
        return 'thirty_day_lump_sum';
      case 2:
        return 'four_instalments';
      default:
        return 'immediately';
    }
  }

  onPaymentReceived(callback: (transaction: Transaction) => void): () => void {
    const channel = this.supabase
      .channel('payment-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'transactions',
          filter: `merchant_id=eq.${this.merchantId}`,
        },
        (payload) => {
          const tx = payload.new as any;
          callback({
            id: tx.id,
            merchantId: tx.merchant_id,
            borrowerAddress: tx.borrower_address,
            amount: tx.amount,
            paymentPlan: this.mapPaymentPlan(tx.payment_plan),
            status: tx.status,
            transactionHash: tx.transaction_hash,
            createdAt: tx.created_at,
          });
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }
}

export default MizanPay;
