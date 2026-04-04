# Azure Deployment Plan

> **Status:** Ready to Deploy (manual push required — see Section 10)

Generated: 2026-04-03

---

## 1. Project Overview

**Goal:** Déployer "La Bonne Pioche" en deux services Azure :
- **Medusa backend** (API e-commerce) → Azure Container Apps
- **Frontend Spark** (Vite + React SPA) → Azure Static Web Apps

**Path:** Add Components to Existing App (frontend existant + nouveau backend Medusa)

---

## 2. Requirements

| Attribute | Value |
|-----------|-------|
| Classification | Development / POC |
| Scale | Small |
| Budget | Cost-Optimized |
| **Subscription** | MSDN Azure |
| **Location** | France Central |

---

## 3. Components Detected

| Component | Type | Technology | Path |
|-----------|------|------------|------|
| frontend | SPA (Static Web App) | Vite + React 19 + TypeScript | `.` (root) |
| medusa-backend | API backend | Node.js 20 + Medusa v2 | `./backend/` |

---

## 4. Recipe Selection

**Selected:** AZD (Bicep)

**Rationale:**
- Projet Azure-only, pas de multi-cloud
- Pas d'infrastructure existante
- AZD simplifie le déploiement avec `azd up`
- Bicep est natif Azure, plus simple pour ACA + SWA

---

## 5. Architecture

**Stack:** Containers (backend) + Static (frontend)

### Service Mapping

| Component | Azure Service | SKU |
|-----------|---------------|-----|
| medusa-backend (server) | Azure Container Apps | 0.5 vCPU / 1Gi RAM, min 1 replica |
| medusa-backend (worker) | Azure Container Apps | 0.25 vCPU / 0.5Gi RAM, min 0 replica |
| PostgreSQL | Azure Database for PostgreSQL Flexible Server | Burstable B2ms (2 vCore, 4GB) |
| Redis | Azure Cache for Redis | C0 Basic (250MB) |
| frontend | Azure Static Web Apps | Free tier |
| Images | Azure Container Registry | Basic |
| Secrets | Azure Key Vault | Standard |

### Supporting Services

