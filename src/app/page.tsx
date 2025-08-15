import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TetrisEmbed from "@/components/TetrisEmbed";

export const metadata = {
  title: "Tetris | Tipologías",
};

export default function Page() {
  return (
      <main className="container mx-auto p-4">
        <Card className="bg-[#0c1228] border-[#1e2a4a] text-white">
          <CardHeader>
            <CardTitle className="text-xl">Tetris incrustado</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <TetrisEmbed />
          </CardContent>
        </Card>
      </main>
  );
}
