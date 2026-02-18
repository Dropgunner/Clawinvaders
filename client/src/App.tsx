import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import GamePlay from "./pages/GamePlay";
import Leaderboard from "./pages/Leaderboard";
import GameHistory from "./pages/GameHistory";
import GameReplay from "./pages/GameReplay";
import PlayerProfile from "./pages/PlayerProfile";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/play/:gameCode" component={GamePlay} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/history" component={GameHistory} />
      <Route path="/replay/:gameCode" component={GameReplay} />
      <Route path="/player/:playerId" component={PlayerProfile} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
