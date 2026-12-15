import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CreateEventPage from './pages/CreateEventPage';
import EventDetailsPage from './pages/EventDetailsPage';
import MyEventsPage from './pages/MyEventsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AIAssistantPage from './pages/AIAssistantPage';
import RSVPPage from './pages/RSVPPage';
import VendorsPage from './pages/VendorsPage';
import VendorDetailsPage from './pages/VendorDetailsPage';
import VendorComparePage from './pages/VendorComparePage';
import VendorBookingsPage from './pages/VendorBookingsPage';
import AdminPage from './pages/AdminPage';
import ProfilePage from './pages/ProfilePage';
import ErrorBoundary from './components/ErrorBoundary';
import { EventProvider } from './context/EventContext';
import { VendorProvider } from './context/VendorContext';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <EventProvider>
        <VendorProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/rsvp/:eventId/:guestId" element={<RSVPPage />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="/create-event" element={<CreateEventPage />} />
              <Route path="/event/:id" element={<EventDetailsPage />} />
              <Route path="/my-events" element={<MyEventsPage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              <Route path="/vendors" element={<VendorsPage />} />
              <Route path="/vendors/compare" element={<VendorComparePage />} />
              <Route path="/vendors/:id" element={<VendorDetailsPage />} />
              <Route path="/vendor-bookings" element={<VendorBookingsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </VendorProvider>
      </EventProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;