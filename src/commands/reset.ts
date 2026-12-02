import { resetUser } from "../lib/db/queries/users";

export async function handlerReset() {
  await resetUser();
  console.log("Database reset successfully!");
}
