// src/api/itunes.js (ahora usa Deezer por dentro)

function computeDifficulty(r) {
  // Deezer devuelve un campo `rank` (0 a ~1,000,000).
  // Más alto = más popular = más fácil de adivinar.
  const rank = r.rank || 500000;
  if (rank >= 850000) return 1;
  if (rank >= 700000) return 2;
  if (rank >= 500000) return 3;
  if (rank >= 300000) return 4;
  return 5;
}

export async function searchSongs(term, limit = 50, retries = 3) {
  const url = `/api/deezer/search?q=${encodeURIComponent(
    term
  )}&limit=${limit}&order=RANKING`;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url);

      if (!res.ok) {
        if ([403, 429, 500, 502, 503].includes(res.status) && attempt < retries - 1) {
          const wait = (attempt + 1) * 1500;
          await new Promise((r) => setTimeout(r, wait));
          continue;
        }
        throw new Error(`Error ${res.status} de la API de Deezer`);
      }

      const data = await res.json();

      // Deezer a veces devuelve HTTP 200 pero con un objeto { error: ... }
      if (data.error) {
        throw new Error(data.error.message || 'Error de Deezer');
      }

      if (!Array.isArray(data.data)) {
        return [];
      }

      return data.data
        .filter((r) => r.preview && r.title && r.artist && r.artist.name)
        .map((r) => ({
          id: r.id,
          title: r.title,
          artist: r.artist.name,
          genre: term, // asignamos el género según la búsqueda elegida
          year: null,
          previewUrl: r.preview,
          cover: r.album ? r.album.cover_medium : null,
          difficulty: computeDifficulty(r),
        }));
    } catch (err) {
      if (attempt === retries - 1) throw err;
      const wait = (attempt + 1) * 1500;
      await new Promise((r) => setTimeout(r, wait));
    }
  }

  throw new Error('No se pudo conectar con Deezer');
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}