// App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Home from './pages/Home';
import TopNav from './pages/TopNav';
import Event from './pages/Event';
import EventCreate from './pages/EventCreate';
import MyTickets from './pages/MyTickets';
import MyEvents from './pages/MyEvents';
import EventTickets from './pages/EventTickets';
import TicketSearch from './pages/TicketSearch';
import Admin from './pages/Admin';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@rainbow-me/rainbowkit/styles.css';
import Audio from './components/Audio';  // Import the persistent audio component

function App() {
  return (
    <div className="bg-gray-100 min-h-screen w-screen">
      {/* Place the persistent audio here */}
      <Audio/>

      <Router>
        {/* Navbar */}
        <div>
          <TopNav />
        </div>

        {/* Connect Button */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: 12,
          }}
        >
          <ConnectButton />
        </div>

        {/* Main Content */}
        <main className="container mx-auto p-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<Event />} />
            <Route path="/createEvent" element={<EventCreate />} />
            <Route path="/myEvents" element={<MyEvents />} />
            <Route path="/myTickets" element={<MyTickets />} />
            <Route path="/event/:eventId" element={<EventTickets />} />
            <Route path="/ticketSearch" element={<TicketSearch />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<div>Not Found</div>} />
          </Routes>
        </main>
      </Router>
    </div>
  );
}

export default App;
