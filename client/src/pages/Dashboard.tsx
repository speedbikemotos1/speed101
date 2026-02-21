import { SalesTable } from "@/components/SalesTable";
import { CreateSaleDialog } from "@/components/CreateSaleDialog";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { ImportCSVDialog } from "@/components/ImportCSVDialog";
import logoImg from "@assets/sbmlogo_1767942809984.jpg";
import { useSales } from "@/hooks/use-sales";
import { Bike, HardHat, Droplets, Shield, Split, LayoutDashboard } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Dashboard({ children, contentOnly = false }: { children?: React.ReactNode, contentOnly?: boolean }) {
  const [location] = useLocation();
  const { data: sales = [] } = useSales();

  const { motoCount, helmetCount } = sales.reduce(
    (acc, sale) => {
      const designation = sale.designation?.toLowerCase() || "";
      if (designation.includes("casque")) {
        acc.helmetCount += 1;
      } else {
        acc.motoCount += 1;
      }
      return acc;
    },
    { motoCount: 0, helmetCount: 0 }
  );

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur shrink-0 z-40">
        <div className="container mx-auto px-2 sm:px-4 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
             <div className="hidden lg:flex items-center gap-1 mr-4 border-r pr-4">
               <Link href="/">
                 <a className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${location === '/' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>
                   <LayoutDashboard className="w-4 h-4" />
                   <span className="text-sm font-medium">Dashboard</span>
                 </a>
               </Link>
               <Link href="/oil">
                 <a className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${location === '/oil' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>
                   <Droplets className="w-4 h-4" />
                   <span className="text-sm font-medium">Huile</span>
                 </a>
               </Link>
               <Link href="/helmets">
                 <a className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${location === '/helmets' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>
                   <Shield className="w-4 h-4" />
                   <span className="text-sm font-medium">Casques</span>
                 </a>
               </Link>
               <Link href="/differ">
                 <a className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${location === '/differ' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>
                   <Split className="w-4 h-4" />
                   <span className="text-sm font-medium">Différé</span>
                 </a>
               </Link>
             </div>
             <div className="hidden sm:flex items-center gap-1 mr-2">
               <div className="flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-2 py-1 text-[10px] sm:text-xs font-semibold border border-blue-200 shadow-sm">
                 <Bike className="w-3 h-3 sm:w-4 sm:h-4" />
                 <span>Motos: {motoCount}</span>
               </div>
               <div className="flex items-center gap-1 rounded-full bg-slate-50 text-slate-700 px-2 py-1 text-[10px] sm:text-xs font-semibold border border-slate-200 shadow-sm">
                 <HardHat className="w-3 h-3 sm:w-4 sm:h-4" />
                 <span>Casques: {helmetCount}</span>
               </div>
             </div>
             <div className="p-0.5 sm:p-1 bg-white rounded-full overflow-hidden border shadow-sm">
                <img src={logoImg} alt="Speed Bike Motos" className="w-10 h-10 sm:w-14 sm:h-14 object-contain" />
             </div>
             <div>
               <h1 className="text-base sm:text-xl font-bold font-display leading-tight uppercase italic">Speed Bike Motos</h1>
               <p className="text-[10px] sm:text-xs text-muted-foreground">Gestion des ventes & paiements</p>
             </div>
          </div>
          
          <div className="flex items-center gap-2">
            <NotificationsPanel />
            <ImportCSVDialog />
            <CreateSaleDialog />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden p-2 sm:p-4">
        {contentOnly ? children : <SalesTable />}
      </main>
      
      {/* Simple Footer */}
      <footer className="border-t py-4 text-center text-xs text-muted-foreground bg-muted/20 shrink-0">
         <p>© 2026 Système de Gestion Speed Bike Motos. Tous droits réservés.</p>
      </footer>
    </div>
  );
}
