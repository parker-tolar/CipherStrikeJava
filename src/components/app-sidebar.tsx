
'use client';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { HardDrive, Layers3, Gamepad2, Settings, LayoutDashboard } from 'lucide-react';
import { Button } from './ui/button';

const CipherStrikeLogo = () => (
  <div className="font-headline text-2xl font-bold tracking-wider text-primary">
    <span className="text-foreground">CIPHER</span>STRIKE
  </div>
);

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <CipherStrikeLogo />
          <SidebarTrigger className="ml-auto" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
           <SidebarMenuItem>
            <Link href="/" passHref>
              <SidebarMenuButton asChild isActive={pathname === '/'} tooltip="Dashboard">
                <span>
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/game" passHref>
              <SidebarMenuButton asChild isActive={pathname === '/game'} tooltip="Game Board">
                <span>
                  <Gamepad2 />
                  <span>Game Board</span>
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/collection" passHref>
              <SidebarMenuButton asChild isActive={pathname === '/collection'} tooltip="Card Collection">
                <span>
                  <Layers3 />
                  <span>Card Collection</span>
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton tooltip="Settings">
               <Settings />
               <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