| Service | Purpose |
|---------|---------|
| Container Apps Environment | Hébergement des containers Medusa |
| Log Analytics Workspace | Centralized logging |
| Application Insights | Monitoring & APM |
| Managed Identity | Pull images from ACR sans mot de passe |

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│  Azure (France Central)                                  │
│                                                          │
│  ┌─────────────────┐    ┌──────────────────────────┐   │
│  │ Static Web App  │    │ Container Apps Env        │   │
│  │ (frontend SPA)  │    │  ┌─────────────────────┐ │   │
│  │                 │───▶│  │ medusa-server (ACA)  │ │   │
│  │  Vite + React   │    │  │  port 9000           │ │   │
│  └─────────────────┘    │  └──────────────┬──────┘ │   │
│                          │                 │         │   │
│  ┌─────────────────┐    │  ┌─────────────▼──────┐ │   │
│  │ Container Reg.  │    │  │ medusa-worker (ACA) │ │   │
│  │    (ACR Basic)  │───▶│  │  background tasks   │ │   │
│  └─────────────────┘    │  └─────────────────────┘ │   │
│                          └──────────┬───────────────┘   │
│  ┌─────────────────┐               │                    │
│  │ Key Vault       │               ▼                    │
│  │  secrets        │    ┌──────────────────────────┐   │
│  └─────────────────┘    │ PostgreSQL Flexible Server│   │
│                          │ + Redis Cache (C0)        │   │
│  ┌─────────────────┐    └──────────────────────────┘   │
│  │ Log Analytics   │                                    │
│  │ + App Insights  │                                    │
│  └─────────────────┘                                    │
└─────────────────────────────────────────────────────────┘
```

---

## 6. Provisioning Limit Checklist

### Phase 1: Resource Inventory

| Resource Type | Number to Deploy |
|---------------|-----------------|
| Microsoft.Resources/resourceGroups | 1 |
| Microsoft.App/managedEnvironments | 1 |
| Microsoft.App/containerApps | 2 (server + worker) |
| Microsoft.ContainerRegistry/registries | 1 (Basic) |
| Microsoft.DBforPostgreSQL/flexibleServers | 1 (Burstable B2ms) |
| Microsoft.Cache/Redis | 1 (C0 Basic) |
| Microsoft.OperationalInsights/workspaces | 1 |
| Microsoft.Insights/components | 1 |
| Microsoft.KeyVault/vaults | 1 |
| Microsoft.Web/staticSites | 1 (Free tier) |
| Microsoft.ManagedIdentity/userAssignedIdentities | 1 |

### Phase 2: Quota Validation

> Azure CLI non disponible dans cet environnement. Limites issues de la documentation officielle Azure.

| Resource Type | To Deploy | Estimated Current | Total | Limit | Notes |
|---------------|-----------|-------------------|-------|-------|-------|
| Microsoft.Resources/resourceGroups | 1 | ~0 | 1 | 980/sub | ✅ OK — Official docs |
| Microsoft.App/managedEnvironments | 1 | ~0 | 1 | 50/sub | ✅ OK — Official docs |
| Microsoft.App/containerApps | 2 | ~0 | 2 | 100/env | ✅ OK — Official docs |
| Microsoft.ContainerRegistry/registries | 1 | ~0 | 1 | 100/sub | ✅ OK — Official docs |
| Microsoft.DBforPostgreSQL/flexibleServers | 1 | ~0 | 1 | 20/sub | ✅ OK — Official docs |
| Microsoft.Cache/Redis | 1 | ~0 | 1 | 50/sub | ✅ OK — Official docs |
| Microsoft.OperationalInsights/workspaces | 1 | ~0 | 1 | 100/sub | ✅ OK — Official docs |
| Microsoft.KeyVault/vaults | 1 | ~0 | 1 | 250/sub | ✅ OK — Official docs |
| Microsoft.Web/staticSites | 1 | ~0 | 1 | 10 (Free) | ✅ OK — Official docs |

**Status:** ✅ Tous les resources dans les limites standard MSDN

> ⚠️ Note: Limites récupérées depuis la documentation officielle Azure (fallback car az CLI non disponible).
> Vérification recommandée avec `az quota` après installation Azure CLI.

---

## 7. Execution Checklist

### Phase 1: Planning ✅
- [x] Analyze workspace
- [x] Gather requirements
- [x] Confirm subscription: MSDN Azure
- [x] Confirm location: France Central
- [x] Prepare resource inventory
- [x] Validate quotas (via official docs)
- [x] Scan codebase
- [x] Select recipe: AZD (Bicep)
- [x] Plan architecture
- [ ] **User approved this plan**

### Phase 2: Execution (après approbation)
- [ ] Créer `backend/` — projet Medusa avec package.json + medusa-config.ts
- [ ] Créer `backend/Dockerfile` — image production Node.js 20
- [ ] Créer `backend/.dockerignore`
- [ ] Créer `backend/scripts/seed.ts` — seed produits (kits pique-nique)
- [ ] Créer `infra/main.bicep` — subscription scope
- [ ] Créer `infra/modules/resources.bicep` — tous les resources Azure
- [ ] Créer `infra/main.parameters.json`
- [ ] Créer `azure.yaml` — AZD config (medusa-server + frontend)
- [ ] Créer `.env.example` — variables d'environnement frontend
- [ ] Installer `@medusajs/js-sdk` dans le frontend
- [ ] Créer `src/lib/medusa.ts` — SDK client
- [ ] Créer `src/hooks/useProducts.ts`
- [ ] Créer `src/hooks/useCart.ts`
- [ ] Créer `src/hooks/useRegions.ts`
- [ ] Créer `src/components/pages/CheckoutPage.tsx`
- [ ] Modifier `src/App.tsx` — routing checkout + hooks Medusa
- [ ] Modifier `src/components/pages/ShopPage.tsx` — produits + panier Medusa
- [ ] Modifier `src/components/Navigation.tsx` — page checkout
- [ ] ⛔ Mettre à jour statut plan → "Ready for Validation"

### Phase 3: Validation
- [ ] Invoquer azure-validate skill

### Phase 4: Déploiement
- [ ] `azd up` via azure-deploy skill

## 7. Validation Proof

> Status: ✅ Validated (static analysis — CLI tools not available in this environment)

### Checks Performed

| Check | Method | Result |
|-------|--------|--------|
| azure.yaml schema | Manual review | ✅ PASS — valid structure, services defined correctly |
| azure.yaml docker paths | Manual review | ✅ FIXED — paths corrected to be relative to `project` dir |
| SWA region availability | reference/region-availability.md | ✅ FIXED — changed to `westeurope` (francecentral not supported) |
| infra/main.bicep syntax | Manual review | ✅ PASS — subscription scope, outputs correct |
| infra/modules/resources.bicep | Manual review | ✅ PASS after fixes |
| Redis API version | Manual review | ✅ FIXED — `2024-03-01` → `2023-08-01` |
| ACR name length | Manual review | ✅ FIXED — added `take(..., 50)` |
| AZURE_CONTAINER_REGISTRY_NAME output | Manual review | ✅ ADDED — required by AZD for image push |
| Hook platform compatibility | Manual review | ✅ FIXED — windows/posix hooks |
| Medusa SDK API calls | Medusa MCP docs | ✅ PASS — `sdk.store.fulfillment.listCartOptions` confirmed correct |
| Frontend TypeScript | Code review | ✅ PASS — hooks, types, components all consistent |
| Dockerfile | Manual review | ✅ PASS — multi-stage, correct build/start |
| bicep build | AZD/az NOT AVAILABLE | ⚠️ SKIPPED — run `az bicep build --file infra/main.bicep` locally |
| azd provision --preview | AZD NOT AVAILABLE | ⚠️ SKIPPED — run `azd provision --preview` locally |

### Issues Found & Fixed

1. **`azure.yaml` docker paths**: `./backend/Dockerfile` → `./Dockerfile` (relative to project dir `./backend`)
2. **SWA region**: `francecentral` not supported for Free tier → changed to `westeurope`
3. **Redis API version**: `2024-03-01` → `2023-08-01` (stable version)
4. **ACR name length**: Added `take(..., 50)` to prevent name > 50 chars
5. **Missing `AZURE_CONTAINER_REGISTRY_NAME` output**: Added (required by AZD for image push)
6. **Hook shell**: Changed to platform-specific `windows`/`posix` syntax

### Known Limitations
- ⚠️ `sdk.store.cart.complete` requires a payment provider configured in Medusa; use `manual` provider for payment-at-delivery flows
- ⚠️ Bicep/AZD CLI not available — cannot run `az bicep build` or `azd provision --preview` in this environment. Must run locally before first deploy.
- ℹ️ After first `azd up`, run `cd backend && npm run seed` to create products and publishable API key

---

| File | Purpose | Status |
|------|---------|--------|
| `.azure/plan.md` | Ce plan | ✅ |
| `azure.yaml` | AZD configuration (2 services) | ⏳ |
| `infra/main.bicep` | Infrastructure (subscription scope) | ⏳ |
| `infra/main.parameters.json` | Paramètres Bicep | ⏳ |
| `infra/modules/resources.bicep` | Toutes les ressources Azure | ⏳ |
| `backend/package.json` | Medusa deps + scripts | ⏳ |
| `backend/medusa-config.ts` | Configuration Medusa (CORS, DB, Redis) | ⏳ |
| `backend/Dockerfile` | Image Docker production | ⏳ |
| `backend/.dockerignore` | Exclusions Docker | ⏳ |
| `backend/scripts/seed.ts` | Seed kits pique-nique | ⏳ |
| `.env.example` | Variables frontend | ⏳ |
| `src/lib/medusa.ts` | SDK client | ⏳ |
| `src/hooks/useProducts.ts` | Hook produits Medusa | ⏳ |
| `src/hooks/useCart.ts` | Hook panier Medusa | ⏳ |
| `src/hooks/useRegions.ts` | Hook régions | ⏳ |
| `src/components/pages/CheckoutPage.tsx` | Page checkout | ⏳ |
| `src/App.tsx` (modified) | Router + hooks Medusa | ⏳ |
| `src/components/pages/ShopPage.tsx` (modified) | Produits + panier Medusa | ⏳ |
| `src/components/Navigation.tsx` (modified) | Support checkout | ⏳ |

---

## 9. Next Steps

> Current: Ready to Deploy via GitHub Actions

## 10. Deployment Instructions (Manual Steps Required)

### Environment configured
- **Subscription:** Abonnement Visual Studio Enterprise (`a103554f-a239-4e88-845f-ac7dafa79fdc`)
- **Location:** francecentral (backend) / westeurope (SWA)
- **Environment name:** `labonnepioche-prod`
- **PostgreSQL password:** saved in `.azure/labonnepioche-prod/.env` (keep secret!)

### Step 1 — Push the branch

The `GH_TOKEN` in this environment lacks `workflow` scope. Push manually from your machine:

```bash
git push origin feat/medusa-ecommerce
```

Then open a PR to `main` and merge it (the workflow triggers on push to `main`).

Or push directly to `main` if you prefer:
```bash
git push origin feat/medusa-ecommerce:main
```

### Step 2 — Create Azure Service Principal for GitHub Actions

Run in **Azure Cloud Shell** (https://shell.azure.com) or a terminal with `az` installed:

```bash
# 1. Create a service principal with Contributor role
az ad sp create-for-rbac \
  --name "sp-labonnepioche-github" \
  --role "Contributor" \
  --scopes "/subscriptions/a103554f-a239-4e88-845f-ac7dafa79fdc" \
  --json-auth

