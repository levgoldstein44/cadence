import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import React from "react";
import { useLocation } from "wouter";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/Layout";
import Dashboard from "@/pages/dashboard";
import Connections from "@/pages/connections";
import ConnectionProfile from "@/pages/connection-profile";
import AddCoffeeChat from "@/pages/add-coffee-chat";
import Learn from "@/pages/learn";
import Settings from "@/pages/settings";
import TestPage from "../app/test/page";
import LoginPage from "@/pages/login";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { MockLayout } from "@/components/MockLayout";
import MockDashboard from "@/pages/mock/dashboard";
import MockConnections from "@/pages/mock/connections";
import MockConnectionProfile from "@/pages/mock/connection-profile";
import MockAddCoffeeChat from "@/pages/mock/add-coffee-chat";
import MockLearn from "@/pages/mock/learn";
import MockSettings from "@/pages/mock/settings";

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  React.useEffect(() => {
    if (isLoading) return;
    if (!session && location !== "/login") setLocation("/login");
  }, [isLoading, session, location, setLocation]);

  if (isLoading) return null;
  if (!session) return null;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/mock">
        <MockLayout>
          <Switch>
            <Route path="/mock" component={MockDashboard} />
            <Route path="/mock/connections" component={MockConnections} />
            <Route path="/mock/connections/:id" component={MockConnectionProfile} />
            <Route path="/mock/add" component={MockAddCoffeeChat} />
            <Route path="/mock/learn" component={MockLearn} />
            <Route path="/mock/settings" component={MockSettings} />
            <Route component={NotFound} />
          </Switch>
        </MockLayout>
      </Route>
      <Route>
        <RequireAuth>
          <Layout>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/connections" component={Connections} />
              <Route path="/connections/:id" component={ConnectionProfile} />
              <Route path="/add" component={AddCoffeeChat} />
              <Route path="/learn" component={Learn} />
              <Route path="/settings" component={Settings} />
              <Route path="/test" component={TestPage} />
              <Route component={NotFound} />
            </Switch>
          </Layout>
        </RequireAuth>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
