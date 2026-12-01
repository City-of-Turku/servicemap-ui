/**
 * Fetches a DRF-paginated ("count"/"next"/"results") endpoint and recursively follows
 * the "next" link until all pages have been retrieved, combining their results.
 * This prevents silent data loss when the result count exceeds a single page_size.
 * Logs a warning if the combined results still do not match the reported count,
 * so pagination/API issues surface instead of causing missing data in the UI.
 * @param {string} url
 * @param {AbortSignal} [signal]
 * @param {Array} [accumulatedResults]
 * @returns {Promise<Array>}
 */
const fetchPages = async (url, signal, accumulatedResults, throwOnError) => {
  const response = await fetch(url, { signal });
  if (throwOnError && !response.ok) {
    throw new Error(`Fetching ${url} failed with status ${response.status}`);
  }
  const jsonData = await response.json();
  const combinedResults = [...accumulatedResults, ...(jsonData.results || [])];
  if (jsonData.next) {
    return fetchPages(jsonData.next, signal, combinedResults, throwOnError);
  }
  if (typeof jsonData.count === 'number' && jsonData.count !== combinedResults.length) {
    console.warn(`API pagination mismatch for ${url}: expected ${jsonData.count} results, received ${combinedResults.length}`);
  }
  return combinedResults;
};

const fetchAllPages = async (url, signal, accumulatedResults = []) => fetchPages(
  url,
  signal,
  accumulatedResults,
  false,
);

/**
 * @param {string} url
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array>}
 */
const fetchAllPagesOrThrow = async (url, signal) => fetchPages(url, signal, [], true);

export { fetchAllPagesOrThrow };
export default fetchAllPages;
