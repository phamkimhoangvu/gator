import { XMLParser } from "fast-xml-parser";

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const response = await fetch(feedURL, { headers: { "User-Agent": "gator" } });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch feed: ${response.status} ${response.statusText}`,
    );
  }
  const body = await response.text();
  const parser = new XMLParser({ processEntities: false });
  const parsed = parser.parse(body);
  if (!parsed.rss?.channel) {
    throw new Error(
      `Invalid RSS feed from ${feedURL}: missing <channel> element`,
    );
  }
  const channel = parsed.rss.channel;
  const metadata = {
    title: channel.title,
    link: channel.link,
    description: channel.description,
  };
  for (const [field, value] of Object.entries(metadata)) {
    if (!value) {
      throw new Error(`Invalid channel from ${feedURL}: <${field}> field`);
    }
  }
  let items = [];
  if (Array.isArray(channel.item)) {
    items = channel.item;
  } else if (channel.item) {
    items = [channel.item];
  }
  const validItems: RSSItem[] = [];
  for (const item of items) {
    if (!item.title || !item.link || !item.description || !item.pubDate) {
      continue;
    }
    validItems.push({
      title: item.title,
      link: item.link,
      description: item.description,
      pubDate: item.pubDate,
    });
  }
  return {
    channel: {
      title: metadata.title,
      link: metadata.link,
      description: metadata.description,
      item: validItems,
    },
  };
}
