import { ArrowRight, Calendar, MapPin, Zap, QrCode, Image, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import EventTypeCard from '../components/EventTypeCard';
import AnimatedLogo from '../components/AnimatedLogo';
import VendorSection from '../components/vendors/VendorSection';

const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600 text-white overflow-hidden relative shadow-md">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-fuchsia-500/20 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="text-center md:text-left md:flex md:items-center md:justify-between gap-12">
            <div className="md:max-w-xl">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4 md:mb-6 leading-tight drop-shadow-sm">
                Beautiful Invitations for Memorable Events
              </h1>
              <p className="text-xl text-purple-100 mb-8 md:mb-10 font-normal">
                Create stunning invitations, manage RSVPs, and make your events unforgettable with Eventify.
              </p>
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                <Link
                  to="/create-event"
                  className="px-6 py-3 bg-white text-purple-800 rounded-lg font-semibold text-lg hover:bg-purple-50 transition-all duration-200 shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                >
                  Create Event
                </Link>
                <Link
                  to="/vendors"
                  className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/40 text-white rounded-lg font-medium text-lg hover:bg-white/20 transition-all duration-200"
                >
                  Explore Vendors
                </Link>
              </div>
            </div>
            <div className="hidden md:block md:w-1/2">
              <AnimatedLogo />
            </div>
          </div>
        </div>
      </section>

      {/* Vendor Marketplace Featured Showcase */}
      <VendorSection />

      {/* Event Types Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Create Invitations for Any Occasion</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            <EventTypeCard 
              title="Wedding" 
              description="Elegant designs for your special day with RSVP management and guest lists."
              image="https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
            />
            <EventTypeCard 
              title="Birthday" 
              description="Fun and creative templates perfect for birthday celebrations of all ages."
              image="https://images.pexels.com/photos/796607/pexels-photo-796607.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
            />
            <EventTypeCard 
              title="Corporate" 
              description="Professional designs for business events, conferences, and meetings."
              image="https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
            />
          </div>
          <div className="text-center mt-12">
            <Link to="/create-event" className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors">
              Browse all event types
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-16">Features that Make Events Effortless</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <QrCode className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">QR Code Check-in</h3>
              <p className="text-gray-600">
                Simplify event entry with QR code scanning. Track attendance in real-time.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Location Features</h3>
              <p className="text-gray-600">
                Interactive maps, directions, and real-time weather updates for your event location.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-time Updates</h3>
              <p className="text-gray-600">
                Notify guests instantly about changes to event details, timing, or location.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <Image className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Photo Galleries</h3>
              <p className="text-gray-600">
                Create and share beautiful photo collections before, during, and after your event.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">RSVP Management</h3>
              <p className="text-gray-600">
                Collect and organize responses. See who's coming, who's not, and who's yet to respond.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="rounded-full bg-blue-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
                <Send className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-channel Sending</h3>
              <p className="text-gray-600">
                Send invitations via email, SMS, or social media to reach all your guests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-indigo-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Create Your Next Event?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Join thousands of event planners who trust Eventify to create beautiful invitations and manage their events.
          </p>
          <Link
            to="/create-event"
            className="px-8 py-4 bg-white text-blue-700 rounded-lg font-medium text-lg hover:bg-blue-50 transition-colors shadow-md inline-block"
          >
            Get Started Free
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;