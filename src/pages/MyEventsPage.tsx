import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Calendar, MapPin, Users, Search, UserCircle, Grid, List, CheckCircle2, Clock3, XCircle } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import EventCard from '../components/EventCard';

const MyEventsPage = () => {
  const { events, loading, currentUser } = useEvent();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'organizing' | 'attending'>('organizing');
  const [attendingFilter, setAttendingFilter] = useState<'all' | 'confirmed' | 'pending' | 'declined'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<string>('all');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const userEmail = currentUser?.email?.trim().toLowerCase();

  // Events organizing
  const organizingEvents = useMemo(() => {
    if (!currentUser?.id) return [];
    return events.filter(event => event.organizer_id === currentUser.id);
  }, [events, currentUser?.id]);

  // Deduplicated Events attending
  const attendingEvents = useMemo(() => {
    if (!userEmail) return [];
    const seen = new Set<string>();

    return events.filter(event => {
      if (seen.has(event.id)) return false;

      const isInvited = event.guests?.some(
        guest => guest.guest_email.trim().toLowerCase() === userEmail
      );

      if (isInvited) {
        seen.add(event.id);
        return true;
      }
      return false;
    });
  }, [events, userEmail]);

  // Filter attending events by status if attending tab is active
  const filteredAttendingEvents = useMemo(() => {
    if (attendingFilter === 'all') return attendingEvents;
    return attendingEvents.filter(event => {
      const guest = event.guests?.find(g => g.guest_email.trim().toLowerCase() === userEmail);
      return guest?.status === attendingFilter;
    });
  }, [attendingEvents, attendingFilter, userEmail]);

  const sourceEvents = activeTab === 'organizing' ? organizingEvents : filteredAttendingEvents;

  const filteredEvents = sourceEvents.filter(event => {
    const matchesSearch =
      event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterType === 'all' || event.type === filterType;

    return matchesSearch && matchesFilter;
  });

  const eventTypes = Array.from(new Set(events.map(event => event.type)));

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-lg shadow-md h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Events Schedule</h1>
          <p className="mt-1 text-sm text-gray-500">
            {activeTab === 'organizing'
              ? 'Manage and track all your organized events'
              : 'View your event invitations schedule & confirm your attendance status'}
          </p>
        </div>
        {activeTab === 'organizing' && (
          <div className="mt-4 md:mt-0">
            <Link
              to="/create-event"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Create Event
            </Link>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('organizing')}
            className={`${activeTab === 'organizing'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-sm flex items-center`}
          >
            <Calendar className="h-5 w-5 mr-2" />
            Events I'm Organizing
            <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2.5 rounded-full text-xs font-bold">
              {organizingEvents.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('attending')}
            className={`${activeTab === 'attending'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-sm flex items-center`}
          >
            <UserCircle className="h-5 w-5 mr-2" />
            Events I'm Attending
            <span className="ml-2 bg-blue-100 text-blue-800 py-0.5 px-2.5 rounded-full text-xs font-bold">
              {attendingEvents.length}
            </span>
          </button>
        </nav>
      </div>

      {/* Sub-filter bar for Attending Events */}
      {activeTab === 'attending' && (
        <div className="mb-6 flex flex-wrap gap-2 items-center bg-gray-50/80 p-2 rounded-xl border border-gray-200">
          <span className="text-xs font-semibold text-gray-500 px-2 uppercase tracking-wider">RSVP Filter:</span>
          
          <button
            onClick={() => setAttendingFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              attendingFilter === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All Invited ({attendingEvents.length})
          </button>

          <button
            onClick={() => setAttendingFilter('confirmed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              attendingFilter === 'confirmed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Attending ({attendingEvents.filter(e => e.guests?.some(g => g.guest_email.trim().toLowerCase() === userEmail && g.status === 'confirmed')).length})
          </button>

          <button
            onClick={() => setAttendingFilter('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              attendingFilter === 'pending'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white text-amber-700 hover:bg-amber-50 border border-amber-200'
            }`}
          >
            <Clock3 className="h-3.5 w-3.5" />
            Pending ({attendingEvents.filter(e => e.guests?.some(g => g.guest_email.trim().toLowerCase() === userEmail && g.status === 'pending')).length})
          </button>

          <button
            onClick={() => setAttendingFilter('declined')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              attendingFilter === 'declined'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white text-rose-700 hover:bg-rose-50 border border-rose-200'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" />
            Declined ({attendingEvents.filter(e => e.guests?.some(g => g.guest_email.trim().toLowerCase() === userEmail && g.status === 'declined')).length})
          </button>
        </div>
      )}

      {/* Search, Filters, and View Toggle */}
      <div className="mb-8 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between">
        <div className="flex-1 max-w-2xl">
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-12 py-3 sm:text-sm border-gray-300 rounded-md"
              placeholder={`Search ${activeTab === 'organizing' ? 'your' : 'attending'} events...`}
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
              <option value="all">All Types</option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 border border-gray-300 rounded-md p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid'
                ? 'bg-gray-100 text-gray-900'
                : 'text-gray-500 hover:text-gray-900'
                }`}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list'
                ? 'bg-gray-100 text-gray-900'
                : 'text-gray-500 hover:text-gray-900'
                }`}
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Events List */}
      {filteredEvents.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {filteredEvents.map(event => (
                <li key={event.id}>
                  <Link to={`/event/${event.id}`} className="block hover:bg-gray-50">
                    <div className="px-4 py-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <img
                              className="h-12 w-12 rounded-lg object-cover"
                              src={event.image_url || 'https://cdn.dorahacks.io/static/files/18782344902425831ed226c41509b6a3.png'}
                              alt={event.title}
                            />
                          </div>
                          <div className="ml-4">
                            <div className="flex items-center">
                              <h3 className="text-sm font-medium text-gray-900">{event.title}</h3>
                              <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                {event.type}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500">
                              <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                              {event.date} at {event.time}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center text-sm text-gray-500">
                            <Users className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            {event.guests?.length || 0} guests
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            {event.location}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      ) : (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
          {activeTab === 'organizing' ? (
            events.length === 0 ? (
              <>
                <p className="text-gray-500 mb-6">
                  You haven't created any events yet. Start by creating your first event.
                </p>
                <Link
                  to="/create-event"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Your First Event
                </Link>
              </>
            ) : (
              <p className="text-gray-500">
                No events match your search criteria. Try a different search term.
              </p>
            )
          ) : (
            <p className="text-gray-500">
              {searchTerm ? "No matching events found." : "You're not attending any events yet."}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MyEventsPage;