// netlify/functions/deezer-proxy.js
export async function handler(event) {
  // La ruta solicitada, por ejemplo: /search?q=rock
  const path = event.path.replace('/.netlify/functions/deezer-proxy', '');
  const url = `/api/deezer/search?q=${encodeURIComponent(term)}&limit=${limit}&order=RANKING`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Permite que tu frontend consuma la respuesta
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Error al contactar con Deezer' }),
    };
  }
}