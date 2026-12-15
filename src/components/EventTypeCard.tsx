import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EventTypeCardProps {
  title: string;
  description: string;
  image: string;
}

const EventTypeCard = ({ title, description, image }: EventTypeCardProps) => {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group">
      <div className="h-48 overflow-hidden">
        <img 
          src={image} 
          alt={`${title} event`} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-600 mb-4">{description}</p>
        <Link 
          to="/create-event"
          state={{ eventType: title }}
          className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors"
        >
          Create now
          <ChevronRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default EventTypeCard;