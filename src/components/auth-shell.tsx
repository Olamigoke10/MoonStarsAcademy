import Image from "next/image";
import children from "../../public/images/children-books.png";
import { Logo } from "./chrome";

export function AuthShell({ title, children: content }: { title: string; children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside>
        <div><Logo /></div>
        <div className="portrait"><Image src={children} alt="" sizes="45vw" /></div>
      </aside>
      <main id="main"><h1>{title}</h1>{content}</main>
    </div>
  );
}
