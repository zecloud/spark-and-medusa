/**
 * Seed script: crée les produits La Bonne Pioche dans Medusa
 * Usage: npm run seed (après que le serveur tourne)
 */

const MEDUSA_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
const EMAIL = process.env.MEDUSA_ADMIN_EMAIL
const PASSWORD = process.env.MEDUSA_ADMIN_PASSWORD

if (!EMAIL || !PASSWORD) {
  console.error("❌ Missing required environment variables: MEDUSA_ADMIN_EMAIL and MEDUSA_ADMIN_PASSWORD must be set.")
  process.exit(1)
}

async function getAdminToken() {
  const res = await fetch(`${MEDUSA_URL}/auth/user/emailpass`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Auth failed (${res.status}): ${body}`)
  }
  const data = await res.json()
  if (!data.token) throw new Error("Auth response did not include a token")
  return data.token
}

async function seed() {
  console.log("🌱 Démarrage du seed La Bonne Pioche...")

  const token = await getAdminToken()
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }

  // 1. Créer la région France (EUR)
  console.log("📍 Création de la région France...")
  const regionRes = await fetch(`${MEDUSA_URL}/admin/regions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: "France",
      currency_code: "eur",
      countries: ["fr"],
    }),
  })
  const { region } = await regionRes.json()
  console.log(`✅ Région créée: ${region.id}`)

  // 2. Créer le Sales Channel
  console.log("🛒 Création du sales channel...")
  const scRes = await fetch(`${MEDUSA_URL}/admin/sales-channels`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: "La Bonne Pioche Web" }),
  })
  const { sales_channel } = await scRes.json()
  console.log(`✅ Sales channel: ${sales_channel.id}`)

  // 3. Créer la Publishable API Key
  console.log("🔑 Création de la clé API publiable...")
  const keyRes = await fetch(`${MEDUSA_URL}/admin/api-keys`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: "La Bonne Pioche Storefront",
      type: "publishable",
    }),
  })
  const { api_key } = await keyRes.json()
  console.log(`✅ API Key: ${api_key.token}`)
  console.log(`\n⚠️  Ajoute cette clé dans ton .env frontend:\nVITE_MEDUSA_PUBLISHABLE_KEY=${api_key.token}\n`)

  // Associer la clé au sales channel
  await fetch(`${MEDUSA_URL}/admin/api-keys/${api_key.id}/sales-channels`, {
    method: "POST",
    headers,
    body: JSON.stringify({ add: [sales_channel.id] }),
  })

  // 4. Créer les kits pique-nique
  const kits = [
    {
      title: "Kit Découverte",
      handle: "kit-decouverte",
      description: "Le kit idéal pour découvrir notre sélection. 3 bières artisanales soigneusement choisies accompagnées d'un tartinable artisanal.",
      status: "published",
      metadata: {
        items: ["3 bières artisanales", "1 tartinable artisanal"],
      },
      variants: [
        {
          title: "Kit Découverte",
          prices: [{ amount: 2990, currency_code: "eur" }],
          inventory_quantity: 50,
          manage_inventory: true,
        },
      ],
    },
    {
      title: "Kit Gourmand",
      handle: "kit-gourmand",
      description: "Pour les amateurs de belles saveurs. 4 bières artisanales et 2 tartinables pour un apéro mémorable.",
      status: "published",
      metadata: {
        items: ["4 bières artisanales", "2 tartinables artisanaux", "1 planche apéro"],
      },
      variants: [
        {
          title: "Kit Gourmand",
          prices: [{ amount: 4490, currency_code: "eur" }],
          inventory_quantity: 30,
          manage_inventory: true,
        },
      ],
    },
    {
      title: "Kit Festif",
      handle: "kit-festif",
      description: "Le summum de la convivialité ! 6 bières d'exception, 3 tartinables et des chips artisanales pour partager.",
      status: "published",
      metadata: {
        items: ["6 bières artisanales premium", "3 tartinables artisanaux", "1 planche apéro", "Chips artisanales"],
      },
      variants: [
        {
          title: "Kit Festif",
          prices: [{ amount: 6490, currency_code: "eur" }],
          inventory_quantity: 20,
          manage_inventory: true,
        },
      ],
    },
  ]

  console.log("📦 Création des kits pique-nique...")
  for (const kit of kits) {
    const prodRes = await fetch(`${MEDUSA_URL}/admin/products`, {
      method: "POST",
      headers,
      body: JSON.stringify(kit),
    })
    const { product } = await prodRes.json()
    console.log(`✅ Produit créé: ${product.title} (${product.id})`)

    // Ajouter au sales channel
    await fetch(`${MEDUSA_URL}/admin/sales-channels/${sales_channel.id}/products`, {
      method: "POST",
      headers,
      body: JSON.stringify({ add: [product.id] }),
    })
  }

  console.log("\n🎉 Seed terminé ! La Bonne Pioche est prête.")
  console.log(`\nConnecte-toi à l'admin: ${MEDUSA_URL}/app`)
}

seed().catch(console.error)
