import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Dashboard from "./Dashboard";

export default function OilPage() {
  const columns = ["DATE", "10W40", "20W50", "PRIX", "Encaissement", "Client"];
  
  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-4 p-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Ventes d'Huile</h1>
            <p className="text-sm text-muted-foreground">Suivi des ventes d'huiles 10W40 et 20W50.</p>
          </div>
        </header>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col} className="text-xs font-bold uppercase">{col}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Aucune donnée disponible
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Dashboard>
  );
}
