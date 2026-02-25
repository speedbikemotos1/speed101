import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, ShoppingBag, DollarSign, Box, TrendingUp } from "lucide-react";
import Dashboard from "./Dashboard";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface SaddleSale {
  id: string;
  date: string;
  taille_xl: number;
  taille_xxl: number;
  prix: number;
  encaissement: string;
  client: string;
}

import { INITIAL_DATA } from "@/lib/initialData";

export default function CacheSellePage() {
  const [data, setData] = useState<SaddleSale[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Omit<SaddleSale, "id">>({
    date: format(new Date(), "yyyy-MM-dd"),
    taille_xl: 0,
    taille_xxl: 0,
    prix: 0,
    encaissement: "",
    client: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("saddlesData");
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      setData(INITIAL_DATA.saddles);
      localStorage.setItem("saddlesData", JSON.stringify(INITIAL_DATA.saddles));
    }
  }, []);

  const saveData = (newData: SaddleSale[]) => {
    setData(newData);
    localStorage.setItem("saddlesData", JSON.stringify(newData));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      saveData(data.map(item => item.id === editingId ? { ...formData, id: editingId } : item));
      toast({ title: "Succès", description: "Vente modifiée" });
    } else {
      const newEntry = { ...formData, id: crypto.randomUUID() };
      saveData([newEntry, ...data]);
      toast({ title: "Succès", description: "Vente ajoutée" });
    }
    setIsOpen(false);
    setEditingId(null);
    setFormData({ date: format(new Date(), "yyyy-MM-dd"), taille_xl: 0, taille_xxl: 0, prix: 0, encaissement: "", client: "" });
  };

  const handleEdit = (item: SaddleSale) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Supprimer cette vente ?")) {
      saveData(data.filter(item => item.id !== id));
      toast({ title: "Supprimé", description: "Vente supprimée" });
    }
  };

  const getStatistics = () => {
    const slicedData = selectedRowIndex !== null ? data.slice(selectedRowIndex) : data;
    const todayString = new Date().toISOString().split('T')[0];

    return {
      totalSales: slicedData.length,
      totalSaddles: slicedData.reduce((acc, curr) => acc + Number(curr.taille_xl) + Number(curr.taille_xxl), 0),
      totalRevenue: slicedData.reduce((acc, curr) => acc + Number(curr.prix), 0),
      todayCount: data.filter(item => item.date === todayString).length,
      isFiltered: selectedRowIndex !== null
    };
  };

  const stats = getStatistics();

  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-6 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cache Selle</h1>
            <p className="text-muted-foreground">Gestion des ventes de cache selle.</p>
          </div>
          <Dialog open={isOpen} onOpenChange={o => { setIsOpen(o); if(!o) setEditingId(null); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Ajouter une vente</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editingId ? "Modifier" : "Nouvelle vente"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Date</Label>
                  <Input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2"><Label>Quantité XL</Label><Input type="number" min="0" value={formData.taille_xl} onChange={e => setFormData({...formData, taille_xl: Number(e.target.value)})} required /></div>
                  <div className="grid gap-2"><Label>Quantité XXL</Label><Input type="number" min="0" value={formData.taille_xxl} onChange={e => setFormData({...formData, taille_xxl: Number(e.target.value)})} required /></div>
                </div>
                <div className="grid gap-2"><Label>Prix (TND)</Label><Input type="number" min="0" step="0.001" value={formData.prix} onChange={e => setFormData({...formData, prix: Number(e.target.value)})} required /></div>
                <div className="grid gap-2"><Label>Encaissement</Label><Input value={formData.encaissement} onChange={e => setFormData({...formData, encaissement: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Client</Label><Input value={formData.client} onChange={e => setFormData({...formData, client: e.target.value})} required /></div>
                <DialogFooter><Button type="submit">Enregistrer</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Historique</CardTitle>
              <ShoppingBag className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Aujourd'hui</CardTitle>
              <TrendingUp className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.todayCount}</div>
            </CardContent>
          </Card>
          <Card className={stats.isFiltered ? "ring-2 ring-primary" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Articles (Sélection)</CardTitle>
              <Box className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSaddles}</div>
              {stats.isFiltered && <p className="text-xs text-primary mt-1">Filtré</p>}
            </CardContent>
          </Card>
          <Card className={stats.isFiltered ? "ring-2 ring-primary" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Revenu (Sélection)</CardTitle>
              <DollarSign className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRevenue.toFixed(3)} TND</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead><TableHead>XL</TableHead><TableHead>XXL</TableHead><TableHead>Prix</TableHead><TableHead>Encaissement</TableHead><TableHead>Client</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 ? <TableRow><TableCell colSpan={7} className="text-center h-24">Aucune donnée</TableCell></TableRow> : data.map((item, index) => (
                  <TableRow 
                    key={item.id}
                    className={`cursor-pointer transition-colors ${selectedRowIndex === index ? 'bg-primary/10 hover:bg-primary/20' : 'hover:bg-muted/50'}`}
                    onClick={() => setSelectedRowIndex(selectedRowIndex === index ? null : index)}
                  >
                    <TableCell>{format(new Date(item.date), "dd/MM/yyyy")}</TableCell>
                    <TableCell>{item.taille_xl}</TableCell><TableCell>{item.taille_xxl}</TableCell>
                    <TableCell>{Number(item.prix).toFixed(3)}</TableCell><TableCell>{item.encaissement}</TableCell><TableCell>{item.client}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Dashboard>
  );
}
