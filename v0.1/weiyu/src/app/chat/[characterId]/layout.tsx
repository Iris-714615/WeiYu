import { CHARACTERS } from "@/config/characters";

export async function generateStaticParams() {
  return CHARACTERS.filter((c) => c.isActive).map((c) => ({
    characterId: c.id,
  }));
}

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
