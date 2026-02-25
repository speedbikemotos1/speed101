import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, TrendingUp, DollarSign, Package } from "lucide-react";
import Dashboard from "./Dashboard";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface OilSale {
  id: string;
  date: string;
  huile_10w40: number;
  huile_20w50: number;
  prix: number;
  encaissement: string;
  client: string;
}

import { INITIAL_DATA } from "@/lib/initialData";

export default function OilPage() {
  const [data, setData] = useState<OilSale[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Omit<OilSale, "id">>({
    date: format(new Date(), "yyyy-MM-dd"),
    huile_10w40: 0,
    huile_20w50: 0,
    prix: 0,
    encaissement: "KARIM",
    client: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("oilsData");
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      setData(INITIAL_DATA.oils);
      localStorage.setItem("oilsData", JSON.stringify(INITIAL_DATA.oils));
    }
  }, []);

  const saveData = (newData: OilSale[]) => {
    setData(newData);
    localStorage.setItem("oilsData", JSON.stringify(newData));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      saveData(data.map(item => item.id === editingId ? { ...formData, id: editingId } : item));
      toast({ title: "Succès", description: "Vente modifiée avec succès" });
    } else {
      const newEntry = { ...formData, id: crypto.randomUUID() };
      saveData([newEntry, ...data]);
      toast({ title: "Succès", description: "Vente ajoutée avec succès" });
    }
    setIsOpen(false);
    setEditingId(null);
    setFormData({ date: format(new Date(), "yyyy-MM-dd"), huile_10w40: 0, huile_20w50: 0, prix: 0, encaissement: "KARIM", client: "" });
  };

  const handleEdit = (item: OilSale) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette vente ?")) {
      saveData(data.filter(item => item.id !== id));
      toast({ title: "Supprimé", description: "Vente supprimée" });
    }
  };

  const getStatistics = () => {
    const slicedData = selectedRowIndex !== null ? data.slice(selectedRowIndex) : data;
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    return {
      totalSales: slicedData.length,
      totalRevenue: slicedData.reduce((acc, curr) => acc + Number(curr.prix), 0),
      totalBottles: slicedData.reduce((acc, curr) => acc + Number(curr.huile_10w40) + Number(curr.huile_20w50), 0),
      todayCount: data.filter(item => item.date === todayString).reduce((acc, curr) => acc + Number(curr.huile_10w40) + Number(curr.huile_20w50), 0),
      isFiltered: selectedRowIndex !== null
    };
  };

  const stats = getStatistics();

  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-6 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ventes d'Huile</h1>
            <p className="text-muted-foreground">Gestion des stocks et ventes d'huiles.</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if(!open) setEditingId(null); }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> Ajouter une vente
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingId ? "Modifier la vente" : "Nouvelle vente d'huile"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="10w40">Quantité 10W40</Label>
                    <Input id="10w40" type="number" min="0" value={formData.huile_10w40} onChange={e => setFormData({ ...formData, huile_10w40: Number(e.target.value) })} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="20w50">Quantité 20W50</Label>
                    <Input id="20w50" type="number" min="0" value={formData.huile_20w50} onChange={e => setFormData({ ...formData, huile_20w50: Number(e.target.value) })} required />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="prix">Prix (TND)</Label>
                  <Input id="prix" type="number" min="0" step="0.001" value={formData.prix} onChange={e => setFormData({ ...formData, prix: Number(e.target.value) })} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="vendeur">Vendeur</Label>
                  <Select value={formData.encaissement} onValueChange={v => setFormData({ ...formData, encaissement: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["KARIM", "ANAS", "BASSEM", "YASSIN"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="client">Client</Label>
                  <Input id="client" value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })} />
                </div>
                <DialogFooter>
                  <Button type="submit">{editingId ? "Mettre à jour" : "Enregistrer"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Bouteilles</CardTitle>
              <Package className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.reduce((acc, curr) => acc + (Number(curr.huile_10w40) || 0) + (Number(curr.huile_20w50) || 0), 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">Cumul historique</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Aujourd'hui</CardTitle>
              <TrendingUp className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.todayCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Ventes du jour</p>
            </CardContent>
          </Card>
          <Card className={stats.isFiltered ? "ring-2 ring-primary" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ventes (Sélection)</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSales}</div>
              {stats.isFiltered && <p className="text-xs text-primary font-medium mt-1">Depuis la ligne sélectionnée</p>}
            </CardContent>
          </Card>
          <Card className={stats.isFiltered ? "ring-2 ring-primary" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Revenu (Sélection)</CardTitle>
              <DollarSign className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRevenue.toFixed(3)} TND</div>
              {stats.isFiltered && <p className="text-xs text-primary font-medium mt-1">Depuis la ligne sélectionnée</p>}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>10W40</TableHead>
                  <TableHead>20W50</TableHead>
                  <TableHead>Prix (TND)</TableHead>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">Aucune donnée</TableCell>
                  </TableRow>
                ) : (
                  data.map((item, index) => (
                    <TableRow 
                      key={item.id} 
                      className={`cursor-pointer transition-colors ${selectedRowIndex === index ? 'bg-primary/10 hover:bg-primary/20' : 'hover:bg-muted/50'}`}
                      onClick={() => setSelectedRowIndex(selectedRowIndex === index ? null : index)}
                    >
                      <TableCell>{format(new Date(item.date), "dd/MM/yyyy", { locale: fr })}</TableCell>
                      <TableCell>{item.huile_10w40}</TableCell>
                      <TableCell>{item.huile_20w50}</TableCell>
                      <TableCell>{Number(item.prix).toFixed(3)}</TableCell>
                      <TableCell>{item.encaissement}</TableCell>
                      <TableCell>{item.client}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Dashboard>
  );
}
