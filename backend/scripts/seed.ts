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
  console.log("🔑 Vérification/Création de la clé API publiable...")
  const keysData = await apiFetch<{ api_keys: any[] }>(`${MEDUSA_URL}/admin/api-keys?limit=50`, { method: "GET", headers })
  let api_key = keysData.api_keys.find((k: any) => k.title === "La Bonne Pioche Storefront")
  if (api_key) {
    console.log(`♻️  API Key existante réutilisée: ${api_key.id}`)
    if (api_key.token) {
      // Publishable keys are public by design — they are baked into the frontend bundle.
      console.log(`PUBLISHABLE_KEY=${api_key.token}`)
    }
  } else {
    const body: Record<string, string> = { title: "La Bonne Pioche Storefront", type: "publishable" }
    const created = await apiFetch<{ api_key: any }>(`${MEDUSA_URL}/admin/api-keys`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    })
    api_key = created.api_key
    console.log(`✅ API Key créée: ${api_key.id}`)
    if (api_key.token) {
      // Publishable keys are public by design — they are baked into the frontend bundle.
      console.log(`PUBLISHABLE_KEY=${api_key.token}`)
    }
    console.log(`\n⚠️  Copiez la clé token depuis l'admin Medusa (Settings > API Keys > "La Bonne Pioche Storefront")`)
    console.log(`    et ajoutez-la comme secret GitHub MEDUSA_PUBLISHABLE_KEY pour les prochains builds.\n`)
  }

  // Associer la clé au sales channel (idempotent)
  await apiFetch(`${MEDUSA_URL}/admin/api-keys/${api_key.id}/sales-channels`, {
    method: "POST",
    headers,
    body: JSON.stringify({ add: [sales_channel.id] }),
  })

  // 4. Stock Location
  console.log("🏭 Vérification/Création de la stock location...")
  const stockLocationsData = await apiFetch<{ stock_locations: any[] }>(`${MEDUSA_URL}/admin/stock-locations?limit=50`, { method: "GET", headers })
  let stock_location = stockLocationsData.stock_locations.find((sl: any) => sl.name === "La Bonne Pioche - Stock Principal")
  if (stock_location) {
    console.log(`♻️  Stock location existante réutilisée: ${stock_location.id}`)
  } else {
    const created = await apiFetch<{ stock_location: any }>(`${MEDUSA_URL}/admin/stock-locations`, {
      method: "POST",
      headers,
      body: JSON.stringify({ name: "La Bonne Pioche - Stock Principal" }),
    })
    stock_location = created.stock_location
    console.log(`✅ Stock location créée: ${stock_location.id}`)
  }

  // Associer la stock location au sales channel de façon ré-exécutable
  try {
    await apiFetch(`${MEDUSA_URL}/admin/stock-locations/${stock_location.id}/sales-channels`, {
      method: "POST",
      headers,
      body: JSON.stringify({ add: [sales_channel.id] }),
    })
    console.log(`✅ Stock location associée au sales channel`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    const isDuplicateAssociation =
      /(→ 409:|→ 400:)/.test(message) &&
      /(already|exists|linked|duplicate)/i.test(message)

    if (!isDuplicateAssociation) {
      throw error
    }

    console.log(`♻️  Stock location déjà associée au sales channel`)
  }
  // 5. Kits pique-nique
  const kits = [
    {
      title: "Kit Découverte",
      handle: "kit-decouverte",
      description: "Le kit idéal pour découvrir notre sélection. 3 bières artisanales soigneusement choisies accompagnées d'un tartinable artisanal.",
      status: "published",
      metadata: { items: ["3 bières artisanales", "1 tartinable artisanal"] },
      options: [{ title: "Taille", values: ["Unique"] }],
      variants: [{ title: "Kit Découverte", options: { Taille: "Unique" }, prices: [{ amount: 2990, currency_code: "eur" }], manage_inventory: true }],
    },
    {
      title: "Kit Gourmand",
      handle: "kit-gourmand",
      description: "Pour les amateurs de belles saveurs. 4 bières artisanales et 2 tartinables pour un apéro mémorable.",
      status: "published",
      metadata: { items: ["4 bières artisanales", "2 tartinables artisanaux", "1 planche apéro"] },
      options: [{ title: "Taille", values: ["Unique"] }],
      variants: [{ title: "Kit Gourmand", options: { Taille: "Unique" }, prices: [{ amount: 4490, currency_code: "eur" }], manage_inventory: true }],
    },
    {
      title: "Kit Festif",
      handle: "kit-festif",
      description: "Le summum de la convivialité ! 6 bières d'exception, 3 tartinables et des chips artisanales pour partager.",
      status: "published",
      metadata: { items: ["6 bières artisanales premium", "3 tartinables artisanaux", "1 planche apéro", "Chips artisanales"] },
      options: [{ title: "Taille", values: ["Unique"] }],
      variants: [{ title: "Kit Festif", options: { Taille: "Unique" }, prices: [{ amount: 6490, currency_code: "eur" }], manage_inventory: true }],
    },
  ]

  console.log("📦 Création des kits pique-nique...")
  const existingProds = await apiFetch<{ products: any[] }>(`${MEDUSA_URL}/admin/products?limit=50`, { method: "GET", headers })
  const productIds: string[] = []

  for (const kit of kits) {
    const existing = existingProds.products.find((p: any) => p.handle === kit.handle)
    if (existing) {
      console.log(`♻️  Produit déjà existant: ${existing.title} (${existing.id})`)
      await apiFetch(`${MEDUSA_URL}/admin/sales-channels/${sales_channel.id}/products`, {
        method: "POST",
        headers,
        body: JSON.stringify({ add: [existing.id] }),
      })
      productIds.push(existing.id)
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
    productIds.push(product.id)
  }

  // 6. Inventory levels — récupère les inventory items de chaque variant et crée les niveaux de stock
  console.log("📊 Création des niveaux d'inventaire...")
  for (const productId of productIds) {
    const { product } = await apiFetch<{ product: any }>(
      `${MEDUSA_URL}/admin/products/${productId}?fields=*,variants.*`,
      { method: "GET", headers }
    )
    for (const variant of product.variants ?? []) {
      // Fetch inventory items for this variant via the inventory-items endpoint
      const invData = await apiFetch<{ inventory_items: any[] }>(
        `${MEDUSA_URL}/admin/inventory-items?variant_id=${encodeURIComponent(String(variant.id))}`,
        { method: "GET", headers }
      )
      for (const inventoryItem of invData.inventory_items ?? []) {
        const inventoryItemId = inventoryItem.id
        if (!inventoryItemId) continue

        // Vérifie si un niveau existe déjà pour cet emplacement
        const levelsData = await apiFetch<{ inventory_levels: any[] }>(
          `${MEDUSA_URL}/admin/inventory-items/${inventoryItemId}/location-levels?location_id=${stock_location.id}`,
          { method: "GET", headers }
        )
        if (levelsData.inventory_levels?.length > 0) {
          console.log(`♻️  Niveau d'inventaire existant pour ${product.title} – ${variant.title}`)
          continue
        }

        await apiFetch(`${MEDUSA_URL}/admin/inventory-items/${inventoryItemId}/location-levels`, {
          method: "POST",
          headers,
          body: JSON.stringify({ location_id: stock_location.id, stocked_quantity: 100 }),
        })
        console.log(`✅ Niveau d'inventaire créé: ${product.title} – ${variant.title} → 100 unités`)
      }
    }
  }

  console.log("\n🎉 Seed terminé ! La Bonne Pioche est prête.")
  console.log(`\nConnecte-toi à l'admin: ${MEDUSA_URL}/app`)
}

seed().catch((err) => {
  console.error("💥 Seed échoué:", err.message)
  process.exit(1)
})
