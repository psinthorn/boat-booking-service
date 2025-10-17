import { NextRequest, NextResponse } from 'next/server';
import { Client, MiddlewareConfig, WebhookEvent, validateSignature } from '@line/bot-sdk';
import { handleLINEMessage } from '@/lib/services/lineService';

// Validate LINE configuration
function validateLineConfig() {
  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  
  if (!channelAccessToken || !channelSecret) {
    throw new Error('LINE_CHANNEL_ACCESS_TOKEN and LINE_CHANNEL_SECRET must be configured');
  }
  
  return { channelAccessToken, channelSecret };
}

// Initialize LINE Bot client
function getLineClient(): Client {
  const config = validateLineConfig();
  return new Client({
    channelAccessToken: config.channelAccessToken,
  });
}

// Verify LINE webhook signature
function verifyLineSignature(body: string, signature: string): boolean {
  try {
    const channelSecret = process.env.LINE_CHANNEL_SECRET;
    if (!channelSecret) {
      console.error('LINE_CHANNEL_SECRET is not configured');
      return false;
    }

    return validateSignature(body, channelSecret, signature);
  } catch (error) {
    console.error('Error verifying LINE signature:', error);
    return false;
  }
}

// Process LINE webhook events
async function processLineEvents(events: WebhookEvent[]): Promise<void> {
  const client = getLineClient();
  
  try {
    const processPromises = events.map(async (event) => {
      console.log('Processing LINE event:', {
        type: event.type,
        source: event.source.type,
        userId: event.source.userId
      });

      try {
        // Handle different event types
        switch (event.type) {
          case 'message':
            if (event.message.type === 'text') {
              const userId = event.source.userId;
              if (userId) {
                const responses = await handleLINEMessage(
                  userId,
                  event.message.text,
                  event.message.type
                );

                // Send responses back to user
                if (responses && responses.length > 0) {
                  const replyMessages = responses.map(response => {
                    if (response.type === 'text') {
                      return {
                        type: 'text' as const,
                        text: response.text || 'Sorry, I couldn\'t process your message.'
                      };
                    } else if (response.type === 'template') {
                      // Handle template messages (carousel, buttons, etc.)
                      return {
                        type: 'template' as const,
                        altText: response.text || 'Template message',
                        template: {
                          type: 'buttons' as const,
                          text: response.text || 'Please choose an option:',
                          actions: response.actions || []
                        }
                      };
                    }
                    return {
                      type: 'text' as const,
                      text: 'I received your message!'
                    };
                  });

                  await client.replyMessage(event.replyToken, replyMessages);
                }
              }
            }
            break;

          case 'postback':
            // Handle postback events (button clicks, quick replies)
            const userId = event.source.userId;
            if (userId && event.postback.data) {
              console.log('Processing postback:', event.postback.data);
              
              const responses = await handleLINEMessage(
                userId,
                event.postback.data,
                'postback'
              );

              if (responses && responses.length > 0) {
                const replyMessages = responses.map(response => ({
                  type: 'text' as const,
                  text: response.text || 'Thank you for your selection!'
                }));

                await client.replyMessage(event.replyToken, replyMessages);
              }
            }
            break;

          case 'follow':
            // Handle when user follows/adds the bot
            const followUserId = event.source.userId;
            if (followUserId) {
              await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '🚢 Welcome to our Boat Booking Service!\n\nI can help you book amazing boat trips. Type "start" to begin your booking journey!'
              });
            }
            break;

          case 'unfollow':
            // Handle when user unfollows/blocks the bot
            console.log('User unfollowed the bot:', event.source.userId);
            break;

          default:
            console.log('Unhandled event type:', event.type);
        }
      } catch (eventError) {
        console.error('Error processing individual LINE event:', eventError);
        
        // Send error message to user if possible
        if ('replyToken' in event) {
          try {
            await client.replyMessage(event.replyToken, {
              type: 'text',
              text: 'Sorry, I encountered an error processing your request. Please try again later.'
            });
          } catch (replyError) {
            console.error('Error sending error message:', replyError);
          }
        }
      }
    });

    await Promise.all(processPromises);
    console.log(`Successfully processed ${events.length} LINE events`);
  } catch (error) {
    console.error('Error processing LINE events:', error);
    throw error;
  }
}

// LINE Webhook Handler (Phase 3)
export async function POST(request: NextRequest) {
  try {
    // Get the raw body for signature verification
    const body = await request.text();
    
    // Get LINE signature from headers
    const signature = request.headers.get('x-line-signature');
    
    if (!signature) {
      console.error('Missing LINE signature header');
      return NextResponse.json(
        { error: 'Missing signature header' },
        { status: 400 }
      );
    }

    // Verify LINE webhook signature
    const isValidSignature = verifyLineSignature(body, signature);
    
    if (!isValidSignature) {
      console.error('Invalid LINE signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse the webhook payload
    let webhookPayload;
    try {
      webhookPayload = JSON.parse(body);
    } catch (parseError) {
      console.error('Error parsing LINE webhook payload:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    // Validate webhook payload structure
    if (!webhookPayload.events || !Array.isArray(webhookPayload.events)) {
      console.error('Invalid webhook payload structure');
      return NextResponse.json(
        { error: 'Invalid payload structure' },
        { status: 400 }
      );
    }

    console.log(`Received ${webhookPayload.events.length} LINE webhook events`);

    // Process all events
    await processLineEvents(webhookPayload.events);

    // Return success response
    return NextResponse.json({ status: 'success' }, { status: 200 });

  } catch (error) {
    console.error('LINE webhook error:', error);
    
    // Return error response
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    );
  }
}

// Handle unsupported HTTP methods
export async function GET() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'LINE webhook only supports POST requests'
  }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'LINE webhook only supports POST requests'
  }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({
    error: 'Method not allowed',
    message: 'LINE webhook only supports POST requests'
  }, { status: 405 });
}