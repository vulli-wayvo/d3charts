'use client';

import PageShell from '@/components/core/page/page-shell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Handshake, PersonStanding, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import COPClientsTableWithSearch from './clients/table-with-search';
import COPUsersTableWithSearch from './users/table-with-search';
import COPAffiliatesTableWithSearch from './affiliates/table-with-search';
interface TabConfig {
  id: string;
  label: string;
  icon: ReactNode;
  content: ReactNode;
}

export default function UserAccountManagementContent() {
  const [activeTab, setActiveTab] = useState('users');

  const tabs: TabConfig[] = [
    {
      id: 'users',
      label: 'Users',
      icon: <User className="h-4 w-4" />,
      content: <COPUsersTableWithSearch />,
    },
    {
      id: 'clients',
      label: 'Clients',
      icon: <PersonStanding className="h-4 w-4" />,
      content: <COPClientsTableWithSearch />,
    },
    {
      id: 'affiliates',
      label: 'Affiliates',
      icon: <Handshake className="h-4 w-4" />,
      content: <COPAffiliatesTableWithSearch />,
    },
  ];
  return (
    <PageShell title="User Account Management" noPadding>
      <div className="flex h-full flex-col space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-2xl">User Account Management</h1>
            <p className="text-muted-foreground text-sm">Manage user accounts, client and affiliate information</p>
          </div>
        </div>

        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="flex flex-1 flex-col">
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="flex items-center space-x-2">
                {tab.icon}
                <span>{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="flex-1">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </PageShell>
  );
}
