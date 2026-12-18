import { redirect } from "next/navigation";

export default function BookOnlineAliasPage() {
  redirect("/book-online?catalog=tours");
}
