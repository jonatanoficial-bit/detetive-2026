/*
 * Data loader: loads all JSON files from the /data directory and returns
 * a consolidated object. The loader ensures all files are fetched
 * before proceeding. Should be called at the start of the game.
 */

const DATA_FILES = ['cities.json', 'units.json', 'cases.json', 'localization.json', 'audio.json', 'backgrounds.json'];

export async function loadData() {
  const results = {};
  for (const file of DATA_FILES) {
    try {
      // Resolve the file relative to this module. loader.js lives in js/data,
      // so ../../data points to the root data folder.
      const url = new URL(`../../data/${file}?v=1`, import.meta.url);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to load ${file}`);
      const json = await response.json();
      const key = file.replace('.json', '');
      results[key] = json;
    } catch (err) {
      console.error(err);
      throw new Error(`Erro ao carregar dados: ${file}`);
    }
  }
  return results;
}