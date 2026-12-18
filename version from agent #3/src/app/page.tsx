import { load } from "./actions";
import Dashboard from "./dashboard";
export const dynamic = "force-dynamic";
export default async function Page() {
  return (
    <Dashboard
      initial={await load()}
      today={new Date().toISOString().slice(0, 10)}
    />
  );
}