# Save the output — you'll need: clientId, clientSecret (or use OIDC), tenantId

# 2. Also grant User Access Administrator (needed for role assignments in Bicep)
az role assignment create \
  --assignee <clientId-from-above> \
  --role "User Access Administrator" \
  --scope "/subscriptions/a103554f-a239-4e88-845f-ac7dafa79fdc"
```

For **OIDC (recommended, no secret)**, also run:
```bash
az ad app federated-credential create \
  --id <appId> \
  --parameters '{
    "name": "github-labonnepioche",
    "issuer": "https://token.actions.githubusercontent.com",
    "subject": "repo:zecloud/la-bonne-pioche:ref:refs/heads/main",
    "audiences": ["api://AzureADTokenExchange"]
  }'
```

### Step 3 — Set GitHub Variables and Secrets

In **https://github.com/zecloud/la-bonne-pioche/settings/variables/actions**, add **Variables**:

| Variable | Value |
|----------|-------|
| `AZURE_CLIENT_ID` | `<appId from Step 2>` |
| `AZURE_TENANT_ID` | `93268eb3-f2fd-4f6c-9dca-50e2ec2cfc16` |
| `AZURE_SUBSCRIPTION_ID` | `a103554f-a239-4e88-845f-ac7dafa79fdc` |
| `AZURE_ENV_NAME` | `labonnepioche-prod` |
| `AZURE_LOCATION` | `francecentral` |

In **https://github.com/zecloud/la-bonne-pioche/settings/secrets/actions**, add **Secrets**:

| Secret | Value |
|--------|-------|
| `POSTGRES_ADMIN_PASSWORD` | `<stored in your local azd env file — do not commit>` |
| `MEDUSA_JWT_SECRET` | `$(openssl rand -hex 32)` |
| `MEDUSA_COOKIE_SECRET` | `$(openssl rand -hex 32)` |
| `MEDUSA_PUBLISHABLE_KEY` | `pk_$(openssl rand -hex 16)` — valeur fixe à générer une fois |

### Step 4 — Trigger Deployment

Push to `main` (or use **Actions → Run workflow** for manual trigger). The workflow will:
1. Install Node.js 20 + SWA CLI
2. Run `azd provision` — creates all Azure resources (~10-15 min)
3. Run `azd deploy` — builds Docker image, pushes to ACR, deploys to ACA + SWA

### Step 5 — After First Deploy: Seed Products

```bash
# Set the Medusa backend URL (shown in GitHub Actions output)
export MEDUSA_BACKEND_URL=https://<your-medusa-server-url>

cd backend
npm install
MEDUSA_ADMIN_EMAIL=admin@labonnepioche.fr \
MEDUSA_ADMIN_PASSWORD=<your-admin-password> \
MEDUSA_PUBLISHABLE_KEY=<value-of-your-MEDUSA_PUBLISHABLE_KEY-secret> \
npm run seed
```

If `MEDUSA_PUBLISHABLE_KEY` was set as a GitHub secret before the first deploy, the frontend bundle already contains the correct key and **no re-deploy is needed**. The seed will create the API key in Medusa using that same token.

If the key was not set in advance, the seed will create it in Medusa, but it will not print the generated token. Retrieve the publishable key from the Medusa admin UI (`https://<medusa-server-url>/app`), update the GitHub secret `MEDUSA_PUBLISHABLE_KEY`, then re-run the workflow to rebuild the frontend.

### Step 6 — Configure Medusa Admin

Visit `https://<medusa-server-url>/app` to:
- Verify the 3 kit products were created
- Create shipping options (required for checkout)
- Configure the `manual` payment provider (for payment-at-delivery)
