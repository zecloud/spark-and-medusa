targetScope = 'resourceGroup'

param location string = resourceGroup().location
param tags object = {}
param resourceSuffix string
param environmentName string

@secure()
param postgresAdminPassword string

@secure()
param jwtSecret string

@secure()
param cookieSecret string

@secure()
param medusaAdminEmail string

@secure()
param medusaAdminPassword string

@description('Allowed CORS origins for Medusa store/auth. Leave empty to auto-detect from the deployed SWA URL.')
param storeCorsOrigin string = ''

@description('URL publique du backend Medusa (ex. https://ca-medusa-server-xxxx.region.azurecontainerapps.io). Laisser vide au premier déploiement, puis définir MEDUSA_BACKEND_URL et redéployer.')
param medusaBackendUrl string = ''

var postgresAdminUser = 'medusaadmin'
var postgresDbName = 'medusa'

// ── Log Analytics Workspace ──────────────────────────────────────────────────
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-${resourceSuffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

// ── Application Insights ─────────────────────────────────────────────────────
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'appi-${resourceSuffix}'
  location: location
  tags: tags
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logAnalytics.id
  }
}

// ── Container Registry ───────────────────────────────────────────────────────
resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: take(replace(toLower('cr${environmentName}${resourceSuffix}'), '-', ''), 50)
  location: location
  tags: tags
  sku: { name: 'Basic' }
  properties: {
    adminUserEnabled: false
  }
}

// ── Managed Identity (pour pull ACR sans mot de passe) ──────────────────────
resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-${resourceSuffix}'
  location: location
  tags: tags
}

resource acrPullRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(acr.id, identity.id, 'acrpull')
  scope: acr
  properties: {
    principalId: identity.properties.principalId
    // AcrPull built-in role
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '7f951dda-4ed3-4680-a7ca-43fe172d538d')
    principalType: 'ServicePrincipal'
  }
}

// ── Key Vault ────────────────────────────────────────────────────────────────
resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'kv-${resourceSuffix}'
  location: location
  tags: tags
  properties: {
    sku: { family: 'A', name: 'standard' }
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 7
  }
}

// Rôle Key Vault Secrets User pour la managed identity
resource kvSecretsUserRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(keyVault.id, identity.id, 'kv-secrets-user')
  scope: keyVault
  properties: {
    principalId: identity.properties.principalId
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '4633458b-17de-408a-b874-0445c86b69e6')
    principalType: 'ServicePrincipal'
  }
}

// ── PostgreSQL Flexible Server ───────────────────────────────────────────────
resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2022-12-01' = {
  name: 'psql-${resourceSuffix}'
  location: location
  tags: tags
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '16'
    administratorLogin: postgresAdminUser
    administratorLoginPassword: postgresAdminPassword
    network: {
      publicNetworkAccess: 'Enabled'
    }
    storage: {
      storageSizeGB: 32
    }
    highAvailability: { mode: 'Disabled' }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
  }
}

resource postgresDb 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2022-12-01' = {
  parent: postgres
  name: postgresDbName
  properties: {
    charset: 'UTF8'
    collation: 'en_US.utf8'
  }
}

// Autoriser les services Azure (Container Apps → PostgreSQL)
resource postgresFirewall 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2022-12-01' = {
  parent: postgres
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

// ── Redis Cache ──────────────────────────────────────────────────────────────
resource redis 'Microsoft.Cache/Redis@2023-08-01' = {
  name: 'redis-${resourceSuffix}'
  location: location
  tags: tags
  properties: {
    sku: {
      family: 'C'
      capacity: 0
      name: 'Basic'
    }
    enableNonSslPort: false
    minimumTlsVersion: '1.2'
  }
}

// ── Container Apps Environment ───────────────────────────────────────────────
resource containerAppsEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-${resourceSuffix}'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
    daprAIInstrumentationKey: appInsights.properties.InstrumentationKey
  }
}

// ── Variables communes Medusa ────────────────────────────────────────────────
var databaseUrl = 'postgresql://${uriComponent(postgresAdminUser)}:${uriComponent(postgresAdminPassword)}@${postgres.properties.fullyQualifiedDomainName}:5432/${postgresDbName}?sslmode=require'
var redisUrl = 'rediss://:${redis.listKeys().primaryKey}@${redis.properties.hostName}:${redis.properties.sslPort}'
// Use the SWA hostname automatically when storeCorsOrigin is not explicitly set.
// This ensures browsers never receive Access-Control-Allow-Origin: * in response
// to credentialed requests (cookies/JWT), which browsers always reject.
var effectiveStoreCors = empty(storeCorsOrigin) ? 'https://${staticWebApp.properties.defaultHostname}' : storeCorsOrigin
// Include the server's own URL in ADMIN_CORS and AUTH_CORS so the admin dashboard
// (served from the same origin) can authenticate.
var adminAndAuthCors = empty(medusaBackendUrl) ? effectiveStoreCors : '${effectiveStoreCors},${medusaBackendUrl}'

