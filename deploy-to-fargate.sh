#!/bin/bash

set -e

# --- Config ---
AWS_REGION="us-east-1"
AWS_ACCOUNT_ID="659756179085"
REPO_NAME="metro-one-cop-repo"
IMAGE_TAG="latest"
CLUSTER_NAME="cop-dev-cluster"
SERVICE_NAME="cop-task-fam-service-bycw4hvb"
TASK_DEF_NAME="cop-task-fam"

# --- Derived values ---
ECR_URI="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO_NAME"

echo "🛠  Building Docker image..."
docker build -t $REPO_NAME .

echo "🔖 Tagging image..."
docker tag $REPO_NAME:latest $ECR_URI:$IMAGE_TAG

echo "🔐 Logging in to Amazon ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI

echo "📤 Pushing image to ECR..."
docker push $ECR_URI:$IMAGE_TAG
echo "🚀 Forcing ECS service redeployment..."

aws ecs update-service \
  --cluster $CLUSTER_NAME \
  --service $SERVICE_NAME \
  --force-new-deployment \
  --query "service.deployments[*].{Status:status,TaskDef:taskDefinition}" \
  --output table

echo "✅ Redeployment complete!"