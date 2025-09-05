# 1. Projekt mappa létrehozása
mkdir google-reviews-proxy
cd google-reviews-proxy

# 2. Git inicializálása
git init

# 3. api/reviews.js létrehozása
mkdir api
cat > api/reviews.js <<'EOF'
export default async function handler(req, res) {
  const { placeId } = req.query;

  if (!placeId) {
    return res.status(400).json({ error: "Hiányzik a placeId paraméter." });
  }

  try {
    const url = `https://places.googleapis.com/v1/${encodeURIComponent(placeId)}?languageCode=hu`;
    const fields = "displayName,googleMapsUri,rating,userRatingCount,reviews";

    const resp = await fetch(url, {
      headers: {
        "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY,
        "X-Goog-FieldMask": fields
      }
    });

    if (!resp.ok) {
      const text = await resp.text();
      return res.status(resp.status).send(text);
    }

    const data = await resp.json();

    res.status(200).json({
      name: data.displayName?.text || "",
      googleMapsUri: data.googleMapsUri,
      rating: data.rating,
      userRatingCount: data.userRatingCount,
      reviews: (data.reviews || []).map(r => ({
        author: r.authorAttribution?.displayName || "Névtelen",
        photo: r.authorAttribution?.photoUri || "",
        rating: r.rating,
        text: r.text?.text || "",
        time: r.publishTime
      }))
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Szerver hiba" });
  }
}
EOF

# 4. package.json létrehozása
cat > package.json <<'EOF'
{
  "name": "google-reviews-proxy",
  "version": "1.0.0",
  "type": "module"
}
EOF

# 5. vercel.json létrehozása
cat > vercel.json <<'EOF'
{
  "version": 2,
  "builds": [
    { "src": "api/*.js", "use": "@vercel/node" }
  ]
}
EOF

# 6. Első commit
git add .
git commit -m "Első verzió: Google Reviews Proxy"

echo "✅ Projekt létrehozva! Most menj a GitHubra, hozz létre egy üres repót, majd futtasd:"
echo "git remote add origin https://github.com/<FELHASZNÁLÓNEVED>/google-reviews-proxy.git"
echo "git branch -M main"
echo "git push -u origin main"
