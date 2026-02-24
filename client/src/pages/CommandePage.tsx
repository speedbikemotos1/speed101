import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, ShoppingCart, DollarSign, Wallet } from "lucide-react";
import Dashboard from "./Dashboard";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Order {
  id: string;
  nom_prenom: string;
  designation: string;
  avance: number;
  date: string;
  numero_telephone: string;
  remarque: string;
}

import { INITIAL_DATA } from "@/lib/initialData";

export default function CommandePage() {
  const [data, setData] = useState<Order[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Omit<Order, "id">>({
    nom_prenom: "",
    designation: "",
    avance: 0,
    date: format(new Date(), "yyyy-MM-dd"),
    numero_telephone: "",
    remarque: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("ordersData");
    if (saved) {
      setData(JSON.parse(saved));
    } else {
      setData(INITIAL_DATA.orders);
      localStorage.setItem("ordersData", JSON.stringify(INITIAL_DATA.orders));
    }
  }, []);

  const saveData = (newData: Order[]) => {
    setData(newData);
    localStorage.setItem("ordersData", JSON.stringify(newData));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      saveData(data.map(i => i.id === editingId ? { ...formData, id: editingId } : i));
      toast({ title: "Succès" });
    } else {
      saveData([{ ...formData, id: crypto.randomUUID() }, ...data]);
      toast({ title: "Succès" });
    }
    setIsOpen(false); setEditingId(null);
    setFormData({ nom_prenom: "", designation: "", avance: 0, date: format(new Date(), "yyyy-MM-dd"), numero_telephone: "", remarque: "" });
  };

  const handleEdit = (item: Order) => {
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
    avance: data.reduce((acc, curr) => acc + Number(curr.avance), 0),
    avg: data.length ? data.reduce((acc, curr) => acc + Number(curr.avance), 0) / data.length : 0,
  };

  return (
    <Dashboard contentOnly={true}>
      <div className="flex flex-col gap-6 p-6">
        <header className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold">Suivi Commandes</h1><p className="text-muted-foreground">Gestion des commandes clients.</p></div>
          <Dialog open={isOpen} onOpenChange={o => { setIsOpen(o); if(!o) setEditingId(null); }}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Nouvelle commande</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editingId ? "Modifier" : "Nouvelle commande"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2"><Label>Nom / Prénom</Label><Input value={formData.nom_prenom} onChange={e => setFormData({...formData, nom_prenom: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Désignation</Label><Input value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} required /></div>
                <div className="grid gap-2"><Label>Avance</Label><Input type="number" step="0.001" value={formData.avance} onChange={e => setFormData({...formData, avance: Number(e.target.value)})} required /></div>
                <div className="grid gap-2"><Label>Date</Label><Input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} /></div>
                <div className="grid gap-2"><Label>Téléphone</Label><Input value={formData.numero_telephone} onChange={e => setFormData({...formData, numero_telephone: e.target.value})} /></div>
                <div className="grid gap-2"><Label>Remarque</Label><Textarea value={formData.remarque} onChange={e => setFormData({...formData, remarque: e.target.value})} /></div>
                <DialogFooter><Button type="submit">Enregistrer</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Commandes</CardTitle><ShoppingCart className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Avances</CardTitle><DollarSign className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.avance.toFixed(3)} TND</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Moyenne</CardTitle><Wallet className="w-4 h-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.avg.toFixed(3)} TND</div></CardContent></Card>
        </div>

        <Card><CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Client</TableHead><TableHead>Produit</TableHead><TableHead>Avance</TableHead><TableHead>Date</TableHead><TableHead>Téléphone</TableHead><TableHead>Remarque</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.map(item => (
                <TableRow key={item.id}>
                  <TableCell>{item.nom_prenom}</TableCell><TableCell>{item.designation}</TableCell>
                  <TableCell>{Number(item.avance).toFixed(3)}</TableCell><TableCell>{item.date ? format(new Date(item.date), "dd/MM/yyyy") : "-"}</TableCell>
                  <TableCell>{item.numero_telephone}</TableCell><TableCell className="max-w-xs truncate">{item.remarque}</TableCell>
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
