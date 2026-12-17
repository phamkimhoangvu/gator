import { readConfig } from "../config";
import { createFeed, getFeeds } from "../lib/db/queries/feeds";
import { getUser } from "../lib/db/queries/users";
import type { Feed, User } from "../lib/db/schema";

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
  if (args.length !== 2) {
    throw new Error(`usage: ${cmdName} <feed_name> <url>`);
  }

  const config = readConfig();
  if (!config.currentUserName) {
    throw new Error("no user logged in, run login or register first");
  }
  const user = await getUser(config.currentUserName);
  if (!user) {
    throw new Error(`User ${config.currentUserName} not found`);
  }

  const [name, url] = args;
  const feed = await createFeed(name, url, user.id);
  if (!feed) {
    throw new Error(`Failed to create feed ${name}`);
  }
  printFeed(feed, user);
}

export async function handlerFeeds(_cmdName: string) {
  const allFeeds = await getFeeds();
  if (allFeeds.length === 0) {
    console.log("No feeds found.");
    return;
  }

  console.log(`Found ${allFeeds.length} feeds:\n`);
  for (const feed of allFeeds) {
    console.log(`* Name:  ${feed.feedName}`);
    console.log(`* URL:   ${feed.url}`);
    console.log(`* User:  ${feed.userName}`);
    console.log("");
  }
}

function printFeed(feed: Feed, user: User) {
  console.log(`* ID:            ${feed.id}`);
  console.log(`* Created:       ${feed.createdAt}`);
  console.log(`* Updated:       ${feed.updatedAt}`);
  console.log(`* name:          ${feed.name}`);
  console.log(`* URL:           ${feed.url}`);
  console.log(`* User:          ${user.name}`);
}
