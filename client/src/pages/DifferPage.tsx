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
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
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

  const getStatistics = () => {
    const slicedData = selectedRowIndex !== null ? data.slice(selectedRowIndex) : data;
    const todayString = new Date().toISOString().split('T')[0];

    return {
      totalCount: slicedData.length,
      totalAmount: slicedData.reduce((acc, curr) => acc + Number(curr.montant), 0),
      todayCount: data.filter(item => item.date === todayString).length,
      isFiltered: selectedRowIndex !== null
    };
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

  const saveData = (newData: DeferredSale[]) => {
    setData(newData);
    localStorage.setItem("deferredData", JSON.stringify(newData));
  };

  const stats = getStatistics();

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

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Historique</CardTitle>
              <Split className="w-4 h-4 text-muted-foreground" />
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
              <CardTitle className="text-sm font-medium">Ventes (Sélection)</CardTitle>
              <Split className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCount}</div>
              {stats.isFiltered && <p className="text-xs text-primary mt-1">Filtré</p>}
            </CardContent>
          </Card>
          <Card className={stats.isFiltered ? "ring-2 ring-primary" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Revenu (Sélection)</CardTitle>
              <DollarSign className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAmount.toFixed(3)} TND</div>
            </CardContent>
          </Card>
        </div>

        <Card><CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Client</TableHead><TableHead>Téléphone</TableHead><TableHead>Type Moto</TableHead><TableHead>Désignation</TableHead><TableHead>Montant</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.map((item, index) => (
                <TableRow 
                  key={item.id}
                  className={`cursor-pointer transition-colors ${selectedRowIndex === index ? 'bg-primary/10 hover:bg-primary/20' : 'hover:bg-muted/50'}`}
                  onClick={() => setSelectedRowIndex(selectedRowIndex === index ? null : index)}
                >
                  <TableCell>{format(new Date(item.date), "dd/MM/yyyy")}</TableCell><TableCell>{item.nom_prenom}</TableCell>
                  <TableCell>{item.numero_telephone}</TableCell><TableCell>{item.type_moto}</TableCell><TableCell>{item.designation}</TableCell>
                  <TableCell>{Number(item.montant).toFixed(3)}</TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}><div className="flex justify-end gap-2">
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
