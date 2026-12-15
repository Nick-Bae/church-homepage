exports.handler = async () => {
  // Only browser-safe configuration belongs in this public response.
  const apiKey = process.env.GOOGLE_MAPS_BROWSER_API_KEY?.trim();
  const mapId = process.env.GOOGLE_MAPS_MAP_ID?.trim();
  const configured = Boolean(apiKey && mapId);

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(configured ? { apiKey, mapId } : { configured }),
  };
};
