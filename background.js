let allSuggestions = [
  { content: "https://www.google.com", description: "Google - Search the web" },
  { content: "https://www.github.com", description: "GitHub - Where the world builds software" },
  { content: "https://www.stackoverflow.com", description: "Stack Overflow - Where developers learn" },
  { content: "https://www.youtube.com", description: "YouTube - Watch videos" },
  { content: "https://www.wikipedia.org", description: "Wikipedia - The free encyclopedia" },
  { content: "https://www.reddit.com", description: "Reddit - The front page of the internet" },
  { content: "https://www.twitter.com", description: "Twitter - What's happening" },
  { content: "https://www.linkedin.com", description: "LinkedIn - Professional network" },
  { content: "https://www.medium.com", description: "Medium - Where good ideas find you" },
  { content: "https://www.dev.to", description: "DEV Community - Where developers share" }
];

async function loadServicesData() {
  try {
    if (typeof chrome === 'undefined' || !chrome.runtime) {
      return [];
    }
    const response = await fetch(chrome.runtime.getURL('services-data.json'));
    const data = await response.json();
    
    const serviceUrls = [];
    Object.entries(data.environments).forEach(([envKey, env]) => {
      data.services.forEach(service => {
        const url = env.baseUrl.replace('{service}', service.name);
        const description = `${service.description} - ${env.name}`;
        serviceUrls.push({
          content: url,
          description: description,
          env: envKey
        });
      });
    });
    
    return serviceUrls;
  } catch (error) {
    console.error('Error loading services-data.json:', error);
    return [];
  }
}

async function loadUrlsData() {
  try {
    if (typeof chrome === 'undefined' || !chrome.runtime) {
      return;
    }
    const response = await fetch(chrome.runtime.getURL('urls-data.json'));
    const data = await response.json();
    
    const customUrls = [];
    data.categories.forEach(category => {
      category.urls.forEach(url => {
        customUrls.push({
          content: url.content,
          description: url.description,
          env: url.env
        });
      });
    });
    
    const serviceUrls = await loadServicesData();
    
    allSuggestions = [...customUrls, ...serviceUrls, ...allSuggestions];
  } catch (error) {
    console.error('Error loading urls-data.json:', error);
  }
}

try {
  if (typeof chrome !== 'undefined' && chrome.omnibox) {
    loadUrlsData();
    
    chrome.omnibox.setDefaultSuggestion({
      description: "Search URLs quickly with Quick URL Search"
    });

    chrome.omnibox.onInputChanged.addListener((text, suggest) => {
      if (!text) {
        suggest(allSuggestions);
        return;
      }

      const searchWords = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
      
      const environments = ['qa', 'prod0', 'prod1', 'prod2', 'prod3', 'eu1', 'eu', 'prod'];
      const matchedEnv = searchWords.find(word => environments.includes(word));
      
      let filteredSuggestions = allSuggestions;
      if (matchedEnv) {
        filteredSuggestions = allSuggestions.filter(suggestion => {
          if (!suggestion.env) {
            return true;
          }
          if (matchedEnv === 'eu') {
            return suggestion.env === 'eu1';
          }
          return suggestion.env === matchedEnv;
        });
      }
      
      const scoredSuggestions = filteredSuggestions.map(suggestion => {
        const searchableText = (suggestion.content + ' ' + suggestion.description).toLowerCase();
        const matchCount = searchWords.filter(word => searchableText.includes(word)).length;
        const matchPercentage = Math.round((matchCount / searchWords.length) * 100);
        return { 
          content: suggestion.content,
          description: suggestion.description,
          matchCount, 
          matchPercentage 
        };
      }).filter(item => item.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount)
        .map(item => ({
          content: item.content,
          description: `[${item.matchPercentage}%] ${item.description}`
        }));

      if (scoredSuggestions.length === 0) {
        const urlSuggestion = {
          content: text.startsWith('http') ? text : `https://${text}`,
          description: `Navigate to ${text.startsWith('http') ? text : `https://${text}`}`
        };
        suggest([urlSuggestion]);
      } else {
        suggest(scoredSuggestions);
      }
    });

    chrome.omnibox.onInputEntered.addListener((text, disposition) => {
      let url;
      
      if (text.startsWith('http')) {
        url = text;
      } else if (text.includes('.')) {
        url = `https://${text}`;
      } else {
        const matchedSuggestion = allSuggestions.find(s => 
          s.content.toLowerCase().includes(text.toLowerCase()) ||
          s.description.toLowerCase().includes(text.toLowerCase())
        );
        
        if (matchedSuggestion) {
          url = matchedSuggestion.content;
        } else {
          url = `https://www.google.com/search?q=${encodeURIComponent(text)}`;
        }
      }

      if (disposition === 'currentTab') {
        chrome.tabs.update({ url: url });
      } else if (disposition === 'newForegroundTab') {
        chrome.tabs.create({ url: url, active: true });
      } else if (disposition === 'newBackgroundTab') {
        chrome.tabs.create({ url: url, active: false });
      } else {
        chrome.tabs.update({ url: url });
      }
    });
  }
} catch (error) {
  console.error('Error initializing omnibox:', error);
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Quick URL Search extension installed');
});
