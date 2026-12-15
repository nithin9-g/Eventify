import { defineBackend } from '@aws-amplify/backend';
import { Effect, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { data } from './data/resource';
import { aiPlanner } from './functions/ai-planner/resource';

const backend = defineBackend({
  data,
  aiPlanner,
});

backend.aiPlanner.resources.lambda.addToRolePolicy(
  new PolicyStatement({
    effect: Effect.ALLOW,
    actions: ['bedrock:InvokeModel'],
    resources: ['*'],
  })
);
