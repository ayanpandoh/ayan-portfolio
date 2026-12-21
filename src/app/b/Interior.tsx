import { Header } from "./Header";
import { Footer } from "./portfolio";
import "./b.css";
import "./interior.css";
export function Interior({
  children,
  area,
}: {
  children: React.ReactNode;
  area: string;
}) {
  return (
    <main className={"folio interior " + area} id="top">
      <Header />
      {children}
      <Footer />
    </main>
  );
}
