targetScope = 'subscription'

@minLength(1)
@maxLength(64)
@description('Nom de l\'environnement AZD')
param environmentName string

@minLength(1)
@description('Région Azure de déploiement')
param location string

@secure()
@description('Mot de passe administrateur PostgreSQL')
param postgresAdminPassword string

@secure()
@description('Secret JWT pour Medusa (générer avec: openssl rand -hex 32)')
param jwtSecret string

@secure()
@description('Secret cookie pour Medusa (générer avec: openssl rand -hex 32)')
param cookieSecret string

@secure()
@description('Email de l\'administrateur Medusa initial')
param medusaAdminEmail string

@secure()
@description('Mot de passe de l\'administrateur Medusa initial')
param medusaAdminPassword string

@description('URL publique du backend Medusa (ex. https://ca-medusa-server-xxxx.region.azurecontainerapps.io). Laisser vide au premier déploiement, puis définir MEDUSA_BACKEND_URL et redéployer.')
param medusaBackendUrl string = ''

var resourceSuffix = take(uniqueString(subscription().id, environmentName, location), 6)
var tags = { 'azd-env-name': environmentName }

resource rg 'Microsoft.Resources/resourceGroups@2023-07-01' = {
  name: 'rg-${environmentName}'
  location: location
  tags: tags
}

module resources './modules/resources.bicep' = {
  name: 'resources'
  scope: rg
  params: {
    location: location
    tags: tags
    resourceSuffix: resourceSuffix
    environmentName: environmentName
    postgresAdminPassword: postgresAdminPassword
    jwtSecret: jwtSecret
    cookieSecret: cookieSecret
    medusaAdminEmail: medusaAdminEmail
    medusaAdminPassword: medusaAdminPassword
    medusaBackendUrl: medusaBackendUrl
  }
}

// Outputs: noms UPPERCASE → variables AZD env
output AZURE_RESOURCE_GROUP string = rg.name
output AZURE_CONTAINER_REGISTRY_ENDPOINT string = resources.outputs.containerRegistryEndpoint
output AZURE_CONTAINER_REGISTRY_NAME string = resources.outputs.containerRegistryName
output AZURE_KEY_VAULT_NAME string = resources.outputs.keyVaultName
output MEDUSA_SERVER_URL string = resources.outputs.medusaServerUrl
output FRONTEND_URL string = resources.outputs.frontendUrl
