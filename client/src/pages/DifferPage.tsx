import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Split, DollarSign, TrendingUp } from "lucide-react";
import Dashboard from "./Dashboard";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface DeferredSale {
  id: string;
  date: string;
  nom_prenom: string;
  numero_telephone: string;
  type_moto: string;
  designation: string;
  montant: number;
}

import { INITIAL_DATA } from "@/lib/initialData";

export default function DifferPage() {
  const [data, setData] = useState<DeferredSale[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Omit<DeferredSale, "id">>({
    date: format(new Date(), "yyyy-MM-dd"),
    nom_prenom: "",
    numero_telephone: "",
    type_moto: "",
    designation: "",
    montant: 0,
  });

  useEffect(() => {
    const saved = localStorage.getItem("deferredData");
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      setData(INITIAL_DATA.deferred);
      localStorage.setItem("deferredData", JSON.stringify(INITIAL_DATA.deferred));
    }
  }, []);

  const saveData = (newData: DeferredSale[]) => {
    setData(newData);
    localStorage.setItem("deferredData", JSON.stringify(newData));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      saveData(data.map(i => i.id === editingId ? { ...formData, id: editingId } : i));
    } else {
      saveData([{ ...formData, id: crypto.randomUUID() }, ...data]);
    }
    setIsOpen(false); setEditingId(null);
    setFormData({ date: format(new Date(), "yyyy-MM-dd"), nom_prenom: "", numero_telephone: "", type_moto: "", designation: "", montant: 0 });
    toast({ title: "Succès" });
  };

  const handleEdit = (item: DeferredSale) => {
    setEditingId(item.id); setFormData({ ...item }); setIsOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Supprimer ?")) {
      saveData(data.filter(i => i.id !== id));
      toast({ title: "Supprimé" });
    }
  };

  const stats = {
    total: data.length,
    amount: data.reduce((acc, curr) => acc + Number(curr.montant), 0),
    avg: data.length ? data.reduce((acc, curr) => acc + Number(curr.montant), 0) / data.length : 0,
  };

  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-6 p-6">
        <header className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold">Ventes Différées</h1><p className="text-muted-foreground">Suivi des règlements différés.</p></div>
          <Dialog open={isOpen} onOpenChange={o => { setIsOpen(o); if(!o) setEditingId(null); }}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Nouvelle vente</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editingId ? "Modifier" : "Nouvelle vente"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2"><Label>Date</Label><Input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Nom et Prénom</Label><Input value={formData.nom_prenom} onChange={e => setFormData({...formData, nom_prenom: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Téléphone</Label><Input value={formData.numero_telephone} onChange={e => setFormData({...formData, numero_telephone: e.target.value})} /></div>
                <div className="grid gap-2"><Label>Type Moto</Label><Input value={formData.type_moto} onChange={e => setFormData({...formData, type_moto: e.target.value})} /></div>
                <div className="grid gap-2"><Label>Désignation</Label><Input value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Montant</Label><Input type="number" step="0.001" value={formData.montant} onChange={e => setFormData({...formData, montant: Number(e.target.value)})} required /></div>
                <DialogFooter><Button type="submit">Enregistrer</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Ventes</CardTitle><Split className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total</CardTitle><DollarSign className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.amount.toFixed(3)} TND</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Moyenne</CardTitle><TrendingUp className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.avg.toFixed(3)} TND</div></CardContent></Card>
        </div>

        <Card><CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Client</TableHead><TableHead>Téléphone</TableHead><TableHead>Type Moto</TableHead><TableHead>Désignation</TableHead><TableHead>Montant</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.map(item => (
                <TableRow key={item.id}>
                  <TableCell>{format(new Date(item.date), "dd/MM/yyyy")}</TableCell><TableCell>{item.nom_prenom}</TableCell>
                  <TableCell>{item.numero_telephone}</TableCell><TableCell>{item.type_moto}</TableCell><TableCell>{item.designation}</TableCell>
                  <TableCell>{Number(item.montant).toFixed(3)}</TableCell>
                  <TableCell className="text-right"><div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit2 className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent></Card>
      </div>
    </Dashboard>
  );
}