// ── Medusa Server Container App ──────────────────────────────────────────────
resource medusaServer 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-medusa-server-${resourceSuffix}'
  location: location
  tags: union(tags, { 'azd-service-name': 'medusa-server' })
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${identity.id}': {}
    }
  }
  properties: {
    environmentId: containerAppsEnv.id
    configuration: {
      ingress: {
        external: true
        targetPort: 9000
        transport: 'auto'
      }
      registries: [
        {
          server: acr.properties.loginServer
          identity: identity.id
        }
      ]
      secrets: [
        { name: 'database-url', value: databaseUrl }
        { name: 'redis-url', value: redisUrl }
        { name: 'jwt-secret', value: jwtSecret }
        { name: 'cookie-secret', value: cookieSecret }
        { name: 'medusa-admin-email', value: medusaAdminEmail }
        { name: 'medusa-admin-password', value: medusaAdminPassword }
      ]
    }
    template: {
      containers: [
        {
          name: 'medusa-server'
          // Placeholder: AZD remplacera par l'image buildée
          image: 'mcr.microsoft.com/azuredocs/containerapps-helloworld:latest'
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
          env: [
            { name: 'NODE_ENV', value: 'production' }
            { name: 'MEDUSA_WORKER_MODE', value: 'server' }
            { name: 'DISABLE_MEDUSA_ADMIN', value: 'false' }
            { name: 'PORT', value: '9000' }
            { name: 'DATABASE_URL', secretRef: 'database-url' }
            { name: 'REDIS_URL', secretRef: 'redis-url' }
            { name: 'JWT_SECRET', secretRef: 'jwt-secret' }
            { name: 'COOKIE_SECRET', secretRef: 'cookie-secret' }
            { name: 'MEDUSA_ADMIN_EMAIL', secretRef: 'medusa-admin-email' }
            { name: 'MEDUSA_ADMIN_PASSWORD', secretRef: 'medusa-admin-password' }
            { name: 'STORE_CORS', value: effectiveStoreCors }
            { name: 'ADMIN_CORS', value: adminAndAuthCors }
            { name: 'AUTH_CORS', value: adminAndAuthCors }
            { name: 'MEDUSA_BACKEND_URL', value: medusaBackendUrl }
          ]
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 3
        rules: [
          {
            name: 'http-scaling'
            http: {
              metadata: {
                concurrentRequests: '10'
              }
            }
          }
        ]
      }
    }
  }
}

// ── Medusa Worker Container App ──────────────────────────────────────────────
resource medusaWorker 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-medusa-worker-${resourceSuffix}'
  location: location
  tags: union(tags, { 'azd-service-name': 'medusa-worker' })
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${identity.id}': {}
    }
  }
  properties: {
    environmentId: containerAppsEnv.id
    configuration: {
      registries: [
        {
          server: acr.properties.loginServer
          identity: identity.id
        }
      ]
      secrets: [
        { name: 'database-url', value: databaseUrl }
        { name: 'redis-url', value: redisUrl }
        { name: 'jwt-secret', value: jwtSecret }
        { name: 'cookie-secret', value: cookieSecret }
      ]
    }
    template: {
      containers: [
        {
          name: 'medusa-worker'
          image: 'mcr.microsoft.com/azuredocs/containerapps-helloworld:latest'
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'NODE_ENV', value: 'production' }
            { name: 'MEDUSA_WORKER_MODE', value: 'worker' }
            { name: 'DISABLE_MEDUSA_ADMIN', value: 'true' }
            { name: 'PORT', value: '9000' }
            { name: 'DATABASE_URL', secretRef: 'database-url' }
            { name: 'REDIS_URL', secretRef: 'redis-url' }
            { name: 'JWT_SECRET', secretRef: 'jwt-secret' }
            { name: 'COOKIE_SECRET', secretRef: 'cookie-secret' }
          ]
        }
      ]
      scale: {
        minReplicas: 0
        maxReplicas: 2
      }
    }
  }
}

// ── Static Web App (Frontend Spark) ─────────────────────────────────────────
// Note: SWA Free tier requires westeurope (francecentral not supported)
resource staticWebApp 'Microsoft.Web/staticSites@2023-01-01' = {
  name: 'swa-${resourceSuffix}'
  location: 'westeurope'
  tags: union(tags, { 'azd-service-name': 'frontend' })
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {}
}

// ── Outputs ──────────────────────────────────────────────────────────────────
output containerRegistryEndpoint string = acr.properties.loginServer
output containerRegistryName string = acr.name
output keyVaultName string = keyVault.name
output medusaServerUrl string = 'https://${medusaServer.properties.configuration.ingress.fqdn}'
output frontendUrl string = 'https://${staticWebApp.properties.defaultHostname}'
