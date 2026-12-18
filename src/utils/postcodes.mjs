const shards = new Map();

export async function lookupPostcode(value) {
  const pin = String(value);
  if (!/^[1-9]\d{5}$/.test(pin)) return null;
  const prefix = pin.slice(0, 2);
  if (!shards.has(prefix)) {
    const request = fetch(`/postcodes/v1/${prefix}.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Postcode lookup unavailable');
        return response.json();
      })
      .catch((error) => {
        shards.delete(prefix); // Allow retry after a failed request.
        throw error;
      });
    shards.set(prefix, request);
  }
  const result = (await shards.get(prefix))[pin];
  return result ? { name: result[0], state: result[1] } : null;
}
