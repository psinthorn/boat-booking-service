// PayPal Payment Integration Service
import { Client } from '@paypal/paypal-server-sdk';

// PayPal client configuration
const getPayPalClient = () => {
  const environment = process.env.PAYPAL_ENVIRONMENT === 'live' ? 'production' : 'sandbox';
  
  return new Client({
    clientCredentialsAuthCredentials: {
      oAuthClientId: process.env.PAYPAL_CLIENT_ID!,
      oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET!,
    },
    environment: environment,
    logging: {
      logLevel: 'info',
      logRequestBody: true,
      logResponseBody: true,
    },
  });
};

export interface PayPalPaymentData {
  amount: number;
  currency: string;
  description: string;
  bookingId: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PayPalPaymentResponse {
  paymentId: string;
  approvalUrl: string;
  status: string;
}

export async function createPayPalPayment(paymentData: PayPalPaymentData): Promise<PayPalPaymentResponse> {
  try {
    const client = getPayPalClient();
    
    const orderRequest = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: paymentData.bookingId,
          description: paymentData.description,
          amount: {
            currency_code: paymentData.currency,
            value: paymentData.amount.toFixed(2),
          },
        },
      ],
      application_context: {
        return_url: paymentData.returnUrl,
        cancel_url: paymentData.cancelUrl,
        brand_name: 'Boat Booking Service',
        landing_page: 'BILLING',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'PAY_NOW',
      },
    };

    console.log('Creating PayPal order:', JSON.stringify(orderRequest, null, 2));

    const order = await client.ordersController.ordersCreate({
      body: orderRequest,
    });

    if (order.result.status === 'CREATED') {
      const approvalUrl = order.result.links?.find(link => link.rel === 'approve')?.href;
      
      if (!approvalUrl) {
        throw new Error('No approval URL found in PayPal response');
      }

      return {
        paymentId: order.result.id!,
        approvalUrl: approvalUrl,
        status: order.result.status,
      };
    } else {
      throw new Error(`Failed to create PayPal order: ${order.result.status}`);
    }
  } catch (error) {
    console.error('Error creating PayPal payment:', error);
    throw new Error('Failed to create PayPal payment');
  }
}

export async function capturePayPalPayment(orderId: string): Promise<any> {
  try {
    const client = getPayPalClient();
    
    console.log('Capturing PayPal order:', orderId);

    const capture = await client.ordersController.ordersCapture({
      id: orderId,
      body: {},
    });

    console.log('PayPal capture result:', JSON.stringify(capture.result, null, 2));

    return capture.result;
  } catch (error) {
    console.error('Error capturing PayPal payment:', error);
    throw new Error('Failed to capture PayPal payment');
  }
}

export async function getPayPalOrderDetails(orderId: string): Promise<any> {
  try {
    const client = getPayPalClient();
    
    const order = await client.ordersController.ordersGet({
      id: orderId,
    });

    return order.result;
  } catch (error) {
    console.error('Error getting PayPal order details:', error);
    throw new Error('Failed to get PayPal order details');
  }
}

// Legacy function for backward compatibility
export async function executePayPalPayment(paymentId: string, payerId: string): Promise<boolean> {
  try {
    // This is now handled by capturePayPalPayment
    const result = await capturePayPalPayment(paymentId);
    return result.status === 'COMPLETED';
  } catch (error) {
    console.error('Error executing PayPal payment:', error);
    return false;
  }
}

export async function verifyPayPalWebhook(headers: Record<string, string>, body: string): Promise<boolean> {
  try {
    // TODO: Implement PayPal webhook verification
    // - Verify webhook signature
    // - Validate webhook authenticity
    // - Return verification result
    
    console.log('Verifying PayPal webhook', { headers, body });
    return true; // Placeholder
  } catch (error) {
    console.error('Error verifying PayPal webhook:', error);
    return false;
  }
}