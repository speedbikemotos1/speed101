import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Dashboard from "./Dashboard";

export default function HelmetsPage() {
  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-8 p-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ventes de Casques</h1>
            <p className="text-muted-foreground">Gérez vos ventes de casques et votre inventaire.</p>
          </div>
        </header>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Statut</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Structure en attente</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Dashboard>
  );
}
