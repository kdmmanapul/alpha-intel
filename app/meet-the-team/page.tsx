import { redirect } from "next/navigation";

// The previous page listed placeholder staff profiles. Until real team
// profiles are provided, send visitors to About instead of showing
// invented people.
export default function MeetTheTeamPage() {
  redirect("/about");
}
