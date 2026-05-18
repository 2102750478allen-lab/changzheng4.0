const https = require('https');

async function fetchWikiImage(title) {
  return new Promise((resolve) => {
    const url = `https://zh.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1000`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const pages = json.query.pages;
          const pageId = Object.keys(pages)[0];
          if (pages[pageId].thumbnail) {
            resolve(pages[pageId].thumbnail.source);
          } else {
            resolve("NO_IMAGE");
          }
        } catch(e) { resolve("ERROR"); }
      });
    }).on('error', () => resolve("ERROR"));
  });
}

(async () => {
  console.log("遵义会议:", await fetchWikiImage("遵义会议"));
  console.log("泸定桥:", await fetchWikiImage("泸定桥"));
  console.log("夹金山:", await fetchWikiImage("夹金山"));
  console.log("红军长征:", await fetchWikiImage("长征"));
  console.log("延安:", await fetchWikiImage("延安市"));
  console.log("遵义会议旧址:", await fetchWikiImage("遵义会议会址"));
})();
