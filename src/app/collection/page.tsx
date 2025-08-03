import AppSidebar from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { CardCollection } from "@/components/collection/card-collection";
import { INITIAL_CARDS } from "@/lib/initial-cards";

export default function CollectionPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <header className="p-4 border-b border-border flex items-center justify-between">
            <h1 className="text-xl font-headline text-primary">Card Collection</h1>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
            <CardCollection initialCards={INITIAL_CARDS} />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
