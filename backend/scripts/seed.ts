/**
 * Seed script: crée les produits La Bonne Pioche dans Medusa
 * Usage: npm run seed (après que le serveur tourne)
 */

const MEDUSA_URL = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")
const EMAIL = process.env.MEDUSA_ADMIN_EMAIL
const PASSWORD = process.env.MEDUSA_ADMIN_PASSWORD

if (!EMAIL || !PASSWORD) {
  console.error("❌ MEDUSA_ADMIN_EMAIL et MEDUSA_ADMIN_PASSWORD sont requis.")
  process.exit(1)
}

async function apiFetch<T = any>(url: string, options: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`❌ ${options.method} ${url} → ${res.status}: ${body}`)
  }
  return res.json()
}

async function getAdminToken(): Promise<string> {
  const data = await apiFetch<{ token: string }>(`${MEDUSA_URL}/auth/user/emailpass`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  if (!data.token) throw new Error("Auth response did not include a token")
  return data.token
}

async function seed() {
  console.log("🌱 Démarrage du seed La Bonne Pioche...")

  const token = await getAdminToken()
  console.log("✅ Authentification réussie")

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }

  // 1. Région France — réutilise si elle existe déjà
  console.log("📍 Vérification/Création de la région France...")
  const regionsData = await apiFetch<{ regions: any[] }>(`${MEDUSA_URL}/admin/regions?limit=50`, { method: "GET", headers })
  let region = regionsData.regions.find((r: any) => r.name === "France")
  if (region) {
    console.log(`♻️  Région existante réutilisée: ${region.id}`)
  } else {
    const created = await apiFetch<{ region: any }>(`${MEDUSA_URL}/admin/regions`, {
      method: "POST",
      headers,
      body: JSON.stringify({ name: "France", currency_code: "eur", countries: ["fr"] }),
    })
    region = created.region
    console.log(`✅ Région créée: ${region.id}`)
  }

  // 2. Sales Channel — réutilise si il existe déjà
  console.log("🛒 Vérification/Création du sales channel...")
  const scListData = await apiFetch<{ sales_channels: any[] }>(`${MEDUSA_URL}/admin/sales-channels?limit=50`, { method: "GET", headers })
  let sales_channel = scListData.sales_channels.find((sc: any) => sc.name === "La Bonne Pioche Web")
  if (sales_channel) {
    console.log(`♻️  Sales channel existant réutilisé: ${sales_channel.id}`)
  } else {
    const created = await apiFetch<{ sales_channel: any }>(`${MEDUSA_URL}/admin/sales-channels`, {
      method: "POST",
      headers,
      body: JSON.stringify({ name: "La Bonne Pioche Web" }),
    })
    sales_channel = created.sales_channel
    console.log(`✅ Sales channel créé: ${sales_channel.id}`)
  }

  // 3. Publishable API Key
  const predefinedToken = process.env.MEDUSA_PUBLISHABLE_KEY
  const maskToken = (t: string) => t.slice(0, 6) + "****" + t.slice(-4)
  console.log("🔑 Vérification/Création de la clé API publiable...")
  const keysData = await apiFetch<{ api_keys: any[] }>(`${MEDUSA_URL}/admin/api-keys?limit=50`, { method: "GET", headers })
  let api_key = keysData.api_keys.find((k: any) => k.title === "La Bonne Pioche Storefront")
  if (api_key) {
    console.log(`♻️  API Key existante réutilisée: ${api_key.id}`)
    if (predefinedToken && api_key.token !== predefinedToken) {
      console.log(`\n⚠️  La clé existante (${maskToken(api_key.token)}) ne correspond pas au secret GitHub MEDUSA_PUBLISHABLE_KEY.`)
      console.log(`    Vérifiez la valeur du secret GitHub MEDUSA_PUBLISHABLE_KEY dans les paramètres du dépôt.\n`)
    }
  } else {
    const body: Record<string, string> = { title: "La Bonne Pioche Storefront", type: "publishable" }
    if (predefinedToken) {
      body.token = predefinedToken
    }
    const created = await apiFetch<{ api_key: any }>(`${MEDUSA_URL}/admin/api-keys`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    })
    api_key = created.api_key
    console.log(`✅ API Key créée: ${maskToken(api_key.token)}`)
    if (!predefinedToken) {
      console.log(`\n⚠️  Aucun MEDUSA_PUBLISHABLE_KEY défini. Récupérez la clé depuis l'admin Medusa (Settings > API Keys)`)
      console.log(`    et ajoutez-la comme secret GitHub MEDUSA_PUBLISHABLE_KEY.\n`)
    }
  }

  // Associer la clé au sales channel (idempotent)
  await apiFetch(`${MEDUSA_URL}/admin/api-keys/${api_key.id}/sales-channels`, {
    method: "POST",
    headers,
    body: JSON.stringify({ add: [sales_channel.id] }),
  })

  // 4. Kits pique-nique
  const kits = [
    {
      title: "Kit Découverte",
      handle: "kit-decouverte",
      description: "Le kit idéal pour découvrir notre sélection. 3 bières artisanales soigneusement choisies accompagnées d'un tartinable artisanal.",
      status: "published",
      metadata: { items: ["3 bières artisanales", "1 tartinable artisanal"] },
      variants: [{ title: "Kit Découverte", prices: [{ amount: 2990, currency_code: "eur" }], inventory_quantity: 50, manage_inventory: true }],
    },
    {
      title: "Kit Gourmand",
      handle: "kit-gourmand",
      description: "Pour les amateurs de belles saveurs. 4 bières artisanales et 2 tartinables pour un apéro mémorable.",
      status: "published",
      metadata: { items: ["4 bières artisanales", "2 tartinables artisanaux", "1 planche apéro"] },
      variants: [{ title: "Kit Gourmand", prices: [{ amount: 4490, currency_code: "eur" }], inventory_quantity: 30, manage_inventory: true }],
    },
    {
      title: "Kit Festif",
      handle: "kit-festif",
      description: "Le summum de la convivialité ! 6 bières d'exception, 3 tartinables et des chips artisanales pour partager.",
      status: "published",
      metadata: { items: ["6 bières artisanales premium", "3 tartinables artisanaux", "1 planche apéro", "Chips artisanales"] },
      variants: [{ title: "Kit Festif", prices: [{ amount: 6490, currency_code: "eur" }], inventory_quantity: 20, manage_inventory: true }],
    },
  ]

  console.log("📦 Création des kits pique-nique...")
  const existingProds = await apiFetch<{ products: any[] }>(`${MEDUSA_URL}/admin/products?limit=50`, { method: "GET", headers })

  for (const kit of kits) {
    const existing = existingProds.products.find((p: any) => p.handle === kit.handle)
    if (existing) {
      console.log(`♻️  Produit déjà existant: ${existing.title} (${existing.id})`)
      await apiFetch(`${MEDUSA_URL}/admin/sales-channels/${sales_channel.id}/products`, {
        method: "POST",
        headers,
        body: JSON.stringify({ add: [existing.id] }),
      })
      continue
    }
    const { product } = await apiFetch<{ product: any }>(`${MEDUSA_URL}/admin/products`, {
      method: "POST",
      headers,
      body: JSON.stringify(kit),
    })
    console.log(`✅ Produit créé: ${product.title} (${product.id})`)

    await apiFetch(`${MEDUSA_URL}/admin/sales-channels/${sales_channel.id}/products`, {
      method: "POST",
      headers,
      body: JSON.stringify({ add: [product.id] }),
    })
  }

  console.log("\n🎉 Seed terminé ! La Bonne Pioche est prête.")
  console.log(`\nConnecte-toi à l'admin: ${MEDUSA_URL}/app`)
}

seed().catch((err) => {
  console.error("💥 Seed échoué:", err.message)
  process.exit(1)
})
