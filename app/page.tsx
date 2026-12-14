import { existsSync } from "node:fs";
import { join } from "node:path";
import { Portfolio } from "../components/portfolio";

export default function Home() {
  const portrait = ["portrait.webp", "portrait.jpg", "portrait.jpeg", "portrait.png"].find((file) => existsSync(join(process.cwd(), "public", file)));
  const localResume = existsSync(join(process.cwd(), "public", "resume.pdf")) ? "/resume.pdf" : undefined;
  return <Portfolio portrait={portrait ? "/" + portrait : undefined} localResume={localResume} />;
}
