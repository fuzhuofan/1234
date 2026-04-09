
export interface CrawledItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  description: string;
}

// Proxies to bypass CORS in browser environment
// Using a rotation of proxies to improve reliability
const PROXIES = [
  'https://api.allorigins.win/get?url=',
  'https://corsproxy.io/?',
];

const getRandomProxy = () => PROXIES[Math.floor(Math.random() * PROXIES.length)];

export const crawlRSS = async (rssUrl: string, sourceName: string): Promise<CrawledItem[]> => {
  return fetchFeed(rssUrl, sourceName);
};

// NEW: Active Search Capability for Agent
export const searchNews = async (query: string): Promise<CrawledItem[]> => {
  // Google News RSS for real-time search
  const encodedQuery = encodeURIComponent(query);
  // Using Google News RSS (China/Chinese edition)
  const rssUrl = `https://news.google.com/rss/search?q=${encodedQuery}&hl=zh-CN&gl=CN&ceid=CN:zh-Hans`;
  
  try {
    const items = await fetchFeed(rssUrl, 'Google News');
    return items;
  } catch (e) {
    console.warn("Google News failed, trying Bing News fallback...");
    // Fallback to Bing News if Google fails
    const bingUrl = `https://www.bing.com/news/rss/search?q=${encodedQuery}`;
    return fetchFeed(bingUrl, 'Bing News');
  }
};

const fetchFeed = async (url: string, sourceName: string): Promise<CrawledItem[]> => {
  try {
    const proxy = 'https://api.allorigins.win/get?url='; // Stable proxy
    const targetUrl = encodeURIComponent(url);
    const fetchUrl = `${proxy}${targetUrl}&t=${Date.now()}`; // Cache busting
    
    const response = await fetch(fetchUrl);
    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();
    if (!data.contents) throw new Error("No content from proxy");

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(data.contents, "text/xml");
    const items = xmlDoc.getElementsByTagName("item");
    
    const results: CrawledItem[] = [];
    const limit = Math.min(items.length, 15); // Analyze up to 15 real-time items

    for (let i = 0; i < limit; i++) {
      const item = items[i];
      const title = item.getElementsByTagName("title")[0]?.textContent || "";
      const link = item.getElementsByTagName("link")[0]?.textContent || "";
      const pubDateRaw = item.getElementsByTagName("pubDate")[0]?.textContent || "";
      const description = item.getElementsByTagName("description")[0]?.textContent || "";

      // Basic cleanup
      const cleanTitle = title.replace(/<[^>]*>?/gm, '').replace(' - Google News', '').trim();
      const cleanDesc = description.replace(/<[^>]*>?/gm, '').slice(0, 200);

      // Format Date
      let displayDate = new Date().toISOString().split('T')[0];
      if (pubDateRaw) {
         try { displayDate = new Date(pubDateRaw).toLocaleString(); } catch(e){
           console.warn("Failed to parse date", e);
         }
      }

      if (cleanTitle) {
        results.push({
          title: cleanTitle,
          link,
          pubDate: displayDate,
          source: sourceName,
          description: cleanDesc
        });
      }
    }
    return results;
  } catch (error) {
    console.error("Feed fetch failed:", error);
    return []; // Return empty on fail, let Agent handle "no data" case
  }
};
