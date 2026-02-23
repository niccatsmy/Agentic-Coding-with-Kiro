import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';

export interface ChatStackProps extends cdk.StackProps {
  environment: string;
}

export class ChatStack extends cdk.Stack {
  public readonly conversationsTable: dynamodb.Table;
  public readonly messagesTable: dynamodb.Table;
  public readonly api: apigateway.RestApi;
  public readonly chatHandler: lambda.Function;

  constructor(scope: Construct, id: string, props: ChatStackProps) {
    super(scope, id, props);

    const { environment } = props;

    // Task 1.1: Conversations Table
    this.conversationsTable = new dynamodb.Table(this, 'ConversationsTable', {
      tableName: `chatbot-${environment}-conversations`,
      partitionKey: { name: 'conversationId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      pointInTimeRecovery: true,
    });

    // GSI for user conversations
    this.conversationsTable.addGlobalSecondaryIndex({
      indexName: 'UserConversationsIndex',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'lastMessageAt', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Task 1.2: Messages Table
    this.messagesTable = new dynamodb.Table(this, 'MessagesTable', {
      tableName: `chatbot-${environment}-messages`,
      partitionKey: { name: 'conversationId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'timestamp', type: dynamodb.AttributeType.NUMBER },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      pointInTimeRecovery: true,
    });

    // Task 1.4: Lambda Function
    this.chatHandler = new lambda.Function(this, 'ChatHandler', {
      functionName: `chatbot-${environment}-chat-handler`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../backend/dist', {
        bundling: {
          image: lambda.Runtime.NODEJS_20_X.bundlingImage,
          command: [
            'bash', '-c',
            'cp -r . /asset-output/ && cd /asset-output && npm install --omit=dev',
          ],
          user: 'root',
        },
      }),
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        CONVERSATIONS_TABLE: this.conversationsTable.tableName,
        MESSAGES_TABLE: this.messagesTable.tableName,
        BEDROCK_MODEL_ID: 'anthropic.claude-3-sonnet-20240229-v1:0',
        ENVIRONMENT: environment,
      },
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Grant permissions
    this.conversationsTable.grantReadWriteData(this.chatHandler);
    this.messagesTable.grantReadWriteData(this.chatHandler);

    // Bedrock permissions
    this.chatHandler.addToRolePolicy(new iam.PolicyStatement({
      actions: ['bedrock:InvokeModel'],
      resources: ['*'],
    }));

    // Task 1.3: API Gateway
    this.api = new apigateway.RestApi(this, 'ChatApi', {
      restApiName: `chatbot-${environment}-api`,
      description: 'AI Chat Conversations API',
      deployOptions: {
        stageName: environment,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
        metricsEnabled: true,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    const integration = new apigateway.LambdaIntegration(this.chatHandler);

    // POST /conversations
    const conversations = this.api.root.addResource('conversations');
    conversations.addMethod('POST', integration);
    conversations.addMethod('GET', integration);

    // GET /conversations/{id}
    const conversation = conversations.addResource('{id}');
    conversation.addMethod('GET', integration);

    // POST /conversations/{id}/messages
    const messages = conversation.addResource('messages');
    messages.addMethod('POST', integration);
    messages.addMethod('GET', integration);

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: this.api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'ConversationsTableName', {
      value: this.conversationsTable.tableName,
    });

    new cdk.CfnOutput(this, 'MessagesTableName', {
      value: this.messagesTable.tableName,
    });
  }
}
